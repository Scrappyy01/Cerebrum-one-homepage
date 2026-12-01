import type { Participant } from './participant';

// Community contacts are kept in Brevo (https://www.brevo.com): one place for the updates list,
// email newsletters and SMS. Contacts are created or updated by email address.
// Custom contact attributes SUBURB, STATE, SOURCE and HAVE_YOUR_SAY_DATE must exist in Brevo
// (Contacts > Settings > Contact attributes). See .env.example.

export type ContactSource = 'stay-connected' | 'have-your-say';

const listId = (name: string) => {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : null;
};

export async function upsertContact(p: Participant, source: ContactSource) {
  const apiKey = process.env.BREVO_API_KEY;
  const updates = listId('BREVO_UPDATES_LIST_ID');
  if (!apiKey || !updates) {
    console.error('CRM is not configured: set BREVO_API_KEY and BREVO_UPDATES_LIST_ID.');
    return false;
  }

  // Everyone who registers or completes "Have your say" joins the updates list.
  const listIds = [updates];
  const surveyList = listId('BREVO_HAVE_YOUR_SAY_LIST_ID');
  if (source === 'have-your-say' && surveyList) listIds.push(surveyList);

  const [firstName, ...rest] = p.name.split(/\s+/);
  const attributes: Record<string, string> = {
    FIRSTNAME: firstName,
    LASTNAME: rest.join(' '),
    SMS: p.mobile,
    SUBURB: p.suburb,
    STATE: p.state,
    SOURCE: source,
  };
  if (source === 'have-your-say') attributes.HAVE_YOUR_SAY_DATE = new Date().toISOString().slice(0, 10);

  const send = (attrs: Record<string, string>) =>
    fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: p.email, attributes: attrs, listIds, updateEnabled: true }),
    });

  try {
    let res = await send(attributes);
    // Brevo requires mobile numbers to be unique across contacts. If someone shares a number
    // with an existing contact (e.g. a household), keep the contact without it rather than failing.
    if (res.status === 400) {
      const error = (await res.json().catch(() => null)) as { code?: string } | null;
      if (error?.code === 'duplicate_parameter') {
        const withoutSms = { ...attributes };
        delete withoutSms.SMS;
        res = await send(withoutSms);
      } else {
        console.error('CRM update failed:', error);
        return false;
      }
    }
    if (!res.ok) console.error('CRM update failed:', res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error('CRM update failed:', err);
    return false;
  }
}

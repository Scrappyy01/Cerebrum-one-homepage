import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { H2, H3, LINK } from '../components/ui';

// DRAFT: this text was prepared as a starting point and must be reviewed by the project's legal
// advisers before launch. Placeholders in [square brackets] need the operating entity's details.

export const metadata: Metadata = {
  title: 'Terms and privacy | Fortis Cerebrum One',
  description: 'Terms and conditions and privacy policy for the Fortis Cerebrum One community website.',
};

const ENTITY = '[Legal entity name, ABN]';
const CONTACT = '[privacy contact email and postal address]';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className={H3}>{title.toUpperCase()}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-white/80">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="px-5 pt-36 pb-20 text-white sm:px-8">
        <article className="mx-auto max-w-3xl">
          <h1 className={H2}>TERMS AND PRIVACY</h1>
          <p className="mt-4 text-sm text-white/60">Draft for review. Last updated [date].</p>

          <p className="mt-8 text-base leading-relaxed text-white/85">
            This website is operated by {ENTITY} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) to share information about the
            proposed Fortis Cerebrum One data centre at Stapylton, Queensland, and to seek community feedback. By using the
            &ldquo;Have your say&rdquo; survey, the &ldquo;Ask a question&rdquo; assistant or the &ldquo;Stay
            connected&rdquo; registration, you agree to these terms and to the handling of your information as described
            in our privacy policy below.
          </p>

          <h2 className="mt-14 text-xl font-light tracking-[0.15em] text-brand-accent-light">TERMS AND CONDITIONS</h2>

          <Section title="Project information">
            <p>
              Fortis Cerebrum One is a proposal in the early stages of planning. Information on this website, including
              timeframes, design features and the answers given by the project information assistant, is indicative,
              may change, and does not constitute an approval, commitment or offer. It is not legal, financial or
              planning advice.
            </p>
          </Section>

          <Section title="Have your say survey">
            <ul className="list-disc space-y-2 pl-5">
              <li>You must provide accurate contact details and verify your email address or mobile number to take part.</li>
              <li>Please submit one response per person. We may disregard responses that appear to be duplicated, automated or misleading.</li>
              <li>
                Survey responses help inform the project team. The survey is not a formal submission under the planning
                assessment process. Opportunities to make formal submissions will be advertised by the relevant
                authority.
              </li>
              <li>Do not include offensive content or other people&apos;s personal information in your feedback.</li>
              <li>
                We may report survey results in summary form (for example in a consultation report). We will not publish
                your name or contact details with your responses.
              </li>
            </ul>
          </Section>

          <Section title="Project information assistant">
            <p>
              The &ldquo;Ask a question&rdquo; assistant uses artificial intelligence to generate answers from published
              project information. Answers may be incomplete or inaccurate, so please check important information with
              the project team. Do not enter personal or sensitive information. Questions are processed by our AI service
              provider to generate answers.
            </p>
          </Section>

          <Section title="Updates">
            <p>
              When you register for updates or complete the survey, you agree to receive project updates by email and,
              where relevant, SMS. Every update includes a way to unsubscribe, and you can opt out at any time.
            </p>
          </Section>

          <h2 id="privacy" className="mt-14 text-xl font-light tracking-[0.15em] text-brand-accent-light">
            PRIVACY POLICY
          </h2>

          <Section title="What we collect">
            <p>
              Your name, suburb, state, email address and mobile number; your survey answers and feedback; questions you
              ask the assistant; and technical information needed to protect the website from automated abuse (such as
              your IP address, used for the bot check).
            </p>
          </Section>

          <Section title="Why we collect it">
            <ul className="list-disc space-y-2 pl-5">
              <li>to verify that survey participants are real people and to reduce duplicate responses</li>
              <li>to understand community views and inform the project&apos;s design and engagement</li>
              <li>to send you project updates, consultation opportunities and planning milestones</li>
              <li>to answer questions and respond to requests to speak with the project team.</li>
            </ul>
            <p>
              We handle personal information in accordance with the <cite>Privacy Act 1988</cite> (Cth) and the
              Australian Privacy Principles, and send electronic messages in accordance with the{' '}
              <cite>Spam Act 2003</cite> (Cth).
            </p>
          </Section>

          <Section title="Who we share it with">
            <p>
              We use trusted service providers to operate this website: email and SMS delivery, our contact management
              system (CRM), bot protection (Cloudflare Turnstile) and the AI service used by the assistant. Some of these
              providers may store or process information outside Australia, including in the United States and the
              European Union. We may also share de-identified or summary results with consultants and government
              authorities assessing the project. We do not sell your personal information.
            </p>
          </Section>

          <Section title="Access, correction and complaints">
            <p>
              You can ask to access or correct your personal information, or to be removed from our lists, by contacting
              us at {CONTACT}. If you have a privacy complaint, contact us first and we will respond within 30 days. If you
              are not satisfied, you can contact the Office of the Australian Information Commissioner at{' '}
              <a href="https://www.oaic.gov.au" target="_blank" rel="noopener noreferrer" className={LINK}>
                oaic.gov.au
              </a>
              .
            </p>
          </Section>

          <p className="mt-14 text-sm">
            <Link href="/" className={LINK}>
              Back to the Fortis Cerebrum One website
            </Link>
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}

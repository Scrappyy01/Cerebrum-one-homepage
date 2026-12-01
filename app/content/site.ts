// Site sections, in page order. Used by the navbar, the side indicators and the page itself.

export const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'overview', label: 'Overview' },
  { id: 'digital-world', label: 'Powering our digital world' },
  { id: 'responsible-design', label: 'Responsible design' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'have-your-say', label: 'Have your say' },
  { id: 'ask-a-question', label: 'Ask a question' },
  { id: 'stay-connected', label: 'Stay connected' },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];

export const SITE_ADDRESS = '50 Johnstone Road, Stapylton QLD 4207';

export const AU_STATES = ['QLD', 'NSW', 'VIC', 'TAS', 'SA', 'WA', 'NT', 'ACT'] as const;

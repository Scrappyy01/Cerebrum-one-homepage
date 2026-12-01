// "Have your say" survey. Shared by the form (client) and the server action that validates answers,
// so the questions and the rules (how many options may be picked) live in one place.

export type Option = {
  value: string;
  label: string;
  /** Picking this option clears every other choice, e.g. "No particular concerns" */
  exclusive?: boolean;
  /** Shows a short "please specify" text box when picked */
  other?: boolean;
};

export type Question = {
  id: string;
  text: string;
  /** 1 = single choice (radio). More than 1 = checkboxes, up to this many. */
  max: number;
  options: Option[];
};

const o = (value: string, label: string, extra: Partial<Option> = {}): Option => ({ value, label, ...extra });

export const SURVEY: Question[] = [
  {
    id: 'familiarity',
    text: 'How familiar are you with the proposed Fortis Cerebrum One data centre at Stapylton?',
    max: 1,
    options: [
      o('very', 'Very familiar'),
      o('somewhat', 'Somewhat familiar'),
      o('heard', "I've heard about it but know little"),
      o('first', "This is the first I've heard of it"),
    ],
  },
  {
    id: 'connection',
    text: 'What is your connection to the local area?',
    max: 1,
    options: [
      o('live-nearby', 'I live nearby'),
      o('own-property', 'I own property nearby'),
      o('work-nearby', 'I work or operate a business nearby'),
      o('gold-coast', 'I live elsewhere on the Gold Coast'),
      o('other-interest', 'I have another interest in the project'),
      o('prefer-not', 'Prefer not to say'),
    ],
  },
  {
    id: 'sentiment',
    text: 'Based on what you currently know, how do you feel about the proposed development?',
    max: 1,
    options: [
      o('strongly-support', 'Strongly support'),
      o('somewhat-support', 'Somewhat support'),
      o('neutral', 'Neither support nor oppose'),
      o('somewhat-oppose', 'Somewhat oppose'),
      o('strongly-oppose', 'Strongly oppose'),
      o('not-enough-info', 'Not enough information to form a view'),
    ],
  },
  {
    id: 'concerns',
    text: 'What concerns, if any, do you have about the proposed development?',
    max: 3,
    options: [
      o('environment', 'Environmental impacts, including vegetation and wildlife'),
      o('electricity', 'Electricity demand and energy supply'),
      o('water', 'Water consumption and cooling systems'),
      o('amenity', 'Noise, lighting and visual amenity'),
      o('traffic', 'Construction traffic and road safety'),
      o('neighbours', 'Impacts on neighbouring properties'),
      o('scale', 'Size and scale of the development'),
      o('none', 'No particular concerns', { exclusive: true }),
      o('other', 'Other', { other: true }),
    ],
  },
  {
    id: 'benefits',
    text: 'Which potential benefits are most important to you?',
    max: 3,
    options: [
      o('jobs', 'Local jobs and employment opportunities'),
      o('local-business', 'Opportunities for local businesses and suppliers'),
      o('investment', 'Investment in the Gold Coast economy'),
      o('tech-industry', 'Growth in technology and digital industries'),
      o('digital-infrastructure', 'Improved digital infrastructure'),
      o('infrastructure', 'Potential infrastructure improvements'),
      o('none', 'None of these', { exclusive: true }),
      o('other', 'Other', { other: true }),
    ],
  },
  {
    id: 'planning',
    text: "What would you most like to know about the project's planning and approval process?",
    max: 1,
    options: [
      o('assessment', 'How the development will be assessed and approved'),
      o('environmental', 'Environmental investigations and findings'),
      o('design-staging', 'How the project will be designed and staged'),
      o('feedback', 'How community feedback will be considered'),
      o('submissions', 'Opportunities to make formal submissions'),
      o('timelines', 'Expected project timelines'),
      o('other', 'Other', { other: true }),
    ],
  },
  {
    id: 'construction',
    text: 'What construction-related issues are most important to you?',
    max: 3,
    options: [
      o('noise', 'Construction noise and vibration'),
      o('trucks', 'Truck movements and traffic'),
      o('hours', 'Construction hours and duration'),
      o('dust', 'Dust and air quality'),
      o('access', 'Access to local roads and properties'),
      o('visual', 'Visual impacts and lighting'),
      o('none', 'No particular concerns', { exclusive: true }),
      o('other', 'Other', { other: true }),
    ],
  },
  {
    id: 'information',
    text: 'What information would help you better understand the proposal?',
    max: 3,
    options: [
      o('operations', 'How a modern data centre operates'),
      o('electricity-water', 'Electricity and water requirements'),
      o('environmental', 'Noise and environmental management'),
      o('construction', 'Construction stages and timelines'),
      o('economic', 'Employment and economic opportunities'),
      o('design', 'Project design and site plans'),
      o('other', 'Other', { other: true }),
    ],
  },
  {
    id: 'channels',
    text: 'How would you prefer to receive project information and updates?',
    max: 4,
    options: [
      o('email', 'Email newsletters'),
      o('website', 'Project website'),
      o('letters', 'Letters or flyers delivered to my property'),
      o('sessions', 'Community information sessions'),
      o('no-updates', 'I do not want further updates', { exclusive: true }),
    ],
  },
  {
    id: 'engagement',
    text: 'Would you like to receive more information or participate in future community engagement?',
    max: 1,
    options: [
      o('updates', 'Yes, please send me project updates'),
      o('session', "Yes, I'd like to attend a community information session"),
      o('speak', "Yes, I'd like to speak directly with the project team"),
      o('no', 'No, not at this stage'),
      o('undecided', "I'm undecided"),
    ],
  },
];

export const FEEDBACK_MAX = 150;
export const OTHER_MAX = 100;

/** Hint shown under a question, e.g. "Select up to three" */
export function selectionHint(q: Question) {
  if (q.max === 1) return '';
  const allNonExclusive = q.options.filter((opt) => !opt.exclusive).length;
  return q.max >= allNonExclusive ? 'Select all that apply' : `Select up to ${q.max === 3 ? 'three' : q.max}`;
}

export type SurveyAnswer = { question: string; choices: string[]; other?: string };

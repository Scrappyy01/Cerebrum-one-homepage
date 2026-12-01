// Questions and answers for "Ask a question" while the AI assistant is not switched on.
// Answers stick to the published project information (see project-facts.ts) plus general,
// widely accepted background on data centres. Keep both files in step when the project changes.
//
// `keywords` drive the matching of free-text questions: a visitor's words are compared with them
// (prefix match, so "cool" also matches "cooling"). List the words people are likely to type.

export type Faq = {
  id: string;
  topic: string;
  question: string;
  answer: string;
  keywords: string[];
  related?: string[];
};

export const FAQ_TOPICS = [
  'About the project',
  'Data centres explained',
  'Location',
  'Energy and cooling',
  'Community and environment',
  'Timeline and approvals',
  'Getting involved',
] as const;

export const FAQS: Faq[] = [
  // About the project
  {
    id: 'what-is-project',
    topic: 'About the project',
    question: 'What is Fortis Cerebrum One?',
    answer:
      "Fortis Cerebrum One is a proposed next generation data centre at 50 Johnstone Road, Stapylton, in the northern Gold Coast.\n\nIt is designed to support Australia's growing digital economy and would provide 1GW of critical compute infrastructure for the technologies and services we rely on every day, from cloud computing and streaming to business applications and artificial intelligence.\n\nThe project is in the early stages of planning and has not yet been approved.",
    keywords: ['fortis', 'cerebrum', 'project', 'proposal', 'proposed', 'about', 'what is this', 'development'],
    related: ['how-big', 'why-stapylton', 'when'],
  },
  {
    id: 'how-big',
    topic: 'About the project',
    question: 'How big will the data centre be?',
    answer:
      "The project is planned to provide 1GW (one gigawatt) of critical compute infrastructure. That describes the capacity available to power the computing equipment inside the facility.\n\nDetailed information such as building sizes, heights and site layout will be developed through technical studies and the development application, and shared with the community as the proposal progresses.",
    keywords: ['big', 'size', 'large', 'capacity', '1gw', 'gigawatt', 'gw', 'scale', 'height', 'tall', 'buildings', 'area'],
    related: ['electricity', 'site-plans', 'what-is-project'],
  },
  {
    id: 'approved',
    topic: 'About the project',
    question: 'Has the project been approved?',
    answer:
      'No. Fortis Cerebrum One is a proposal in the early stages of planning. It will be subject to the relevant planning and environmental assessment processes.\n\nThe project is targeting development approval by mid-2028, subject to the statutory assessment process.',
    keywords: ['approved', 'approval', 'approve', 'permit', 'allowed', 'decided', 'certain', 'confirmed', 'going ahead'],
    related: ['assessment', 'when', 'formal-submission'],
  },

  // Data centres explained
  {
    id: 'what-is-data-centre',
    topic: 'Data centres explained',
    question: 'What is a data centre?',
    answer:
      'A data centre is a purpose-built facility that houses large numbers of computer servers, data storage systems and networking equipment.\n\nData centres are the physical infrastructure behind the digital world. They store, process and transfer the information that keeps our homes, businesses and communities connected, operating around the clock.',
    keywords: ['data centre', 'data center', 'datacentre', 'what is a', 'servers', 'definition', 'explain', 'meaning'],
    related: ['why-needed', 'cloud', 'inside'],
  },
  {
    id: 'why-needed',
    topic: 'Data centres explained',
    question: 'Why do we need data centres?',
    answer:
      "Every time we stream a movie, make a video call, use an app, bank online or store photos in the cloud, we rely on data centres.\n\nThey support:\n- healthcare and essential services, such as hospitals, emergency services, schools and government\n- streaming and entertainment\n- cloud storage and everyday apps\n- businesses and the economy\n- artificial intelligence, scientific research and emerging technologies.",
    keywords: ['why', 'need', 'needed', 'purpose', 'benefit', 'use', 'used for', 'important'],
    related: ['why-more', 'cloud', 'ai'],
  },
  {
    id: 'why-more',
    topic: 'Data centres explained',
    question: 'Why does Australia need more data centres?',
    answer:
      "Australia's digital economy is growing. More people are using cloud-based services, businesses are adopting more sophisticated digital technologies, and artificial intelligence is creating new demand for high-performance computing.\n\nAll of this requires physical infrastructure. Just as communities need reliable electricity, water and transport networks, the digital economy needs data centres. Building modern data centre infrastructure in Australia can also strengthen our digital capability, support local industries and give businesses access to advanced computing services.",
    keywords: ['more', 'australia', 'demand', 'growth', 'growing', 'future', 'another', 'already'],
    related: ['ai', 'why-stapylton', 'jobs'],
  },
  {
    id: 'cloud',
    topic: 'Data centres explained',
    question: 'What does "the cloud" have to do with data centres?',
    answer:
      'We often talk about storing information "in the cloud", but the cloud is not somewhere in the sky. It is made up of physical data centres, filled with sophisticated technology and operating around the clock.\n\nWhen you save a photo to the cloud or use an online service, the information is stored and processed in data centres like the one proposed at Stapylton.',
    keywords: ['cloud', 'online', 'internet', 'storage', 'photos', 'streaming', 'netflix', 'apps'],
    related: ['what-is-data-centre', 'inside'],
  },
  {
    id: 'inside',
    topic: 'Data centres explained',
    question: 'What happens inside a data centre?',
    answer:
      "Inside a data centre are rows of server racks: computers that run applications and websites, store data and process requests. They are supported by:\n- networking equipment that connects the servers to the internet\n- power systems, including backup power, that keep everything running 24/7\n- cooling systems that remove the heat the equipment produces\n- physical and digital security.\n\nData centres are generally operated by small, specialised teams and are designed to run reliably around the clock.",
    keywords: ['inside', 'happens', 'how does it work', 'work', 'operate', 'operates', 'racks', 'equipment', 'computers'],
    related: ['cooling', 'electricity', 'security'],
  },
  {
    id: 'ai',
    topic: 'Data centres explained',
    question: 'What does artificial intelligence have to do with it?',
    answer:
      'Artificial intelligence, scientific research and other advanced digital technologies need substantial computing capacity. Modern data centres provide the infrastructure to support them.\n\nHigh-performance computing for AI produces more heat in a smaller space, which is one reason Fortis Cerebrum One proposes advanced liquid-to-chip cooling.',
    keywords: ['ai', 'artificial', 'intelligence', 'chatgpt', 'machine learning', 'gpu', 'high performance', 'compute', 'computing'],
    related: ['cooling', 'why-more'],
  },

  // Location
  {
    id: 'why-stapylton',
    topic: 'Location',
    question: 'Why was Stapylton chosen?',
    answer:
      "The site has been identified for its potential to accommodate significant digital infrastructure within an established industrial area. It is embedded within the City of Gold Coast's Stapylton Industrial Area Expansion Investigation and offers:\n- proximity to major transport and infrastructure corridors\n- access to high-capacity electricity infrastructure\n- separation from established residential communities.\n\nLocating the facility in an appropriate industrial setting is a key part of the project's approach to reducing potential impacts on surrounding communities.",
    keywords: ['stapylton', 'why here', 'chosen', 'choose', 'location', 'site', 'where', 'gold coast', 'johnstone', 'address'],
    related: ['near-homes', 'what-is-project', 'traffic'],
  },
  {
    id: 'near-homes',
    topic: 'Location',
    question: 'Is the site close to homes?',
    answer:
      'Fortis Cerebrum One is proposed within an established industrial and logistics corridor, away from established residential areas. Separation from residential communities was one of the reasons the site was identified.\n\nPotential impacts on neighbouring properties, including noise, lighting, traffic and visual amenity, will be considered as part of the design and environmental assessment.',
    keywords: ['homes', 'houses', 'residential', 'close', 'near', 'nearby', 'neighbours', 'neighbors', 'distance', 'property', 'suburb'],
    related: ['noise', 'traffic', 'why-stapylton'],
  },

  // Energy and cooling
  {
    id: 'electricity',
    topic: 'Energy and cooling',
    question: 'How much electricity will it use, and where will it come from?',
    answer:
      "Data centres need significant electricity to operate. The project is planned to provide up to 1GW of critical compute capacity, and detailed energy requirements will be set out in the technical studies supporting the development application.\n\nFortis Cerebrum One aims to maximise the use of renewable electricity and to explore energy procurement that supports Australia's transition to a lower-emissions energy system. The site was also chosen for its access to high-capacity electricity infrastructure.",
    keywords: ['electricity', 'power', 'energy', 'grid', 'renewable', 'solar', 'wind', 'emissions', 'carbon', 'blackout', 'bills', 'consume', 'consumption'],
    related: ['renewable', 'cooling', 'how-big'],
  },
  {
    id: 'renewable',
    topic: 'Energy and cooling',
    question: 'Will the data centre use renewable energy?',
    answer:
      "That is the aim. Fortis Cerebrum One aims to maximise the use of renewable electricity and explore opportunities for energy procurement that supports Australia's transition to a lower-emissions energy system.\n\nEnergy efficiency and responsible electricity sourcing will be important considerations in the project's development and ongoing operation. Specific energy supply arrangements have not yet been announced.",
    keywords: ['renewable', 'green', 'solar', 'wind', 'clean', 'sustainable', 'sustainability', 'climate', 'emissions', 'carbon'],
    related: ['electricity', 'water'],
  },
  {
    id: 'cooling',
    topic: 'Energy and cooling',
    question: 'What is liquid-to-chip cooling?',
    answer:
      'Powerful computers generate heat and need effective cooling to run reliably. Traditionally, data centres cool equipment by blowing large volumes of chilled air through the server rooms.\n\nLiquid-to-chip cooling instead circulates a coolant through plates attached directly to the hottest components, carrying heat straight away from the chips. This can improve cooling efficiency and reduce reliance on conventional air-cooling, particularly for high-density computing such as AI.\n\nFortis Cerebrum One proposes to use this technology.',
    keywords: ['cooling', 'cool', 'liquid', 'chip', 'heat', 'hot', 'temperature', 'air conditioning', 'chillers'],
    related: ['water', 'ai', 'noise'],
  },
  {
    id: 'water',
    topic: 'Energy and cooling',
    question: 'How much water will the data centre use?',
    answer:
      "Minimising water consumption is an important project objective. The proposed cooling approach will prioritise recirculation and non-consumptive water use, rather than relying on continuous consumption of fresh water for cooling.\n\nIn a closed-loop system, the same water or coolant circulates repeatedly instead of being used up. Detailed water management arrangements, including expected volumes, will be developed and assessed as part of the project's design and approvals process.",
    keywords: ['water', 'drink', 'drinking', 'supply', 'consumption', 'litres', 'liters', 'drought', 'recycle', 'recirculate', 'closed loop'],
    related: ['cooling', 'environment'],
  },

  // Community and environment
  {
    id: 'noise',
    topic: 'Community and environment',
    question: 'Will the data centre be noisy?',
    answer:
      'Noise will be considered as part of the design and environmental assessment, along with traffic, visual amenity, landscaping, lighting and construction activity.\n\nThe facility is proposed in an established industrial corridor away from established residential areas, and the aim is a facility that works quietly in the background while minimising disruption to the surrounding community. Noise studies will be part of the technical assessments supporting the development application.',
    keywords: ['noise', 'noisy', 'loud', 'sound', 'hum', 'quiet', 'vibration', 'lighting', 'lights', 'visual', 'amenity', 'look'],
    related: ['near-homes', 'construction', 'traffic'],
  },
  {
    id: 'traffic',
    topic: 'Community and environment',
    question: 'What about traffic and trucks?',
    answer:
      'Traffic and construction activity will be considered as part of the design and environmental assessment. The site offers proximity to major transport and infrastructure corridors, which helps keep project traffic on major routes.\n\nOnce operating, data centres generally have relatively small numbers of staff and vehicle movements compared with many other industrial uses. Construction traffic arrangements will be developed and assessed through the approvals process.',
    keywords: ['traffic', 'trucks', 'truck', 'roads', 'road', 'cars', 'vehicles', 'parking', 'congestion', 'm1', 'safety'],
    related: ['construction', 'noise'],
  },
  {
    id: 'construction',
    topic: 'Community and environment',
    question: 'When would construction start, and how will it be managed?',
    answer:
      'Subject to approvals and project readiness, construction of the data centre and supporting infrastructure is expected to commence from 2028 onwards, with initial commissioning targeted for 2031.\n\nConstruction activity, including noise, dust, hours and truck movements, will be considered in the environmental assessment, and management measures will be established through the approvals process.',
    keywords: ['construction', 'build', 'building', 'start', 'begin', 'dust', 'works', 'hours', 'builders'],
    related: ['when', 'traffic', 'noise'],
  },
  {
    id: 'environment',
    topic: 'Community and environment',
    question: 'What about vegetation, wildlife and the environment?',
    answer:
      'Fortis Cerebrum One will be subject to relevant planning and environmental assessment processes. These help identify potential impacts, inform the design and establish appropriate management measures.\n\nThe project is being planned with a focus on energy efficiency, responsible resource management and minimising impacts on the surrounding environment and community. Findings from environmental investigations will be shared as the proposal progresses.',
    keywords: ['environment', 'environmental', 'wildlife', 'animals', 'koala', 'koalas', 'trees', 'vegetation', 'flora', 'fauna', 'flood', 'flooding', 'pollution'],
    related: ['water', 'renewable', 'assessment'],
  },
  {
    id: 'jobs',
    topic: 'Community and environment',
    question: 'Will the project create local jobs?',
    answer:
      'A project of this scale involves construction work and ongoing operational roles, and data centre infrastructure can support local industries and businesses that need advanced computing services.\n\nEstimates of job numbers and economic benefits have not yet been published. They will be developed as part of the project planning and shared with the community.',
    keywords: ['jobs', 'job', 'employment', 'work', 'workers', 'economy', 'economic', 'local business', 'suppliers', 'investment', 'benefit', 'benefits'],
    related: ['why-more', 'have-your-say'],
  },
  {
    id: 'security',
    topic: 'Community and environment',
    question: 'Is the data centre safe and secure?',
    answer:
      'Fortis Cerebrum One is being planned to incorporate high standards of engineering, operational reliability, safety and security. Its design will be informed by contemporary data centre technologies and relevant industry standards.\n\nData centres are generally secure, access-controlled facilities, because they hold information that hospitals, banks, governments and businesses depend on.',
    keywords: ['safe', 'safety', 'secure', 'security', 'fire', 'risk', 'hack', 'hacking', 'privacy', 'standards'],
    related: ['inside', 'environment'],
  },

  // Timeline and approvals
  {
    id: 'when',
    topic: 'Timeline and approvals',
    question: 'What is the project timeline?',
    answer:
      'The indicative timeline is:\n- Early 2027: community consultation\n- Mid-2027: development application lodged\n- 2027 to 2028: development assessment by the relevant authorities\n- Mid-2028: target development approval\n- 2028 onwards: construction, subject to approvals\n- 2031: target commissioning and start of operations.\n\nTiming is indicative and subject to approvals and project readiness.',
    keywords: ['when', 'timeline', 'timing', 'schedule', 'dates', 'date', 'open', 'opening', 'operating', 'finish', 'complete', '2027', '2028', '2031', 'how long'],
    related: ['assessment', 'construction', 'approved'],
  },
  {
    id: 'assessment',
    topic: 'Timeline and approvals',
    question: 'How will the development be assessed?',
    answer:
      'The project will lodge a development application supported by technical, planning and environmental assessments. The relevant authorities will then assess the application, including potential environmental, infrastructure and community impacts.\n\nThese processes help identify potential impacts, inform the project design and establish appropriate management measures.',
    keywords: ['assess', 'assessed', 'assessment', 'council', 'government', 'application', 'da', 'planning', 'process', 'authority', 'authorities', 'regulation'],
    related: ['formal-submission', 'when', 'approved'],
  },
  {
    id: 'formal-submission',
    topic: 'Timeline and approvals',
    question: 'Can I make a formal submission?',
    answer:
      'Opportunities to make formal submissions are part of the statutory assessment process and will be advertised by the relevant authority once the development application is lodged.\n\nIn the meantime, you can share your views through the "Have your say" survey on this website. Your feedback will help inform the project as it progresses.',
    keywords: ['submission', 'submit', 'object', 'objection', 'oppose', 'complain', 'complaint', 'formal', 'support'],
    related: ['have-your-say', 'assessment'],
  },
  {
    id: 'site-plans',
    topic: 'Timeline and approvals',
    question: 'Where can I see the designs and site plans?',
    answer:
      'Detailed designs and site plans are still being developed through technical studies. They will be shared as the proposal progresses and will form part of the development application.\n\nRegister through "Stay connected" to be notified when more project information becomes available.',
    keywords: ['plans', 'plan', 'design', 'designs', 'drawings', 'render', 'images', 'pictures', 'layout', 'look like'],
    related: ['stay-connected', 'how-big'],
  },

  // Getting involved
  {
    id: 'have-your-say',
    topic: 'Getting involved',
    question: 'How can I share my views?',
    answer:
      'Complete the "Have your say" survey on this website. It takes a few minutes: you confirm your details with a code sent by email or SMS, then answer ten short questions.\n\nYour feedback will help inform the project, and you will also be added to the project updates list.',
    keywords: ['have your say', 'survey', 'feedback', 'opinion', 'views', 'say', 'comment', 'questionnaire', 'participate'],
    related: ['stay-connected', 'formal-submission'],
  },
  {
    id: 'stay-connected',
    topic: 'Getting involved',
    question: 'How can I get project updates?',
    answer:
      'Register through "Stay connected" at the bottom of this page to receive updates about community consultation opportunities, planning milestones and other project news.\n\nThe project is committed to engaging with the community, listening to concerns and providing clear information as the proposal progresses.',
    keywords: ['updates', 'update', 'news', 'newsletter', 'register', 'subscribe', 'informed', 'email', 'stay connected', 'notify'],
    related: ['have-your-say', 'contact'],
  },
  {
    id: 'contact',
    topic: 'Getting involved',
    question: 'How can I speak with the project team?',
    answer:
      'In the "Have your say" survey, choose "Yes, I\'d like to speak directly with the project team" in the final question, so the project team knows you would like to be contacted.\n\nCommunity consultation is planned for early 2027 and will include opportunities to engage with residents, businesses and stakeholders.',
    keywords: ['contact', 'speak', 'talk', 'phone', 'call', 'meet', 'meeting', 'team', 'session', 'sessions', 'person'],
    related: ['have-your-say', 'stay-connected'],
  },
];

const byId = new Map(FAQS.map((f) => [f.id, f]));
export const faqById = (id: string) => byId.get(id);

const STOPWORDS = new Set(
  'a an and are be can could do does for from going have how i in is it its me my of on or the there this to was we what which who will with would you your about any'.split(' '),
);

const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const tokens = (text: string) => normalise(text).split(' ').filter((t) => t && !STOPWORDS.has(t));

/** Best-matching answer for a free-text question, or null when nothing matches well enough */
export function findFaq(question: string): Faq | null {
  const text = ` ${normalise(question)} `;
  const words = tokens(question);
  if (!words.length) return null;

  let best: Faq | null = null;
  let bestScore = 0;
  for (const faq of FAQS) {
    let score = 0;
    for (const keyword of faq.keywords) {
      const k = normalise(keyword);
      if (k.includes(' ')) {
        // Phrases count when they appear as written
        if (text.includes(` ${k} `)) score += 3;
        continue;
      }
      // Single words match on a shared prefix, so "cool" matches "cooling" and "approved" matches "approval"
      if (words.some((w) => w === k || (w.length >= 4 && k.length >= 4 && (w.startsWith(k.slice(0, 5)) || k.startsWith(w.slice(0, 5)))))) {
        score += 2;
      }
    }
    // Small bonus for words shared with the question itself
    const questionWords = tokens(faq.question);
    score += words.filter((w) => questionWords.includes(w)).length * 0.5;

    if (score > bestScore) {
      bestScore = score;
      best = faq;
    }
  }
  return bestScore >= 2 ? best : null;
}

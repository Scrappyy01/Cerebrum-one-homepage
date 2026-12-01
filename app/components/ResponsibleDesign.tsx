import type { ReactNode } from 'react';
import { DataCenters, Raindrop, Snowflake, SolarPanel, Sustainability } from '@carbon/pictograms-react';
import SectionHeader, { type SectionProps } from './SectionHeader';
import { BIG_ICON, BODY, CARD, H3 } from './ui';

type Priority = { icon: ReactNode; title: string; body: string[] };

const PRIORITIES: Priority[] = [
  {
    icon: <SolarPanel />,
    title: 'Maximising renewable energy',
    body: [
      'Data centres require significant electricity to operate.',
      "Fortis Cerebrum One aims to maximise the use of renewable electricity and explore opportunities for energy procurement that supports Australia's transition to a lower-emissions energy system.",
      "Energy efficiency and responsible electricity sourcing will be important considerations in the project's development and ongoing operation.",
    ],
  },
  {
    icon: <Snowflake />,
    title: 'Advanced liquid-to-chip cooling',
    body: [
      'Powerful computer systems generate heat and need effective cooling to operate reliably.',
      'Fortis Cerebrum One proposes to incorporate advanced liquid-to-chip cooling technology, which transfers heat directly away from high-performance computing components.',
      'This technology can improve cooling efficiency and reduce reliance on conventional air-cooling systems, particularly for high-density computing.',
    ],
  },
  {
    icon: <Raindrop />,
    title: 'Responsible water management',
    body: [
      'Water is a valuable resource, and minimising water consumption is an important project objective.',
      'The proposed cooling approach will prioritise recirculation and non-consumptive water use, rather than relying on continuous consumption of fresh water for cooling.',
      "Detailed water management arrangements will be developed and assessed as part of the project's design and approvals process.",
    ],
  },
  {
    icon: <Sustainability />,
    title: 'Minimising community impacts',
    body: [
      'The location of a data centre is as important as its design.',
      'Fortis Cerebrum One is proposed within an established industrial corridor, away from established residential areas.',
      'The project will consider noise, traffic, visual amenity, landscaping, lighting and construction activity as part of its design and environmental assessment.',
      'The aim is to create a facility that performs an important function while minimising disruption to the surrounding community.',
    ],
  },
  {
    icon: <DataCenters />,
    title: 'Built to a high standard',
    body: [
      'Fortis Cerebrum One is being planned to incorporate high standards of engineering, operational reliability, safety and security.',
      'Its design will be informed by contemporary data centre technologies and relevant industry standards, with an emphasis on efficient operation, long-term performance and responsible site management.',
    ],
  },
];

export default function ResponsibleDesign({ reveal }: SectionProps) {
  return (
    <div className="w-full max-w-5xl text-center">
      <SectionHeader title="Responsible design" reveal={reveal}>
        <p>
          The digital world depends on physical infrastructure. How that infrastructure is designed, powered, cooled and
          operated matters.
        </p>
        <p>
          Fortis Cerebrum One is being planned with a focus on energy efficiency, responsible resource management and
          minimising impacts on surrounding communities. We are determined to develop a high-performance data centre that
          incorporates modern technologies and responsible design principles from the outset.
        </p>
      </SectionHeader>

      <h3 className={`mt-12 ${H3} ${reveal('delay-300')}`}>OUR DESIGN PRIORITIES</h3>
      <ol className={`mt-4 grid grid-cols-1 gap-4 text-left md:grid-cols-2 lg:grid-cols-6 ${reveal('delay-300')}`}>
        {PRIORITIES.map((p, i) => (
          <li key={p.title} className={`${CARD} group p-6 ${i >= 3 ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
            <div className="flex items-start justify-between gap-3">
              <span className={BIG_ICON}>{p.icon}</span>
              <span className="text-4xl font-light text-brand-accent/50" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
            </div>
            <h4 className="mt-5 text-lg tracking-wide text-white">{p.title}</h4>
            {p.body.map((para) => (
              <p key={para} className="mt-3 text-sm leading-relaxed text-white/75">
                {para}
              </p>
            ))}
          </li>
        ))}
      </ol>

      {/* Designed to work quietly in the background */}
      <blockquote
        className={`mx-auto mt-12 max-w-3xl border-l-2 border-brand-accent bg-brand-accent/10 px-6 py-8 text-left backdrop-blur-sm md:px-10 ${reveal('delay-500')}`}
      >
        <p className="text-xl font-light tracking-wide text-white md:text-2xl">Designed to work quietly in the background.</p>
        <p className={`${BODY} mt-4`}>
          Most of us use cloud services every day without thinking about the physical infrastructure behind them.
          That&apos;s how we want Fortis Cerebrum One to operate: providing essential digital services, reliably and
          efficiently, while being thoughtfully located and designed to minimise its impact on the surrounding community.
        </p>
        <p className="mt-4 text-base text-brand-accent-light">
          A facility that supports the digital world without unnecessarily intruding on the physical one.
        </p>
      </blockquote>

      {/* Our commitment to the community */}
      <article className={`${CARD} mt-4 p-6 text-left md:p-8 ${reveal('delay-500')}`}>
        <h3 className={H3}>OUR COMMITMENT TO THE COMMUNITY</h3>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <p className={BODY}>Fortis Cerebrum One will be subject to relevant planning and environmental assessment processes.</p>
          <p className={BODY}>
            These processes will help identify potential impacts, inform the project&apos;s design and establish
            appropriate management measures.
          </p>
          <p className={BODY}>
            We are committed to engaging with the community, listening to concerns and providing clear information as the
            proposal progresses.
          </p>
        </div>
      </article>
    </div>
  );
}

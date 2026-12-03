'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';
import { DataCenters, Raindrop, Snowflake, SolarPanel, Sustainability } from '@carbon/pictograms-react';
import SectionHeader, { type SectionProps } from './SectionHeader';
import { BIG_ICON, H3 } from './ui';

type Priority = {
  icon: ReactNode;
  title: string;
  /** Opening line, shown large */
  lead: string;
  body: string[];
  /** Short key points shown as tags */
  points: string[];
  image: { src: string; alt: string; position?: string };
};

const PRIORITIES: Priority[] = [
  {
    icon: <SolarPanel />,
    title: 'Maximising renewable energy',
    lead: 'Data centres require significant electricity to operate.',
    body: [
      "Fortis Cerebrum One aims to maximise the use of renewable electricity and explore opportunities for energy procurement that supports Australia's transition to a lower-emissions energy system.",
      "Energy efficiency and responsible electricity sourcing will be important considerations in the project's development and ongoing operation.",
    ],
    points: ['Renewable electricity', 'Energy efficiency', 'Lower-emissions transition'],
    image: { src: '/Render_1 - Photo.jpg', alt: 'Concept render: aerial view of the proposed data centre campus beside a river', position: '50% 50%' },
  },
  {
    icon: <Snowflake />,
    title: 'Advanced liquid-to-chip cooling',
    lead: 'Powerful computer systems generate heat and need effective cooling to operate reliably.',
    body: [
      'Fortis Cerebrum One proposes to incorporate advanced liquid-to-chip cooling technology, which transfers heat directly away from high-performance computing components.',
      'This technology can improve cooling efficiency and reduce reliance on conventional air-cooling systems, particularly for high-density computing.',
    ],
    points: ['Heat removed at the chip', 'Higher cooling efficiency', 'Less reliance on air cooling'],
    image: { src: '/hero-data-hall.webp', alt: 'Rows of server cabinets in a data hall' },
  },
  {
    icon: <Raindrop />,
    title: 'Responsible water management',
    lead: 'Water is a valuable resource, and minimising water consumption is an important project objective.',
    body: [
      'The proposed cooling approach will prioritise recirculation and non-consumptive water use, rather than relying on continuous consumption of fresh water for cooling.',
      "Detailed water management arrangements will be developed and assessed as part of the project's design and approvals process.",
    ],
    points: ['Recirculation', 'Non-consumptive water use', 'Assessed through approvals'],
    image: { src: '/Render_2 - Photo.jpg', alt: 'Concept render: aerial view of the proposed data centre campus among trees, beside two lakes', position: '50% 50%' },
  },
  {
    icon: <Sustainability />,
    title: 'Minimising community impacts',
    lead: 'The location of a data centre is as important as its design.',
    body: [
      'Fortis Cerebrum One is proposed within an established industrial corridor, away from established residential areas.',
      'The project will consider noise, traffic, visual amenity, landscaping, lighting and construction activity as part of its design and environmental assessment.',
      'The aim is to create a facility that performs an important function while minimising disruption to the surrounding community.',
    ],
    points: ['Industrial corridor location', 'Noise, traffic and lighting', 'Landscaping and visual amenity'],
    image: { src: '/overview-masterplan.webp', alt: 'Concept masterplan of the campus surrounded by bushland', position: '50% 55%' },
  },
  {
    icon: <DataCenters />,
    title: 'Built to a high standard',
    lead: 'Fortis Cerebrum One is being planned to incorporate high standards of engineering, operational reliability, safety and security.',
    body: [
      'Its design will be informed by contemporary data centre technologies and relevant industry standards, with an emphasis on efficient operation, long-term performance and responsible site management.',
    ],
    points: ['Engineering and reliability', 'Safety and security', 'Industry standards'],
    image: { src: '/hero-data-hall-branded.webp', alt: 'Concept render of a Fortis Cerebrum One data hall', position: '30% 50%' },
  },
];

const COMMITMENT = [
  { title: 'Assessment', text: 'Fortis Cerebrum One will be subject to relevant planning and environmental assessment processes.' },
  {
    title: 'Informed design',
    text: "These processes will help identify potential impacts, inform the project's design and establish appropriate management measures.",
  },
  {
    title: 'Engagement',
    text: 'We are committed to engaging with the community, listening to concerns and providing clear information as the proposal progresses.',
  },
];

const num = (i: number) => String(i + 1).padStart(2, '0');

/** Detail for one priority: image, pictogram, text and key points */
function Detail({ p, index }: { p: Priority; index: number }) {
  return (
    <div className="animate-teaser-in overflow-hidden border border-brand-accent/50 bg-black/50 text-left shadow-[0_0_40px_rgba(31,138,224,0.2)] backdrop-blur-sm">
      <div className="theme-dark relative h-48 md:h-64">
        <Image
          src={p.image.src}
          alt={p.image.alt}
          fill
          sizes="(min-width: 1024px) 640px, 100vw"
          className="object-cover"
          style={{ objectPosition: p.image.position ?? '50% 50%' }}
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/95 via-black/40 to-black/10" />
        <span className="absolute top-4 right-5 text-6xl font-light text-white/25 md:text-7xl" aria-hidden="true">
          {num(index)}
        </span>
        <span className={`${BIG_ICON} absolute bottom-4 left-5 md:bottom-5 md:left-7 [&>svg]:h-11 [&>svg]:w-11 md:[&>svg]:h-13 md:[&>svg]:w-13`}>
          {p.icon}
        </span>
      </div>
      <div className="p-6 md:p-8">
        <h4 className="text-2xl font-light text-white md:text-3xl">{p.title}</h4>
        <p className="mt-4 text-base leading-relaxed text-brand-accent-light md:text-lg">{p.lead}</p>
        {p.body.map((para) => (
          <p key={para} className="mt-3 text-sm leading-relaxed text-white/80 md:text-base">
            {para}
          </p>
        ))}
        <ul className="mt-6 flex flex-wrap gap-2">
          {p.points.map((pt) => (
            <li key={pt} className="flex items-center gap-2 rounded-full border border-brand-accent/50 bg-brand-accent/10 px-3 py-1.5 text-xs text-white/90">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-accent-light" aria-hidden="true" />
              {pt}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function ResponsibleDesign({ reveal }: SectionProps) {
  const [active, setActive] = useState(0);

  return (
    <div className="w-full max-w-6xl text-center">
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

      {/* Design priorities: pick one on the left, details on the right (an accordion on smaller screens) */}
      <h3 className={`mt-14 ${H3} ${reveal('delay-300')}`}>OUR DESIGN PRIORITIES</h3>
      <div className={`mt-6 grid grid-cols-1 gap-6 text-left lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start ${reveal('delay-300')}`}>
        <ol className="space-y-3" role="tablist" aria-label="Design priorities">
          {PRIORITIES.map((p, i) => {
            const selected = i === active;
            return (
              <li key={p.title}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="priority-detail"
                  onClick={() => setActive(i)}
                  className={`group flex w-full cursor-pointer items-center gap-4 border px-4 py-4 text-left backdrop-blur-sm transition-all duration-300 md:px-5 ${
                    selected
                      ? 'border-brand-accent bg-brand-accent/20 shadow-[0_0_28px_rgba(31,138,224,0.35)]'
                      : 'border-brand-accent/30 bg-black/40 hover:border-brand-accent/70 hover:bg-brand-accent/10'
                  }`}
                >
                  <span className={`text-2xl font-light tabular-nums transition-colors ${selected ? 'text-brand-accent-light' : 'text-white/35'}`}>
                    {num(i)}
                  </span>
                  <span className="inline-flex shrink-0 text-brand-accent-light drop-shadow-[0_0_8px_rgba(31,138,224,0.5)] [&>svg]:h-9 [&>svg]:w-9">{p.icon}</span>
                  <span className={`flex-1 text-base md:text-lg ${selected ? 'text-white' : 'text-white/80'}`}>{p.title}</span>
                  <span
                    className={`text-xl text-brand-accent-light transition-transform duration-300 ${selected ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-40'}`}
                    aria-hidden="true"
                  >
                    {selected ? '→' : '+'}
                  </span>
                </button>
                {/* Smaller screens: details open under the chosen priority */}
                {selected && (
                  <div className="mt-3 lg:hidden">
                    <Detail p={p} index={i} />
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        {/* Large screens: details beside the list */}
        <div id="priority-detail" role="tabpanel" className="hidden lg:sticky lg:top-28 lg:block">
          <Detail key={active} p={PRIORITIES[active]} index={active} />
        </div>
      </div>

      {/* Designed to work quietly in the background: full-width statement band */}
      <figure
        className={`theme-dark relative mt-16 mx-[calc(50%-50vw)] w-screen overflow-hidden border-y border-brand-accent/40 ${reveal('delay-500')}`}
      >
        <Image
          src="/hero-datacentre.webp"
          alt="Concept render of the landscaped campus entrance"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-r from-black/90 via-black/75 to-black/40" />
        <blockquote className="relative mx-auto max-w-5xl px-5 py-20 text-left sm:px-8 md:py-28">
          <p className="max-w-3xl text-3xl leading-tight font-light text-white md:text-5xl">
            Designed to work quietly in the background.
          </p>
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-white/85 md:text-base">
            Most of us use cloud services every day without thinking about the physical infrastructure behind them.
            That&apos;s how we want Fortis Cerebrum One to operate: providing essential digital services, reliably and
            efficiently, while being thoughtfully located and designed to minimise its impact on the surrounding community.
          </p>
          <p className="mt-6 max-w-2xl border-l-2 border-brand-accent pl-4 text-lg text-brand-accent-light md:text-xl">
            A facility that supports the digital world without unnecessarily intruding on the physical one.
          </p>
        </blockquote>
      </figure>

      {/* Our commitment to the community: three-step flow */}
      <div className={`mt-14 ${reveal('delay-500')}`}>
        <h3 className={H3}>OUR COMMITMENT TO THE COMMUNITY</h3>
        <ol className="mt-6 grid grid-cols-1 gap-4 text-left md:grid-cols-3 md:gap-6">
          {COMMITMENT.map((c, i) => (
            <li key={c.title} className="relative flex md:items-stretch">
              <div className="flex-1 border border-brand-accent/40 bg-black/40 p-6 backdrop-blur-sm md:p-7">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-accent bg-brand-accent/15 text-sm text-brand-accent-light">
                  {i + 1}
                </span>
                <p className="mt-4 text-lg text-white">{c.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{c.text}</p>
              </div>
              {i < COMMITMENT.length - 1 && (
                <span
                  className="absolute top-1/2 -right-6 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-brand-accent text-xs text-white md:flex"
                  aria-hidden="true"
                >
                  →
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

'use client';

import type { ReactNode } from 'react';
import { BoltIcon, ChatIcon, CivicIcon, CraneIcon, DocumentIcon, ShieldIcon } from './icons';
import SectionHeader, { type SectionProps } from './SectionHeader';
import useInView from './useInView';
import { CARD } from './ui';

type Milestone = {
  when: string;
  title: string;
  body: string;
  icon: ReactNode;
  /** Target milestones (approval, commissioning) are highlighted */
  target?: boolean;
};

const MILESTONES: Milestone[] = [
  {
    when: 'Early 2027',
    title: 'Community consultation',
    body: 'Engage with residents, businesses and stakeholders to introduce the proposal, explain its design principles and seek feedback to inform the development application.',
    icon: <ChatIcon />,
  },
  {
    when: 'Mid-2027',
    title: 'Development application',
    body: 'Lodge the proposed development application, supported by relevant technical, planning and environmental assessments.',
    icon: <DocumentIcon />,
  },
  {
    when: '2027–2028',
    title: 'Development assessment',
    body: 'The relevant authorities assess the application, including consideration of potential environmental, infrastructure and community impacts.',
    icon: <CivicIcon />,
  },
  {
    when: 'Mid-2028',
    title: 'Target development approval',
    body: 'Subject to the statutory assessment process, the project is targeting development approval by mid-2028.',
    icon: <ShieldIcon />,
    target: true,
  },
  {
    when: '2028 onwards',
    title: 'Construction',
    body: 'Subject to approvals and project readiness, construction of the data centre and supporting infrastructure is expected to commence.',
    icon: <CraneIcon />,
  },
  {
    when: '2031',
    title: 'Target commissioning',
    body: 'Initial commissioning and commencement of operations are targeted for 2031.',
    icon: <BoltIcon />,
    target: true,
  },
];

// Phases shown as bands above the milestones on large screens (spans are in milestone columns)
const PHASES = [
  { label: 'Consultation & approvals', span: 4 },
  { label: 'Delivery', span: 2 },
];

function Node({ m, index, inView, small = false }: { m: Milestone; index: number; inView: boolean; small?: boolean }) {
  return (
    <span
      className={`relative z-2 flex shrink-0 items-center justify-center rounded-full border-2 transition-all duration-500 ease-out ${
        small ? 'h-9 w-9 [&>svg]:h-4.5 [&>svg]:w-4.5' : 'h-12 w-12'
      } ${
        m.target
          ? 'border-brand-accent bg-brand-accent text-onaccent shadow-[0_0_18px_rgba(31,138,224,0.85)] light:shadow-[0_0_18px_rgba(31,138,224,0.6)]'
          : 'border-brand-accent bg-brand-bg text-brand-accent-light shadow-[0_0_12px_rgba(31,138,224,0.5)]'
      } ${inView ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`}
      style={{ transitionDelay: inView ? `${200 + index * 180}ms` : '0ms' }}
      aria-hidden="true"
    >
      {m.icon}
    </span>
  );
}

function Card({ m }: { m: Milestone }) {
  return (
    <article
      className={`${CARD} h-full p-4 lg:text-center ${m.target ? 'border-brand-accent/80 bg-brand-accent/10' : ''}`}
    >
      <div className="flex flex-wrap items-center gap-2 lg:justify-center">
        <p className="text-xs tracking-widest text-brand-accent-light">{m.when.toUpperCase()}</p>
        {m.target && (
          <span className="rounded-full bg-brand-accent px-2 py-0.5 text-[10px] tracking-widest text-onaccent">TARGET</span>
        )}
      </div>
      <h3 className="mt-1.5 text-base font-light text-white">{m.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-white/75 lg:text-xs">{m.body}</p>
    </article>
  );
}

export default function Timeline({ reveal }: SectionProps) {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <div className="w-full max-w-6xl text-center">
      <SectionHeader title="Project timeline" reveal={reveal}>
        <p>Fortis Cerebrum One is in the early stages of planning and development.</p>
        <p>
          Over the coming years, the project will progress through community consultation, detailed technical studies,
          development assessment and, subject to approvals, construction and commissioning.
        </p>
        <p>
          We are committed to keeping the community informed throughout this process and providing opportunities for
          questions and feedback.
        </p>
      </SectionHeader>

      <div ref={ref} className={`mt-10 ${reveal('delay-300')}`}>
        {/* Where the project is now */}
        <p className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-brand-accent/50 bg-brand-accent/10 px-4 py-2 text-xs text-white/85 backdrop-blur-sm">
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-accent-light opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-accent-light" />
          </span>
          <strong className="font-medium tracking-widest text-brand-accent-light">WE ARE HERE</strong>
          <span>Early planning and technical studies. Next: community consultation in early 2027.</span>
        </p>

        {/* Large screens: horizontal timeline */}
        <div className="mt-10 hidden lg:block">
          <div className="grid grid-cols-6 gap-4">
            {PHASES.map((p) => (
              <div key={p.label} style={{ gridColumn: `span ${p.span}` }} className="px-2">
                <p className="text-[11px] tracking-[0.2em] text-white/55">{p.label.toUpperCase()}</p>
                <div className="mt-2 h-2 border-x border-t border-white/20" aria-hidden="true" />
              </div>
            ))}
          </div>

          <ol className="relative mt-4 grid grid-cols-6 gap-4 text-left">
            {/* Base line and the animated fill that draws across when the timeline comes into view */}
            <span className="absolute top-6 right-[8.33%] left-[8.33%] h-px bg-white/15" aria-hidden="true" />
            <span
              className={`absolute top-6 right-[8.33%] left-[8.33%] h-0.5 -translate-y-px origin-left bg-linear-to-r from-brand-accent via-brand-accent-light to-brand-accent transition-transform duration-1600 ease-out ${
                inView ? 'scale-x-100' : 'scale-x-0'
              }`}
              aria-hidden="true"
            />
            {MILESTONES.map((m, i) => (
              <li key={m.title} className="flex flex-col items-center">
                <Node m={m} index={i} inView={inView} />
                <div className="mt-4 w-full flex-1">
                  <Card m={m} />
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Smaller screens: compact vertical list */}
        <ol className="relative mt-8 space-y-3 text-left lg:hidden">
          <span
            className={`absolute top-4 bottom-4 left-4.25 w-0.5 origin-top bg-linear-to-b from-brand-accent via-brand-accent-light to-brand-accent/30 transition-transform duration-1600 ease-out ${
              inView ? 'scale-y-100' : 'scale-y-0'
            }`}
            aria-hidden="true"
          />
          {MILESTONES.map((m, i) => (
            <li key={m.title} className="relative flex gap-3">
              <Node m={m} index={i} inView={inView} small />
              <div className="flex-1">
                <Card m={m} />
              </div>
            </li>
          ))}
        </ol>

        <p className="mt-6 text-xs text-white/50">Timing is indicative and subject to approvals and project readiness.</p>
      </div>
    </div>
  );
}

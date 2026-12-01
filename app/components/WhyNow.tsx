import Image from 'next/image';
import type { ReactNode } from 'react';
import { BoltIcon, GlobeIcon, GraduationIcon, HealthIcon, RocketIcon, SatelliteIcon } from './icons';
import { CARD, H2, ICON_BADGE } from './ui';

type Props = {
  /** Returns the reveal-on-scroll classes for this section, with an optional Tailwind delay class */
  reveal: (delay?: string) => string;
  headingShadow: string;
  textShadow: string;
};

type Bar = { label: string; value: number; display: string };

type DemandCard = {
  title: string;
  icon: ReactNode;
  stat: string;
  statLabel: string;
  bars: Bar[];
  unit: string;
  body: string;
};

// Figures: IEA, Energy and AI (2025); AEMO, 2026 Electricity Statement of Opportunities (Step Change scenario).
const DEMAND: DemandCard[] = [
  {
    title: 'Global demand',
    icon: <GlobeIcon />,
    stat: '2×',
    statLabel: 'global data centre electricity use by 2030',
    unit: 'Data centre electricity use worldwide',
    bars: [
      { label: '2024', value: 415, display: '415 TWh' },
      { label: '2030', value: 945, display: '945 TWh' },
    ],
    body: 'Data centres already use about 1.5% of the world’s electricity. The International Energy Agency expects that demand to more than double by 2030, driven by artificial intelligence, cloud computing and the growth of digital services in every part of daily life.',
  },
  {
    title: 'Australian demand',
    icon: <BoltIcon />,
    stat: '~4×',
    statLabel: 'data centre electricity use in the national grid by 2030',
    unit: 'Data centre electricity use, national grid',
    bars: [
      { label: 'Today', value: 4, display: '4 TWh' },
      { label: '2030', value: 15, display: '15 TWh' },
    ],
    body: 'Australia ranked as the world’s second-largest destination for data centre investment in 2024. Growth is driven by cloud adoption, AI, the digitisation of government and business, and the need to keep Australian data onshore. By 2030 data centres are forecast to use nearly 8% of grid electricity.',
  },
];

const GOLD_COAST = [
  { icon: <HealthIcon />, text: 'Gold Coast Health and Knowledge Precinct' },
  { icon: <RocketIcon />, text: 'Gilmour Space and the city’s growing space industry' },
  { icon: <SatelliteIcon />, text: 'Council’s planned space technology precinct in the Norwell region' },
  { icon: <GraduationIcon />, text: 'Griffith, Bond and Southern Cross universities, and TAFE Queensland' },
];

function GrowthBars({ bars, unit }: { bars: Bar[]; unit: string }) {
  const max = Math.max(...bars.map((b) => b.value));
  const summary = `${unit}: ${bars.map((b) => `${b.label} ${b.display}`).join(', ')}`;

  return (
    <figure className="mt-5" role="img" aria-label={summary}>
      <figcaption className="mb-3 text-xs text-white/60">{unit}</figcaption>
      <div className="space-y-2.5" aria-hidden="true">
        {bars.map((b, i) => {
          const latest = i === bars.length - 1;
          return (
            <div key={b.label} className="group flex items-center gap-3" title={`${b.label}: ${b.display}`}>
              <span className="w-10 shrink-0 text-xs text-white/70">{b.label}</span>
              <div className="h-2.5 flex-1">
                <div
                  className={`h-full rounded-r ${latest ? 'bg-brand-accent' : 'bg-brand-accent/45'} transition-opacity group-hover:opacity-80`}
                  style={{ width: `${(b.value / max) * 100}%` }}
                />
              </div>
              <span className={`w-16 shrink-0 text-right text-xs tabular-nums ${latest ? 'text-white' : 'text-white/70'}`}>
                {b.display}
              </span>
            </div>
          );
        })}
      </div>
    </figure>
  );
}

export default function WhyNow({ reveal, headingShadow, textShadow }: Props) {
  return (
    <div className="w-full max-w-5xl text-center">
      <h2
        className={`${H2} ${reveal()}`}
        style={{ textShadow: headingShadow }}
      >
        WHY DATA CENTRES, WHY NOW?
      </h2>
      <p className={`mx-auto mt-6 max-w-3xl text-base leading-relaxed md:text-lg ${reveal('delay-200')}`} style={{ textShadow }}>
        Demand for digital infrastructure is accelerating worldwide, and Australia is one of the fastest-growing markets.
        The Gold Coast has a once-in-a-generation opportunity to secure its share.
      </p>

      {/* Global and Australian demand */}
      <div className={`mt-8 grid grid-cols-1 gap-4 text-left md:grid-cols-2 ${reveal('delay-300')}`}>
        {DEMAND.map((d) => (
          <article key={d.title} className={`${CARD} p-6`}>
            <div className="flex items-center gap-3 text-brand-accent-light">
              <span className={`${ICON_BADGE} h-10 w-10`}>
                {d.icon}
              </span>
              <h3 className="text-sm tracking-widest">{d.title.toUpperCase()}</h3>
            </div>
            <p className="mt-5 flex items-baseline gap-3">
              <span className="text-5xl font-light text-white">{d.stat}</span>
              <span className="text-xs leading-snug text-brand-accent-light">{d.statLabel}</span>
            </p>
            <GrowthBars bars={d.bars} unit={d.unit} />
            <p className="mt-5 text-sm leading-relaxed text-white/80">{d.body}</p>
          </article>
        ))}
      </div>

      {/* Why the Gold Coast */}
      <article className={`${CARD} mt-4 grid grid-cols-1 overflow-hidden text-left md:grid-cols-5 ${reveal('delay-500')}`}>
        <div className="relative min-h-56 md:col-span-2">
          <Image
            src="/hero-datacentre.png"
            alt="Concept render of the Fortis Cerebrum One data centre campus entrance"
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 40vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent md:bg-linear-to-r md:from-transparent md:to-black/40" />
          <span className="absolute bottom-3 left-4 text-[11px] tracking-wider text-white/80">CONCEPT RENDER</span>
        </div>
        <div className="p-6 md:col-span-3">
          <h3 className="text-sm tracking-widest text-brand-accent-light">WHY THE GOLD COAST</h3>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            Data centres are national critical infrastructure. As one of Australia’s fastest-growing cities, the Gold Coast
            cannot afford to be without its own capacity, especially as its technology economy grows.
          </p>
          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {GOLD_COAST.map((g) => (
              <li key={g.text} className="flex items-start gap-3 text-sm text-white/85">
                <span className={`${ICON_BADGE} mt-0.5 h-8 w-8 [&>svg]:h-4.5 [&>svg]:w-4.5`}>
                  {g.icon}
                </span>
                <span className="leading-snug">{g.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </article>

      <p className={`mt-4 text-xs text-white/50 ${reveal('delay-500')}`}>
        Sources: International Energy Agency, <cite>Energy and AI</cite> (2025); Australian Energy Market Operator, 2026
        Electricity Statement of Opportunities.
      </p>
    </div>
  );
}

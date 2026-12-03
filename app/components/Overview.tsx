'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Image from 'next/image';
import {
  Apps,
  ChipCircuit,
  CloudComputing,
  HomeFront,
  Location,
  Power,
  Road,
  Telecommunications,
  VideoPlay,
} from '@carbon/pictograms-react';
import { PinIcon, ServerIcon, ShieldIcon } from './icons';
import LocationMap from './LocationMap';
import SectionHeader, { type SectionProps } from './SectionHeader';
import useInView from './useInView';
import { BIG_ICON, BODY, CARD, H3, ICON_BADGE } from './ui';

type Stat = {
  value: number;
  format?: (n: number) => string;
  prefix?: string;
  suffix?: string;
  /** Show the suffix as a smaller unit (e.g. MW) so the figure stays on one line */
  unit?: boolean;
  label: string;
  text?: string;
};

const STATS: Stat[] = [
  { value: 1000, format: (n) => n.toLocaleString('en-AU'), suffix: 'MW', unit: true, label: '(1GW) of critical compute infrastructure' },
  { value: 2031, format: (n) => String(n), label: 'target start of operations' },
  { value: 24, suffix: '/7', label: 'always-on infrastructure, operating around the clock' },
  { value: 0, text: 'Stapylton', label: "within the northern Gold Coast's industrial and logistics corridor" },
];

const POWERS: { icon: ReactNode; label: string }[] = [
  { icon: <CloudComputing />, label: 'Cloud computing' },
  { icon: <Telecommunications />, label: 'Digital communications' },
  { icon: <VideoPlay />, label: 'Streaming' },
  { icon: <Apps />, label: 'Business applications' },
  { icon: <ChipCircuit />, label: 'Artificial intelligence' },
];

const WHY_STAPYLTON = [
  { icon: <Location />, title: 'Planned industrial area', text: "Embedded within City of Gold Coast's Stapylton Industrial Area Expansion Investigation" },
  { icon: <Road />, title: 'Connected', text: 'Proximity to major transport and infrastructure corridors' },
  { icon: <Power />, title: 'Powered', text: 'Access to high-capacity electricity infrastructure' },
  { icon: <HomeFront />, title: 'Separated', text: 'Separation from established residential communities' },
];

/**
 * Counts up to the value once `start` is true. The server HTML always holds the final value (for search
 * engines, no-JavaScript visitors and screen readers); the browser winds it back just before counting up.
 * With reduced motion the final value simply stays.
 */
// Years count up from a nearby value rather than from zero
const startValue = (value: number) => (value > 1900 ? value - 12 : 0);

function CountUp({ stat, start }: { stat: Stat; start: boolean }) {
  const [n, setN] = useState(stat.value);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const from = startValue(stat.value);
    let frame = 0;
    if (!start) {
      // Not on screen yet: get ready to count up
      frame = requestAnimationFrame(() => setN(from));
      return () => cancelAnimationFrame(frame);
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / 1600);
      const eased = 1 - (1 - t) ** 3;
      setN(Math.round(from + (stat.value - from) * eased));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [start, stat.value]);

  const format = (v: number) => (stat.format ? stat.format(v) : String(v));
  const unit = stat.unit ? <span className="ml-2 text-[0.45em] tracking-wide">{stat.suffix}</span> : stat.suffix;
  return (
    <span className="tabular-nums">
      {/* Screen readers get the final value once, not every step of the animation */}
      <span aria-hidden="true">
        {stat.prefix}
        {format(n)}
        {unit}
      </span>
      <span className="sr-only">
        {stat.prefix}
        {format(stat.value)}
        {stat.suffix}
      </span>
    </span>
  );
}

export default function Overview({ reveal }: SectionProps) {
  const { ref: bannerRef, inView: bannerInView } = useInView<HTMLElement>('0px 0px -10% 0px');
  const { ref: statsRef, inView: statsInView } = useInView<HTMLDListElement>('0px');

  return (
    <div className="w-full max-w-6xl text-center">
      <SectionHeader title="Overview" reveal={reveal} />

      {/* Feature banner: concept render with the key message */}
      <figure
        ref={bannerRef}
        className={`theme-dark relative mt-8 min-h-136 overflow-hidden border border-brand-accent/40 text-left shadow-[0_0_50px_rgba(31,138,224,0.25)] md:min-h-120 ${reveal('delay-200')}`}
      >
        <Image
          src="/Render_2 - Photo.jpg"
          alt="Concept render: aerial view of the proposed data centre campus among trees, beside two lakes"
          fill
          sizes="(min-width: 1152px) 1152px, 100vw"
          // Portrait image in a landscape banner: show the band with the buildings and the sunset sky
          className={`object-cover object-[50%_42%] transition-transform duration-6000 ease-out ${bannerInView ? 'scale-100' : 'scale-110'} md:origin-left md:scale-[1.3]`}
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/95 via-black/70 to-black/20 md:bg-linear-to-r md:from-black/90 md:via-black/65 md:to-transparent" />
        <figcaption className="relative flex min-h-136 flex-col justify-end p-6 md:min-h-120 md:w-3/5 md:justify-center md:p-12">
          <p className="flex items-center gap-2 text-xs tracking-[0.2em] text-brand-accent-light">
            <span className="[&>svg]:h-4 [&>svg]:w-4">
              <PinIcon />
            </span>
            50 JOHNSTONE ROAD, STAPYLTON
          </p>
          <h3 className="mt-4 text-3xl leading-tight font-light text-white md:text-5xl">
            Powering Australia&apos;s growing digital economy
          </h3>
          <p className="mt-5 text-sm leading-relaxed text-white/85 md:text-base">
            Fortis Cerebrum One is a proposed data centre development at 50 Johnstone Road, Stapylton, strategically
            located within the northern Gold Coast&apos;s established industrial and logistics corridor.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-white/85 md:text-base">
            Designed to support Australia&apos;s growing digital economy, the project will provide{' '}
            <strong className="font-medium text-white">1GW of critical compute infrastructure</strong> to power the
            technologies, services and innovations we rely on every day.
          </p>
        </figcaption>
        <span className="absolute top-4 right-4 border border-white/30 bg-black/40 px-2.5 py-1 text-xs tracking-[0.2em] text-white/75 backdrop-blur-sm">
          CONCEPT RENDER
        </span>
      </figure>

      {/* Key figures that count up as they come into view */}
      {/* Larger and more prominent than the icon tiles below, so the key figures lead the section */}
      <dl ref={statsRef} className={`mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5 ${reveal('delay-300')}`}>
        {STATS.map((s) => (
          <div
            key={s.label}
            className="group relative flex min-h-44 flex-col justify-between overflow-hidden border border-brand-accent/70 bg-linear-to-br from-brand-accent/25 via-brand-accent/10 to-black/40 p-6 text-left shadow-[0_0_30px_rgba(31,138,224,0.25)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-accent-light hover:shadow-[0_0_44px_rgba(31,138,224,0.5)] md:min-h-52 md:p-7"
          >
            <span className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-brand-accent-light via-brand-accent to-transparent" aria-hidden="true" />
            <span
              className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-brand-accent/30 blur-2xl transition-opacity duration-300 group-hover:opacity-100 md:opacity-70"
              aria-hidden="true"
            />
            <dt className="sr-only">{s.label}</dt>
            <dd className="relative">
              <span
                className={`block bg-linear-to-br from-white to-brand-accent-light bg-clip-text leading-none font-light text-transparent ${
                  s.text ? 'text-4xl md:text-[2.75rem]' : 'text-5xl md:text-6xl'
                }`}
              >
                {s.text ?? <CountUp stat={s} start={statsInView} />}
              </span>
              <span className="mt-4 block text-sm leading-snug text-white/85">{s.label}</span>
            </dd>
          </div>
        ))}
      </dl>

      {/* What it powers */}
      <div className={`mt-12 ${reveal('delay-300')}`}>
        <h3 className={H3}>POWERING THE SERVICES WE RELY ON EVERY DAY</h3>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {POWERS.map((p) => (
            <li
              key={p.label}
              className={`${CARD} group flex flex-col items-center gap-4 px-3 py-7`}
            >
              <span className={BIG_ICON}>{p.icon}</span>
              <span className="text-sm text-white/90">{p.label}</span>
            </li>
          ))}
        </ul>
        <p className={`${BODY} mx-auto mt-5 max-w-3xl text-left`}>
          From cloud computing and digital communications, to streaming, business applications and artificial
          intelligence, data centres are the invisible infrastructure behind our increasingly connected world.
        </p>
      </div>

      {/* Our aim + what is a data centre */}
      <div className={`mt-10 grid grid-cols-1 gap-4 text-left md:grid-cols-2 ${reveal('delay-500')}`}>
        <article className="border border-brand-accent/60 bg-brand-accent/10 p-6 backdrop-blur-sm md:p-8">
          <div className="flex items-center gap-3">
            <span className={`${ICON_BADGE} h-10 w-10 border-brand-accent`}>
              <ShieldIcon />
            </span>
            <h3 className={H3}>OUR AIM</h3>
          </div>
          <p className="mt-4 text-lg leading-relaxed font-light text-white">
            Fortis Cerebrum One aims to deliver this essential infrastructure through world-class design, advanced
            technology and a commitment to environmental responsibility and minimising impacts on surrounding
            communities.
          </p>
        </article>
        <article className={`${CARD} p-6 md:p-8`}>
          <div className="flex items-center gap-3">
            <span className={`${ICON_BADGE} h-10 w-10`}>
              <ServerIcon />
            </span>
            <h3 className={H3}>WHAT IS A DATA CENTRE?</h3>
          </div>
          <p className={`${BODY} mt-4`}>
            Data centres are purpose-built facilities that accommodate large numbers of computer servers, data storage
            systems and networking equipment.
          </p>
          <p className={`${BODY} mt-3`}>
            Fortis Cerebrum One is being planned as a modern, efficient and responsibly designed data centre,
            incorporating advanced cooling technology, energy efficiency measures and a strong focus on minimising impacts
            on the surrounding environment and community.
          </p>
        </article>
      </div>

      {/* Why Stapylton? */}
      <div className={`mt-14 grid grid-cols-1 gap-8 text-left lg:grid-cols-2 lg:items-center ${reveal('delay-500')}`}>
        <div>
          <h3 className="text-2xl font-light tracking-[0.15em] text-brand-accent-light md:text-3xl">WHY STAPYLTON?</h3>
          <p className={`${BODY} mt-4`}>
            The proposed site has been identified for its potential to accommodate significant digital infrastructure
            within an established industrial area.
          </p>
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {WHY_STAPYLTON.map((w) => (
              <li key={w.title} className={`${CARD} group p-5`}>
                <span className={BIG_ICON}>{w.icon}</span>
                <p className="mt-4 text-base font-medium text-white">{w.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-white/75">{w.text}</p>
              </li>
            ))}
          </ul>
          <p className={`${BODY} mt-6`}>
            Locating the facility in an appropriate industrial setting is a key part of the project&apos;s approach to
            reducing potential impacts on surrounding communities.
          </p>
        </div>
        <LocationMap />
      </div>
    </div>
  );
}

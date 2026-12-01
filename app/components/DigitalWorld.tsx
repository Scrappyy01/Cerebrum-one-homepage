import type { ReactNode } from 'react';
import { BriefcaseIcon, ChipIcon, CloudIcon, HealthIcon, PlayIcon } from './icons';
import SectionHeader, { type SectionProps } from './SectionHeader';
import ServerHall from './ServerHall';
import { BODY, CARD, H3, ICON_BADGE } from './ui';

type Item = { icon: ReactNode; title: string; body: string };

const USES: Item[] = [
  {
    icon: <HealthIcon />,
    title: 'Healthcare and essential services',
    body: 'Hospitals, emergency services, schools, governments and financial institutions increasingly rely on secure digital infrastructure to deliver important services.',
  },
  {
    icon: <PlayIcon />,
    title: 'Streaming and entertainment',
    body: 'When you watch a movie, listen to music or play an online game, data centres help deliver that content to your screen.',
  },
  {
    icon: <CloudIcon />,
    title: 'Cloud storage and everyday apps',
    body: 'Photos, documents, emails and online applications depend on data centres to store and access information when we need it.',
  },
  {
    icon: <BriefcaseIcon />,
    title: 'Business and the economy',
    body: 'From small businesses to major industries, data centres support online transactions, communication, digital services and the systems that keep organisations operating.',
  },
  {
    icon: <ChipIcon />,
    title: 'Artificial intelligence and emerging technologies',
    body: 'AI, scientific research and advanced digital technologies require substantial computing capacity. Modern data centres provide the infrastructure needed to support these innovations.',
  },
];

const DEMAND = [
  'More people are using cloud-based services.',
  'Businesses are adopting increasingly sophisticated digital technologies.',
  'Artificial intelligence is creating new demand for high-performance computing.',
];

export default function DigitalWorld({ reveal }: SectionProps) {
  return (
    <div className="w-full max-w-5xl text-center">
      <SectionHeader title="Powering our digital world" reveal={reveal}>
        <p>
          Every time we stream a movie, make a video call, use an app, do online banking, store photos in the cloud or
          use an online service, we rely on data centres.
        </p>
        <p>
          They are the physical infrastructure behind the digital world, safely storing, processing and transferring the
          enormous amounts of information that keep our homes, businesses and communities connected.
        </p>
        <p>
          As our reliance on digital technology grows, so too does the need for secure, reliable and efficient data
          centre infrastructure.
        </p>
      </SectionHeader>

      {/* Why do we need data centres? */}
      <h3 className={`mt-12 ${H3} ${reveal('delay-300')}`}>WHY DO WE NEED DATA CENTRES?</h3>
      <div className={`mt-4 grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-6 ${reveal('delay-300')}`}>
        {USES.map((u, i) => (
          <article key={u.title} className={`${CARD} p-5 ${i >= 3 ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
            <span className={`${ICON_BADGE} h-10 w-10`}>{u.icon}</span>
            <h4 className="mt-4 text-sm tracking-wide text-white">{u.title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-white/75">{u.body}</p>
          </article>
        ))}
      </div>

      {/* Why do we need more data centres? */}
      <div className={`mt-12 grid grid-cols-1 gap-4 text-left md:grid-cols-5 ${reveal('delay-500')}`}>
        <article className={`${CARD} p-6 md:col-span-3`}>
          <h3 className={H3}>WHY DO WE NEED MORE DATA CENTRES?</h3>
          <p className="mt-4 text-lg font-light text-white">Australia&apos;s digital economy is growing.</p>
          <ul className="mt-4 space-y-2">
            {DEMAND.map((d) => (
              <li key={d} className="flex items-start gap-3 text-sm text-white/85">
                <span className="mt-2 block h-1.5 w-1.5 shrink-0 rounded-full bg-brand-accent" />
                {d}
              </li>
            ))}
          </ul>
          <p className={`${BODY} mt-4`}>All of this requires physical infrastructure.</p>
        </article>
        <article className="flex flex-col justify-center border border-brand-accent/60 bg-brand-accent/10 p-6 backdrop-blur-sm md:col-span-2">
          <p className={BODY}>
            Just as our communities need reliable electricity, water and transport networks, our digital economy needs
            data centres to store, process and move information.
          </p>
          <p className={`${BODY} mt-4`}>
            Developing modern data centre infrastructure in Australia can also help strengthen our digital capability,
            support local industries and provide opportunities for businesses to access advanced computing services.
          </p>
        </article>
      </div>

      {/* The cloud has a physical home */}
      <figure
        className={`relative mt-12 overflow-hidden border border-brand-accent/40 shadow-[0_0_40px_rgba(31,138,224,0.25)] ${reveal('delay-500')}`}
      >
        <ServerHall className="aspect-4/5 w-full sm:aspect-2/1 md:aspect-20/7" />
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 via-black/70 to-transparent px-5 pt-16 pb-5 text-left sm:px-8 sm:pb-7">
          <span className="block text-xl font-light tracking-[0.12em] text-white md:text-2xl">
            The cloud has a physical home.
          </span>
          <span className="mt-2 block max-w-2xl text-sm leading-relaxed text-white/85">
            We often talk about storing information &ldquo;in the cloud&rdquo;, but the cloud isn&apos;t somewhere in the
            sky. It&apos;s made up of physical facilities, filled with sophisticated technology, operating around the
            clock. Fortis Cerebrum One is proposed to become part of this essential infrastructure to help provide the
            computing capacity Australia needs for the future.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

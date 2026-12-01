import type { ReactNode } from 'react';
import {
  CardIcon,
  ChipIcon,
  CivicIcon,
  CoolingIcon,
  NetworkIcon,
  PhoneIcon,
  ServerIcon,
  ShieldIcon,
  StorageIcon,
  BoltIcon,
} from './icons';
import { CARD, H2, ICON_BADGE } from './ui';
import ServerHall from './ServerHall';

type Props = {
  /** Returns the reveal-on-scroll classes for this section, with an optional Tailwind delay class */
  reveal: (delay?: string) => string;
  headingShadow: string;
  textShadow: string;
};

type Item = { icon: ReactNode; title: string; body: string };

// What is inside the building
const INSIDE: Item[] = [
  { icon: <ServerIcon />, title: 'Compute', body: 'Rows of servers run the apps, websites and AI people use every day.' },
  { icon: <StorageIcon />, title: 'Storage', body: 'Photos, records and files are stored securely and backed up.' },
  { icon: <BoltIcon />, title: 'Power', body: 'Backup power and batteries keep everything running 24/7.' },
  { icon: <CoolingIcon />, title: 'Cooling', body: 'Cooling systems remove the heat the servers produce.' },
];

// What data centres are used for
const USES: Item[] = [
  { icon: <PhoneIcon />, title: 'Everyday apps', body: 'Streaming, messaging, maps, email and the cloud services on every phone and laptop.' },
  { icon: <CardIcon />, title: 'Banking & payments', body: 'Card transactions, online banking and the systems that keep money moving.' },
  { icon: <CivicIcon />, title: 'Health & government', body: 'Medical records, emergency services and the digital services communities rely on.' },
  { icon: <ChipIcon />, title: 'AI & research', body: 'The computing power behind modern AI, scientific research and emerging industries.' },
];

/** Animated connector between two steps of the flow diagram: vertical on mobile, horizontal from md up */
function FlowConnector() {
  return (
    <div className="flex items-center justify-center md:flex-1" aria-hidden="true">
      <div className="data-flow-y h-8 w-0.5 md:hidden" />
      <div className="data-flow-x hidden h-0.5 w-full md:block" />
    </div>
  );
}

function FlowNode({ icon, title, body }: Item) {
  return (
    <div className={`${CARD} flex flex-col items-center p-4 text-center md:w-40`}>
      <span className={`${ICON_BADGE} h-11 w-11`}>{icon}</span>
      <p className="mt-3 text-xs tracking-widest text-brand-accent-light">{title.toUpperCase()}</p>
      <p className="mt-1 text-xs leading-snug text-white/70">{body}</p>
    </div>
  );
}

export default function DataCentres({ reveal, headingShadow, textShadow }: Props) {
  return (
    <div className="w-full max-w-5xl text-center">
      <h2 className={`${H2} ${reveal()}`} style={{ textShadow: headingShadow }}>
        WHAT GOES ON IN A DATA CENTRE?
      </h2>
      <p className={`mx-auto mt-6 max-w-3xl text-base leading-relaxed md:text-lg ${reveal('delay-200')}`} style={{ textShadow }}>
        A data centre is a secure building filled with the computers, storage and network equipment that power the digital
        world. Every time you send a message, tap your card or open an app, a data centre does the work.
      </p>

      {/* Feature illustration: inside a data hall */}
      <figure
        className={`relative mt-8 overflow-hidden border border-brand-accent/40 shadow-[0_0_40px_rgba(31,138,224,0.25)] ${reveal('delay-300')}`}
      >
        <ServerHall className="aspect-4/3 w-full sm:aspect-2/1 md:aspect-20/7" />
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 to-transparent px-4 pt-8 pb-3 text-left sm:px-5 sm:pt-10 sm:pb-4">
          <span className="block text-xs tracking-widest text-brand-accent-light">INSIDE A DATA HALL</span>
          <span className="mt-1 block text-xs text-white/90 sm:text-sm">
            Take a walk down the aisle: rows of servers working around the clock, kept cool and powered without interruption.
          </span>
        </figcaption>
      </figure>

      {/* How a request travels: device -> network -> data centre */}
      <h3 className={`mt-12 text-sm tracking-widest text-brand-accent-light ${reveal('delay-300')}`}>HOW IT WORKS</h3>
      <figure className={`mt-4 ${reveal('delay-300')}`}>
        <div className="flex flex-col items-stretch md:flex-row md:items-center">
          <FlowNode icon={<PhoneIcon />} title="Your device" body="You open an app or send a message." />
          <FlowConnector />
          <FlowNode icon={<NetworkIcon />} title="Fibre network" body="Your request travels at the speed of light." />
          <FlowConnector />

          <div className={`${CARD} p-5 text-left md:flex-[2.4]`}>
            <p className="text-center text-xs tracking-widest text-brand-accent-light">INSIDE THE DATA CENTRE</p>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {INSIDE.map((i) => (
                <li key={i.title} className="flex items-start gap-3">
                  <span className={`${ICON_BADGE} h-8 w-8 [&>svg]:h-4.5 [&>svg]:w-4.5`}>{i.icon}</span>
                  <span>
                    <span className="block text-sm text-white">{i.title}</span>
                    <span className="block text-xs leading-snug text-white/70">{i.body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <figcaption className="mt-3 text-xs text-white/60">
          The answer travels back the same way, usually in a fraction of a second.
        </figcaption>
      </figure>

      {/* What data centres are used for */}
      <h3 className={`mt-12 text-sm tracking-widest text-brand-accent-light ${reveal('delay-300')}`}>WHAT DATA CENTRES POWER</h3>
      <div className={`mt-4 grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4 ${reveal('delay-500')}`}>
        {USES.map((u) => (
          <article key={u.title} className={`${CARD} p-5`}>
            <span className={`${ICON_BADGE} h-10 w-10`}>{u.icon}</span>
            <h4 className="mt-4 text-sm tracking-widest text-brand-accent-light">{u.title.toUpperCase()}</h4>
            <p className="mt-2 text-sm leading-relaxed text-white/80">{u.body}</p>
          </article>
        ))}
      </div>

      {/* Why they are critical */}
      <div
        className={`mt-4 flex flex-col items-center gap-4 border border-brand-accent/60 bg-brand-accent/10 p-5 text-left backdrop-blur-sm sm:flex-row ${reveal('delay-500')}`}
      >
        <span className={`${ICON_BADGE} h-12 w-12 border-brand-accent`}>
          <ShieldIcon />
        </span>
        <p className="text-sm leading-relaxed text-white/90">
          <strong className="font-medium text-white">Critical infrastructure.</strong> Data centres keep hospitals, banks,
          emergency services and businesses running around the clock. Australian law recognises data storage and processing
          as critical infrastructure under the <cite>Security of Critical Infrastructure Act 2018</cite>.
        </p>
      </div>
    </div>
  );
}

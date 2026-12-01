import { BoltIcon, PinIcon, RoadIcon, CommunityIcon, ServerIcon } from './icons';
import LocationMap from './LocationMap';
import SectionHeader, { type SectionProps } from './SectionHeader';
import { BODY, CARD, H3, ICON_BADGE } from './ui';

const KEY_FACTS = [
  { value: '1GW', label: 'of critical compute infrastructure' },
  { value: 'Stapylton', label: '50 Johnstone Road, northern Gold Coast' },
  { value: 'Industrial', label: 'within an established industrial and logistics corridor' },
];

const WHY_STAPYLTON = [
  { icon: <PinIcon />, text: "Embedded within City of Gold Coast's Stapylton Industrial Area Expansion Investigation" },
  { icon: <RoadIcon />, text: 'Proximity to major transport and infrastructure corridors' },
  { icon: <BoltIcon />, text: 'Access to high-capacity electricity infrastructure' },
  { icon: <CommunityIcon />, text: 'Separation from established residential communities' },
];

export default function Overview({ reveal }: SectionProps) {
  return (
    <div className="w-full max-w-5xl text-center">
      <SectionHeader title="Overview" reveal={reveal}>
        <p>
          Fortis Cerebrum One is a proposed data centre development at 50 Johnstone Road, Stapylton, strategically
          located within the northern Gold Coast&apos;s established industrial and logistics corridor.
        </p>
        <p>
          Designed to support Australia&apos;s growing digital economy, the project will provide 1GW of critical compute
          infrastructure to power the technologies, services and innovations we rely on every day.
        </p>
      </SectionHeader>

      <dl className={`mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 ${reveal('delay-300')}`}>
        {KEY_FACTS.map((f) => (
          <div key={f.value} className={`${CARD} p-5`}>
            <dt className="sr-only">{f.label}</dt>
            <dd>
              <span className="block text-3xl font-light text-white md:text-4xl">{f.value}</span>
              <span className="mt-2 block text-xs tracking-wide text-brand-accent-light">{f.label}</span>
            </dd>
          </div>
        ))}
      </dl>

      <div className={`mt-4 grid grid-cols-1 gap-4 text-left md:grid-cols-2 ${reveal('delay-300')}`}>
        <article className={`${CARD} p-6`}>
          <p className={BODY}>
            From cloud computing and digital communications, to streaming, business applications and artificial
            intelligence, data centres are the invisible infrastructure behind our increasingly connected world.
          </p>
          <p className={`${BODY} mt-4`}>
            Fortis Cerebrum One aims to deliver this essential infrastructure through world-class design, advanced
            technology and a commitment to environmental responsibility and minimising impacts on surrounding
            communities.
          </p>
        </article>
        <article className={`${CARD} p-6`}>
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
          <p className={`${BODY} mt-4`}>
            Fortis Cerebrum One is being planned as a modern, efficient and responsibly designed data centre,
            incorporating advanced cooling technology, energy efficiency measures and a strong focus on minimising impacts
            on the surrounding environment and community.
          </p>
        </article>
      </div>

      {/* Why Stapylton? */}
      <div className={`mt-12 grid grid-cols-1 gap-8 text-left lg:grid-cols-2 lg:items-center ${reveal('delay-500')}`}>
        <div>
          <h3 className="text-xl font-light tracking-[0.15em] text-brand-accent-light md:text-2xl">WHY STAPYLTON?</h3>
          <p className={`${BODY} mt-4`}>
            The proposed site has been identified for its potential to accommodate significant digital infrastructure
            within an established industrial area.
          </p>
          <ul className="mt-6 space-y-3">
            {WHY_STAPYLTON.map((w) => (
              <li key={w.text} className="flex items-start gap-3 text-sm text-white/90">
                <span className={`${ICON_BADGE} h-8 w-8 [&>svg]:h-4.5 [&>svg]:w-4.5`}>{w.icon}</span>
                <span className="pt-1.5 leading-snug">{w.text}</span>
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

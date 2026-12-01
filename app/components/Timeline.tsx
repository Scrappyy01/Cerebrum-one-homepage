import SectionHeader, { type SectionProps } from './SectionHeader';
import { CARD } from './ui';

const MILESTONES = [
  {
    when: 'Early 2027',
    title: 'Community consultation',
    body: 'Engage with residents, businesses and stakeholders to introduce the proposal, explain its design principles and seek feedback to inform the development application.',
  },
  {
    when: 'Mid-2027',
    title: 'Development application',
    body: 'Lodge the proposed development application, supported by relevant technical, planning and environmental assessments.',
  },
  {
    when: '2027–2028',
    title: 'Development assessment',
    body: 'The relevant authorities assess the application, including consideration of potential environmental, infrastructure and community impacts.',
  },
  {
    when: 'Mid-2028',
    title: 'Target development approval',
    body: 'Subject to the statutory assessment process, the project is targeting development approval by mid-2028.',
  },
  {
    when: '2028 onwards',
    title: 'Construction',
    body: 'Subject to approvals and project readiness, construction of the data centre and supporting infrastructure is expected to commence.',
  },
  {
    when: '2031',
    title: 'Target commissioning',
    body: 'Initial commissioning and commencement of operations are targeted for 2031.',
  },
];

export default function Timeline({ reveal }: SectionProps) {
  return (
    <div className="w-full max-w-4xl text-center">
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

      <ol className={`relative mt-12 text-left ${reveal('delay-300')}`}>
        {/* Vertical line: left on mobile, centred from md */}
        <span
          className="absolute top-2 bottom-2 left-[7px] z-[1] w-px bg-linear-to-b from-brand-accent via-brand-accent/60 to-brand-accent/10 md:left-1/2"
          aria-hidden="true"
        />
        {MILESTONES.map((m, i) => {
          const right = i % 2 === 1;
          return (
            <li key={m.title} className="relative mb-6 pl-10 last:mb-0 md:grid md:grid-cols-2 md:gap-12 md:pl-0">
              <span
                className="absolute top-6 left-0 z-[2] h-[15px] w-[15px] rounded-full border-2 border-brand-accent bg-brand-bg shadow-[0_0_12px_rgba(31,138,224,0.8)] md:left-1/2 md:-translate-x-1/2"
                aria-hidden="true"
              />
              <article className={`${CARD} p-5 ${right ? 'md:col-start-2' : 'md:col-start-1 md:text-right'}`}>
                <p className="text-sm tracking-widest text-brand-accent-light">{m.when.toUpperCase()}</p>
                <h3 className="mt-1 text-lg font-light text-white">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{m.body}</p>
              </article>
            </li>
          );
        })}
      </ol>
      <p className={`mt-6 text-xs text-white/50 ${reveal('delay-300')}`}>
        Timing is indicative and subject to approvals and project readiness.
      </p>
    </div>
  );
}

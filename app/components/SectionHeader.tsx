import type { ReactNode } from 'react';
import { H2, LEAD, SHADOW_GLOW, SHADOW_MD } from './ui';

/** Returns the reveal-on-scroll classes for a section, with an optional Tailwind delay class */
export type Reveal = (delay?: string) => string;

export type SectionProps = { reveal: Reveal };

export default function SectionHeader({ title, reveal, children }: { title: string; reveal: Reveal; children?: ReactNode }) {
  return (
    <>
      <h2 className={`${H2} ${reveal()}`} style={{ textShadow: SHADOW_GLOW }}>
        {title.toUpperCase()}
      </h2>
      {children && (
        <div className={`${LEAD} mt-6 space-y-4 ${reveal('delay-200')}`} style={{ textShadow: SHADOW_MD }}>
          {children}
        </div>
      )}
    </>
  );
}

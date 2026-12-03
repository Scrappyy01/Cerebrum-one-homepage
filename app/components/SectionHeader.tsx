import type { ReactNode } from 'react';
import { H2, LEAD, SHADOW_GLOW, SHADOW_MD } from './ui';

/** Returns the reveal-on-scroll classes for a section, with an optional Tailwind delay class */
export type Reveal = (delay?: string) => string;

export type SectionProps = { reveal: Reveal };

/**
 * Section title and introduction. The title keeps the document's wording in the HTML and is shown in
 * capitals with CSS. Long introductions are left-aligned for easier reading; pass `centered` for a
 * single short line.
 */
export default function SectionHeader({
  title,
  reveal,
  children,
  centered = false,
}: {
  title: string;
  reveal: Reveal;
  children?: ReactNode;
  centered?: boolean;
}) {
  return (
    <>
      <h2 className={`${H2} uppercase ${reveal()}`} style={{ textShadow: SHADOW_GLOW }}>
        {title}
      </h2>
      {children && (
        <div className={`${LEAD} mt-6 space-y-4 ${centered ? 'text-center' : 'text-left'} ${reveal('delay-200')}`} style={{ textShadow: SHADOW_MD }}>
          {children}
        </div>
      )}
    </>
  );
}

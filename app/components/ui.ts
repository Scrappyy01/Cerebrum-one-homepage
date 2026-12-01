// Shared class names so every section uses the same card, heading, form and icon-badge styles.

export const CARD =
  'border border-brand-accent/40 bg-black/40 backdrop-blur-sm transition-colors duration-300 hover:border-brand-accent';

export const ICON_BADGE =
  'flex shrink-0 items-center justify-center rounded-full border border-brand-accent/50 bg-brand-accent/10 text-brand-accent-light';

// Large pictogram for feature cards (IBM Carbon pictograms, @carbon/pictograms-react): no circle,
// soft glow. The card needs the `group` class for the hover lift.
// Size: change the h-/w- values (14 = 56px, 16 = 64px, 20 = 80px).
export const BIG_ICON =
  'inline-flex text-brand-accent-light drop-shadow-[0_0_10px_rgba(31,138,224,0.55)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110 [&>svg]:h-14 [&>svg]:w-14 md:[&>svg]:h-16 md:[&>svg]:w-16';

export const H2 = 'text-2xl font-light tracking-[0.2em] text-brand-accent-light md:text-4xl';
export const H3 = 'text-sm tracking-widest text-brand-accent-light';
export const LEAD = 'mx-auto max-w-3xl text-base leading-relaxed md:text-lg';
export const BODY = 'text-sm leading-relaxed text-white/80 md:text-base';

// Dark shadow for legibility over imagery, plus a soft brand-blue glow on section headings
export const SHADOW_LG = '0 0 30px rgba(0,0,0,0.8), 0 4px 15px rgba(0,0,0,0.9)';
export const SHADOW_GLOW = '0 0 30px rgba(0,0,0,0.8), 0 4px 15px rgba(0,0,0,0.9), 0 0 24px rgba(31,138,224,0.55)';
export const SHADOW_MD = '0 0 20px rgba(0,0,0,0.8), 0 2px 10px rgba(0,0,0,0.9)';

export const INPUT =
  'w-full border border-brand-accent/30 bg-black/40 px-4 py-3 text-sm text-white backdrop-blur-sm placeholder:text-white/45 focus:border-brand-accent focus:outline-none';
export const LABEL = 'mb-1.5 block text-xs tracking-widest text-white/70';
export const BUTTON =
  'cursor-pointer border border-brand-accent px-8 py-3 text-sm tracking-widest text-brand-accent-light transition-colors duration-300 hover:bg-brand-accent hover:text-white disabled:cursor-wait disabled:opacity-60';
export const BUTTON_PRIMARY =
  'cursor-pointer border border-brand-accent bg-brand-accent px-8 py-3 text-sm tracking-widest text-white transition-colors duration-300 hover:bg-brand-accent/80 disabled:cursor-wait disabled:opacity-60';
export const LINK = 'text-brand-accent-light underline underline-offset-4 hover:text-white';

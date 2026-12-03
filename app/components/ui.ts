// Shared class names so every section uses the same card, heading, form and icon-badge styles.

// In the light theme cards are near-solid white with a soft shadow (`bg-black` is white there)
export const CARD =
  'border border-brand-accent/40 bg-black/40 backdrop-blur-sm transition-colors duration-300 hover:border-brand-accent light:border-brand-accent/25 light:bg-black/85 light:shadow-[0_4px_20px_rgba(13,27,46,0.06)]';

export const ICON_BADGE =
  'flex shrink-0 items-center justify-center rounded-full border border-brand-accent/50 bg-brand-accent/10 text-brand-accent-light';

// Large pictogram for feature cards (IBM Carbon pictograms, @carbon/pictograms-react): no circle,
// soft glow. The card needs the `group` class for the hover lift.
// Size: change the h-/w- values (11 = 44px, 13 = 52px, 14 = 56px, 16 = 64px).
export const BIG_ICON =
  'inline-flex text-brand-accent-light drop-shadow-[0_0_10px_rgba(31,138,224,0.55)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110 [&>svg]:h-11 [&>svg]:w-11 md:[&>svg]:h-13 md:[&>svg]:w-13';

export const H2 = 'text-2xl font-light tracking-[0.2em] text-brand-accent-light md:text-4xl';
export const H3 = 'text-sm tracking-widest text-brand-accent-light';
export const LEAD = 'mx-auto max-w-3xl text-base leading-relaxed md:text-lg';
export const BODY = 'text-sm leading-relaxed text-white/80 md:text-base';

// Text shadows that follow the theme (defined in globals.css): dark shadows with a blue glow on the
// dark theme, a soft white halo on the light theme
export const SHADOW_LG = 'var(--text-shadow-lg)';
export const SHADOW_GLOW = 'var(--text-shadow-glow)';
export const SHADOW_MD = 'var(--text-shadow-md)';

export const INPUT =
  'w-full border border-brand-accent/30 bg-black/40 px-4 py-3 text-sm text-white backdrop-blur-sm placeholder:text-white/45 focus:border-brand-accent focus:outline-none';
export const LABEL = 'mb-1.5 block text-xs tracking-widest text-white/70';
export const BUTTON =
  'cursor-pointer border border-brand-accent px-8 py-3 text-sm tracking-widest text-brand-accent-light transition-colors duration-300 hover:bg-brand-accent hover:text-onaccent disabled:cursor-wait disabled:opacity-60';
export const BUTTON_PRIMARY =
  'cursor-pointer border border-brand-accent bg-brand-accent px-8 py-3 text-sm tracking-widest text-onaccent transition-colors duration-300 hover:bg-brand-accent/80 disabled:cursor-wait disabled:opacity-60';
export const LINK = 'text-brand-accent-light underline underline-offset-4 hover:text-brand-accent';

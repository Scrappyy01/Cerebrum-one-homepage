'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { BUTTON_PRIMARY } from './ui';

// A form kept behind a button: "Have your say" and "Stay connected".
// - The form is created the first time it opens (so its security check only loads then) and is never
//   destroyed afterwards: closing only hides it, so anything typed and the current step are kept.
// - It expands just below the button. Close it with the button (aria-expanded), the ✕ icon or Esc.
// - Links to the section (menu, footer, assistant sources) open it.

type Props = {
  /** Id of the section the form belongs to; links to "#<sectionId>" open the form */
  sectionId: string;
  /** Button text, as approved */
  label: string;
  children: ReactNode;
  className?: string;
};

export default function FormDisclosure({ sectionId, label, children, className = '' }: Props) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const focusOnOpen = useRef(false);

  const show = (focusFirstField: boolean) => {
    focusOnOpen.current = focusFirstField;
    setMounted(true);
    setOpen(true);
  };
  const hide = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  // Links to this section open the form (Next.js links change the hash without a hashchange event)
  useEffect(() => {
    const target = `#${sectionId}`;
    const isLink = (href: string | null) => !!href && (href === target || href.endsWith(`/${target}`));
    const frame = requestAnimationFrame(() => {
      if (window.location.hash === target) show(false);
    });
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a');
      if (link && isLink(link.getAttribute('href'))) show(false);
    };
    const onHash = () => window.location.hash === target && show(false);
    document.addEventListener('click', onClick);
    window.addEventListener('hashchange', onHash);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('click', onClick);
      window.removeEventListener('hashchange', onHash);
    };
  }, [sectionId]);

  // Opened with the button: move focus to the first field once it has expanded (the first time, the
  // form may take a moment to appear, so keep looking for a short while)
  useEffect(() => {
    if (!open || !focusOnOpen.current) return;
    let tries = 0;
    let timer = 0;
    const focusFirstField = () => {
      const field = panelRef.current?.querySelector<HTMLElement>('input:not([type="hidden"]):not([tabindex="-1"]), select, textarea');
      if (field) {
        field.focus({ preventScroll: true });
        focusOnOpen.current = false;
      } else if (++tries < 30) {
        timer = window.setTimeout(focusFirstField, 100);
      }
    };
    timer = window.setTimeout(focusFirstField, 320);
    return () => window.clearTimeout(timer);
  }, [open]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      hide();
    }
  };

  return (
    <div className={className} onKeyDown={open ? onKeyDown : undefined}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => (open ? hide() : show(true))}
        className={`${BUTTON_PRIMARY} inline-flex min-h-12 items-center justify-center gap-3 uppercase`}
      >
        {label}
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`transition-transform duration-300 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {/* Animates its height from 0 to the form's height; `inert` keeps the hidden form out of the tab order */}
      <div
        id={panelId}
        ref={panelRef}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          {mounted && (
            <div className="relative px-1 pt-12 pb-1">
              {/* Pointer shortcut; keyboard and screen reader users close with the button above or Esc */}
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onClick={hide}
                className="absolute top-1.5 right-1 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
              {children}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

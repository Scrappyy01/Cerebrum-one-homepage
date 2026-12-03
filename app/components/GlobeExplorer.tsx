'use client';

import { useId, useState } from 'react';
import AustraliaGlobe from './AustraliaGlobe';

// The data centre globe and list start collapsed; the existing title opens them.
// The globe is created the first time it opens (the page stays lighter until then) and is kept
// afterwards, so closing and reopening keeps the visitor's filters and selection.

export default function GlobeExplorer() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const panelId = useId();

  const toggle = () => {
    setMounted(true);
    setOpen((o) => !o);
  };

  return (
    <div className="text-left">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
          className="group flex w-full cursor-pointer items-center justify-between gap-4 text-left"
        >
          <span className="text-sm tracking-widest text-brand-accent-light group-hover:text-white">GLOBAL HYPERSCALE DATA CENTRES</span>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand-accent/60 text-brand-accent-light transition-colors group-hover:border-brand-accent group-hover:bg-brand-accent/15">
            <svg
              width="18"
              height="18"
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
          </span>
        </button>
      </h3>
      <p className="mt-1 text-sm text-white/75">1 GW and above, with a 500 MW+ extended set</p>
      <div id={panelId} hidden={!open} className="mt-4">
        {mounted && <AustraliaGlobe />}
      </div>
    </div>
  );
}

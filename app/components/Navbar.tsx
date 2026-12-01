'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { SECTIONS } from '../content/site';
import ThemeToggle from './ThemeToggle';

const LINKS = SECTIONS.filter((s) => s.id !== 'home');

export default function Navbar({ activeId }: { activeId?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 right-0 left-0 z-50 border-b border-brand-accent/20 bg-brand-bg/95 backdrop-blur-sm">
      <div className="container mx-auto flex items-center justify-between gap-6 px-5 py-3 sm:px-8">
        <Link href="/" aria-label="Fortis Cerebrum One home" className="flex shrink-0 items-center gap-3 md:gap-4">
          <Image
            src="/logo-brain.webp"
            alt=""
            width={275}
            height={256}
            priority
            sizes="(min-width: 768px) 86px, 69px"
            // Light theme: deepen the glowing colours so the brain doesn't look washed out on white
            className="h-16 w-auto md:h-20 light:brightness-90 light:contrast-125 light:saturate-150"
          />
          <Image
            src="/logo-wordmark.webp"
            alt="Fortis Cerebrum One"
            width={948}
            height={300}
            priority
            sizes="(min-width: 768px) 152px, 114px"
            // Light theme: the wordmark's silver lettering is made for dark backgrounds, so darken it
            className="h-9 w-auto md:h-12 light:brightness-[0.55] light:contrast-125 light:saturate-150"
          />
        </Link>

        <div className="flex items-center gap-4 xl:gap-6">
        <div className="hidden items-center gap-5 text-[11px] tracking-wider xl:flex 2xl:gap-7 2xl:text-xs">
          {LINKS.map((l) => (
            <Link
              key={l.id}
              href={`/#${l.id}`}
              aria-current={activeId === l.id ? 'location' : undefined}
              className={`whitespace-nowrap transition-colors duration-300 hover:text-brand-accent-light ${
                activeId === l.id ? 'text-brand-accent-light' : 'text-white'
              }`}
            >
              {l.label.toUpperCase()}
            </Link>
          ))}
        </div>

        {/* Light / dark theme switch, top right */}
        <ThemeToggle />

        <button
          className="flex cursor-pointer flex-col gap-1.5 pl-1 xl:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <span className={`block h-0.5 w-6 bg-white transition-all duration-300 ${open ? 'translate-y-2 rotate-45' : ''}`} />
          <span className={`block h-0.5 w-6 bg-white transition-all duration-300 ${open ? 'opacity-0' : ''}`} />
          <span className={`block h-0.5 w-6 bg-white transition-all duration-300 ${open ? '-translate-y-2 -rotate-45' : ''}`} />
        </button>
        </div>
      </div>

      {open && (
        <div className="max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-brand-accent/20 bg-brand-bg px-5 py-4 sm:px-8 xl:hidden">
          <div className="flex flex-col gap-2 text-sm tracking-wide">
            {LINKS.map((l) => (
              <Link
                key={l.id}
                href={`/#${l.id}`}
                onClick={() => setOpen(false)}
                className={`py-2 transition-colors duration-300 hover:text-brand-accent-light ${
                  activeId === l.id ? 'text-brand-accent-light' : 'text-white'
                }`}
              >
                {l.label.toUpperCase()}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}

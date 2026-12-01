import Link from 'next/link';
import Image from 'next/image';
import { SITE_ADDRESS } from '../content/site';

// Site footer: logo on the left, link columns, then a divider and the legal links.
// Always dark (`theme-dark`), in both themes.

// Fixed rather than `new Date()`, which would make the page dynamic under Cache Components
const COPYRIGHT_YEAR = 2026;

const MAPS_URL =`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE_ADDRESS)}`;

type FooterLink = { label: string; href: string; external?: boolean };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Explore',
    links: [
      { label: 'Overview', href: '/#overview' },
      { label: 'Powering our digital world', href: '/#digital-world' },
      { label: 'Responsible design', href: '/#responsible-design' },
      { label: 'Project timeline', href: '/#timeline' },
    ],
  },
  {
    title: 'Get involved',
    links: [
      { label: 'Have your say', href: '/#have-your-say' },
      { label: 'Ask a question', href: '/#ask-a-question' },
      { label: 'Stay connected', href: '/#stay-connected' },
    ],
  },
  {
    title: 'The project',
    links: [
      { label: '50 Johnstone Road, Stapylton', href: MAPS_URL, external: true },
      { label: 'Why Stapylton?', href: '/#overview' },
      { label: 'Our design priorities', href: '/#responsible-design' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms and conditions', href: '/terms' },
      { label: 'Privacy policy', href: '/terms#privacy' },
    ],
  },
];

const LEGAL: FooterLink[] = [
  { label: 'Stay connected', href: '/#stay-connected' },
  { label: 'Terms and conditions', href: '/terms' },
  { label: 'Privacy policy', href: '/terms#privacy' },
];

function FooterAnchor({ link, className }: { link: FooterLink; className: string }) {
  return link.external ? (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
      {link.label}
    </a>
  ) : (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  );
}

export default function Footer() {
  const linkClass = 'text-sm text-white/70 transition-colors duration-200 hover:text-white hover:underline underline-offset-4';

  return (
    <footer className="theme-dark border-t border-white/10 bg-[#070b14] px-5 pt-14 pb-10 text-white sm:px-8">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          {/* Logo and short description */}
          <div>
            <Link href="/" aria-label="Fortis Cerebrum One home" className="inline-flex items-center gap-3">
              <Image src="/logo-brain.webp" alt="" width={275} height={256} sizes="64px" className="h-16 w-auto" />
              <Image src="/logo-wordmark.webp" alt="Fortis Cerebrum One" width={948} height={300} sizes="130px" className="h-10 w-auto" />
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
              A proposed next generation data centre at Stapylton, in the Northern Gold Coast.
            </p>
          </div>

          {/* Link columns: two per row, like the reference */}
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-x-10">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h2 className="text-sm font-semibold text-white">{col.title}</h2>
                <ul className="mt-3 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <FooterAnchor link={l} className={linkClass} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Divider and bottom row */}
        <div className="mt-12 flex flex-col gap-4 border-t border-white/15 pt-6 lg:ml-[33.333%] lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex flex-wrap gap-x-8 gap-y-2">
            {LEGAL.map((l) => (
              <li key={l.label}>
                <FooterAnchor link={l} className={linkClass} />
              </li>
            ))}
          </ul>
          <p className="text-xs text-white/45">© {COPYRIGHT_YEAR} Fortis Cerebrum One</p>
        </div>
      </div>
    </footer>
  );
}

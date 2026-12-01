import Link from 'next/link';
import { SITE_ADDRESS } from '../content/site';

export default function Footer() {
  return (
    <footer className="border-t border-brand-accent/20 bg-brand-bg/95 px-5 py-8 text-xs text-white/55 sm:px-8">
      <div className="container mx-auto flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p>
          Fortis Cerebrum One · Proposed data centre at {SITE_ADDRESS}
        </p>
        <nav aria-label="Legal" className="flex gap-6">
          <Link href="/terms" className="hover:text-brand-accent-light">
            Terms and privacy
          </Link>
          <Link href="/#stay-connected" className="hover:text-brand-accent-light">
            Stay connected
          </Link>
        </nav>
      </div>
    </footer>
  );
}

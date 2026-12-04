'use client';

import AustraliaGlobe from './AustraliaGlobe';

// The data centre globe and list are always shown, as their own block under the title.
// The title is plain text (not a button), so nothing needs to be opened to see the globe.

export default function GlobeExplorer() {
  return (
    <div className="text-left">
      <h3 className="text-sm tracking-widest text-brand-accent-light uppercase">GLOBAL HYPERSCALE DATA CENTRES</h3>
      <p className="mt-1 text-sm text-white/75">1 GW and above, with a 500 MW+ extended set</p>
      <div className="mt-4">
        <AustraliaGlobe />
      </div>
    </div>
  );
}

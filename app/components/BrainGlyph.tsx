// Simplified brain mark for small sizes (chat launcher, avatars). The full logo artwork has very
// fine lines that blur into the background below ~80px; this keeps its key elements (two
// hemispheres, circuit traces ending in nodes, a bright core) with strokes that stay crisp.

export default function BrainGlyph({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 54" className={className} fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        {/* Left hemisphere, mirrored for the right */}
        <g id="hemisphere">
          <path d="M29 5.5c-4.2-2.6-10.6-1.8-13.4 2.6-5.6.3-9.4 5.6-7.8 10.6-4.6 2.8-4.9 9.6-.6 12.6-1.4 5.6 3.4 10.9 9 10.1 1.6 5 8 6.6 12.8 3.2" />
          {/* Circuit traces from the core out to nodes */}
          <path d="M28 16h-5l-2.6 2.6" />
          <path d="M28 27h-7" />
          <path d="M28 38h-5l-2.6-2.6" />
          <circle cx="19.4" cy="19.6" r="2.4" fill="currentColor" stroke="none" />
          <circle cx="19" cy="27" r="2.4" fill="currentColor" stroke="none" />
          <circle cx="19.4" cy="34.4" r="2.4" fill="currentColor" stroke="none" />
        </g>
        <use href="#hemisphere" transform="matrix(-1 0 0 1 64 0)" />
        {/* Spine below, like the logo's base trace */}
        <path d="M24 50l8-4 8 4" />
      </g>
      {/* Bright core */}
      <circle cx="32" cy="27" r="6.5" fill="currentColor" opacity="0.25" />
      <circle cx="32" cy="27" r="4" fill="currentColor" />
    </svg>
  );
}

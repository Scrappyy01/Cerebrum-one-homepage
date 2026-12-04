import { SITE_ADDRESS } from '../content/site';
import { LINK } from './ui';

// Indicative location diagram (not to scale) until the final project location map is supplied.
// It shows only the relationships the website copy describes: the site within the Stapylton
// industrial area and its expansion investigation area, the M1 corridor, and the direction of
// Brisbane, the Gold Coast and Moreton Bay.

const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE_ADDRESS)}`;

export default function LocationMap({ className = '' }: { className?: string }) {
  return (
    <figure className={className}>
      <svg
        viewBox="0 0 600 440"
        role="img"
        aria-labelledby="location-map-title location-map-desc"
        className="h-auto w-full border border-brand-accent/40 bg-[#07101e] light:border-brand-accent/25 light:bg-[#f7fafd]"
      >
        <title id="location-map-title">Indicative project location</title>
        <desc id="location-map-desc">
          Diagram, not to scale. The Fortis Cerebrum One site at {SITE_ADDRESS} sits within the Stapylton industrial
          area, next to the City of Gold Coast&apos;s Stapylton Industrial Area Expansion Investigation area, east of the
          M1 Pacific Motorway. Brisbane is to the north, the Gold Coast to the south and Moreton Bay to the east.
        </desc>
        <defs>
          <pattern id="map-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="10" stroke="#5cb0ff" strokeWidth="2" strokeOpacity="0.35" className="light:stroke-[#1668c2]" />
          </pattern>
          <pattern id="map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0v40" fill="none" stroke="#1f8ae0" strokeOpacity="0.08" />
          </pattern>
          <radialGradient id="map-pulse">
            <stop offset="0" stopColor="#5cb0ff" stopOpacity="0.6" />
            <stop offset="1" stopColor="#5cb0ff" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="600" height="440" fill="url(#map-grid)" />

        {/* Moreton Bay */}
        <path d="M500 0h100v440H530c-20-60 10-110-10-170s-40-120-20-270z" fill="#0f2e52" className="light:fill-[#d6e8f8]" />
        <text x="555" y="230" fill="#5cb0ff" className="light:fill-[#1668c2]" fillOpacity="0.8" fontSize="12" letterSpacing="2" textAnchor="middle" transform="rotate(90 555 230)">
          MORETON BAY
        </text>

        {/* Industrial expansion investigation area */}
        <path d="M300 230l150-20 20 120-140 40-40-60z" fill="url(#map-hatch)" stroke="#5cb0ff" className="light:stroke-[#1668c2]" strokeOpacity="0.6" strokeDasharray="6 4" />
        {/* Established industrial area */}
        <path d="M250 110l170-10 30 110-150 20-60-30z" fill="#1f8ae0" fillOpacity="0.22" stroke="#1f8ae0" strokeOpacity="0.8" />

        {/* M1 Pacific Motorway */}
        <path d="M190 -10c10 90 30 160 20 240s-30 140-10 220" fill="none" stroke="#e8eef7" strokeOpacity="0.85" strokeWidth="6" className="light:stroke-[#8a97a8]" />
        <path d="M190 -10c10 90 30 160 20 240s-30 140-10 220" fill="none" stroke="#07101e" strokeWidth="1.5" strokeDasharray="10 10" className="light:stroke-[#ffffff]" />
        <rect x="150" y="196" width="40" height="22" rx="3" fill="#0b7a3e" />
        <text x="170" y="212" fill="#fff" fontSize="13" fontWeight="600" textAnchor="middle">M1</text>

        {/* Site */}
        <circle cx="350" cy="175" r="34" fill="url(#map-pulse)">
          <animate attributeName="r" values="18;38;18" dur="3s" repeatCount="indefinite" />
        </circle>
        <path d="M350 186s14-12.4 14-24a14 14 0 10-28 0c0 11.6 14 24 14 24z" fill="#5cb0ff" stroke="#fff" strokeWidth="1.5" className="light:fill-[#1f8ae0]" />
        <circle cx="350" cy="162" r="5" fill="#07101e" className="light:fill-[#ffffff]" />

        {/* Labels */}
        <g fontSize="12" fill="#e8eef7" className="light:fill-[#0d1b2e]">
          <text x="350" y="208" textAnchor="middle" fontSize="13" fontWeight="600" letterSpacing="1">FORTIS CEREBRUM ONE</text>
          <text x="350" y="224" textAnchor="middle" fillOpacity="0.75">50 Johnstone Road</text>
          <text x="262" y="132" fill="#5cb0ff" letterSpacing="1" className="light:fill-[#1668c2]">STAPYLTON INDUSTRIAL AREA</text>
          <text x="385" y="300" fill="#5cb0ff" fontSize="11" letterSpacing="1" textAnchor="middle" className="light:fill-[#1668c2]">INDUSTRIAL AREA</text>
          <text x="385" y="315" fill="#5cb0ff" fontSize="11" letterSpacing="1" textAnchor="middle" className="light:fill-[#1668c2]">EXPANSION INVESTIGATION</text>
        </g>

        {/* Direction arrows */}
        <g fill="#e8eef7" fillOpacity="0.8" fontSize="12" letterSpacing="2" className="light:fill-[#0d1b2e]">
          <path d="M90 52l8-14 8 14z" />
          <text x="98" y="70" textAnchor="middle">BRISBANE</text>
          <path d="M90 388l8 14 8-14z" />
          <text x="98" y="380" textAnchor="middle">GOLD COAST</text>
        </g>
        <g transform="translate(40 410)" fill="#e8eef7" fillOpacity="0.7" fontSize="11" className="light:fill-[#0d1b2e]">
          <path d="M0 0l6-16 6 16-6-4z" />
          <text x="6" y="14" textAnchor="middle">N</text>
        </g>
      </svg>
      <figcaption className="mt-3 flex flex-col gap-1 text-xs text-white/75 sm:flex-row sm:items-center sm:justify-between">
        <span>Indicative only, not to scale.</span>
        <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
          View {SITE_ADDRESS} on Google Maps
        </a>
      </figcaption>
    </figure>
  );
}

// Simple line icons (24x24, 1.5px stroke) shared across sections. They inherit colour from `currentColor`.

const iconProps = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const GlobeIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
  </svg>
);

export const BoltIcon = () => (
  <svg {...iconProps}>
    <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
  </svg>
);

export const HealthIcon = () => (
  <svg {...iconProps}>
    <path d="M3 12h4l2-5 4 10 2-5h6" />
  </svg>
);

export const RocketIcon = () => (
  <svg {...iconProps}>
    <path d="M12 2c3 2.5 4.5 6 4.5 10v4h-9v-4c0-4 1.5-7.5 4.5-10z" />
    <path d="M7.5 13L5 16v3l2.5-1.5M16.5 13L19 16v3l-2.5-1.5M10 20h4" />
    <circle cx="12" cy="9" r="1.5" />
  </svg>
);

export const SatelliteIcon = () => (
  <svg {...iconProps}>
    <rect x="9" y="9" width="6" height="6" rx="1" transform="rotate(45 12 12)" />
    <path d="M7.8 7.8L4 4M16.2 16.2L20 20M3 9l3-3M15 21l3-3M17 3a4 4 0 014 4M17 6.5a1 1 0 011 1" />
  </svg>
);

export const GraduationIcon = () => (
  <svg {...iconProps}>
    <path d="M2 9l10-5 10 5-10 5L2 9z" />
    <path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6" />
  </svg>
);

export const PhoneIcon = () => (
  <svg {...iconProps}>
    <rect x="6" y="2" width="12" height="20" rx="2.5" />
    <path d="M11 18h2" />
  </svg>
);

export const NetworkIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="5" r="2" />
    <circle cx="5" cy="19" r="2" />
    <circle cx="19" cy="19" r="2" />
    <path d="M12 7v5M12 12l-5.5 5.5M12 12l5.5 5.5" />
  </svg>
);

export const ServerIcon = () => (
  <svg {...iconProps}>
    <rect x="3" y="3" width="18" height="7" rx="1.5" />
    <rect x="3" y="14" width="18" height="7" rx="1.5" />
    <path d="M7 6.5h.01M7 17.5h.01M11 6.5h6M11 17.5h6" />
  </svg>
);

export const StorageIcon = () => (
  <svg {...iconProps}>
    <ellipse cx="12" cy="5.5" rx="8" ry="3" />
    <path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
  </svg>
);

export const CoolingIcon = () => (
  <svg {...iconProps}>
    <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />
    <path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5" />
  </svg>
);

export const CardIcon = () => (
  <svg {...iconProps}>
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <path d="M2 10h20M6 15h4" />
  </svg>
);

export const CivicIcon = () => (
  <svg {...iconProps}>
    <path d="M3 21h18M4 10h16M12 3l8 5H4l8-5zM6 10v8M10 10v8M14 10v8M18 10v8" />
  </svg>
);

export const ChipIcon = () => (
  <svg {...iconProps}>
    <rect x="6" y="6" width="12" height="12" rx="1.5" />
    <rect x="9.5" y="9.5" width="5" height="5" rx="0.5" />
    <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
  </svg>
);

export const ShieldIcon = () => (
  <svg {...iconProps}>
    <path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5l8-3z" />
    <path d="M8.5 12l2.5 2.5 4.5-5" />
  </svg>
);

export const PlayIcon = () => (
  <svg {...iconProps}>
    <rect x="2" y="4" width="20" height="14" rx="2" />
    <path d="M10 8.5v5l4.5-2.5L10 8.5zM8 21h8" />
  </svg>
);

export const CloudIcon = () => (
  <svg {...iconProps}>
    <path d="M7 18a4.5 4.5 0 01-.6-8.96A6 6 0 0118 8.5a4.75 4.75 0 01-.5 9.5H7z" />
  </svg>
);

export const BriefcaseIcon = () => (
  <svg {...iconProps}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M3 12h18" />
  </svg>
);

export const SunIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);

export const DropletIcon = () => (
  <svg {...iconProps}>
    <path d="M12 2.5S5.5 9.6 5.5 14a6.5 6.5 0 0013 0c0-4.4-6.5-11.5-6.5-11.5z" />
    <path d="M9 14.5a3 3 0 003 3" />
  </svg>
);

export const CommunityIcon = () => (
  <svg {...iconProps}>
    <path d="M3 21h18M5 21v-8l5-4 5 4v8M9 21v-4h2v4" />
    <path d="M17 21v-6M17 15c-1.7 0-3-1.6-3-3.5S15.3 7 17 7s3 2.6 3 4.5-1.3 3.5-3 3.5z" />
  </svg>
);

export const PinIcon = () => (
  <svg {...iconProps}>
    <path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

export const RoadIcon = () => (
  <svg {...iconProps}>
    <path d="M8 3L4 21M16 3l4 18M12 4v3M12 11v3M12 18v2" />
  </svg>
);

export const ChatIcon = () => (
  <svg {...iconProps}>
    <path d="M4 5h11a2 2 0 012 2v6a2 2 0 01-2 2H9l-4 3v-3H4a2 2 0 01-2-2V7a2 2 0 012-2z" />
    <path d="M17 9h3a2 2 0 012 2v6a2 2 0 01-2 2h-1v3l-4-3h-3a2 2 0 01-2-2v-1" />
  </svg>
);

export const DocumentIcon = () => (
  <svg {...iconProps}>
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
    <path d="M14 2v6h6M8 13h8M8 17h5" />
  </svg>
);

export const CraneIcon = () => (
  <svg {...iconProps}>
    <path d="M6 22V3M2 22h8M6 3l15 4M6 7h15M17 7v5" />
    <rect x="15" y="12" width="4" height="3" rx="0.5" />
    <path d="M6 11l4-4M6 15l4-4" />
  </svg>
);

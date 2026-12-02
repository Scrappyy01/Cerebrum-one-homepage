// Typed access to the data centre dataset (data-centres.json) used by the globe.
// To add a project, add a record to data-centres.json; the globe, filters and stats update themselves.

import dataset from './data-centres.json';

export type Status = 'operational' | 'under-construction' | 'approved' | 'planning' | 'announced';

export type DataCentre = {
  id: string;
  name: string;
  city: string;
  region: string;
  country: string;
  capacityMW: number;
  operator: string | null;
  status: Status | null;
  description: string | null;
  expectedCompletion: string | null;
  latitude: number;
  longitude: number;
  coordinatesApproximate: boolean;
  locationNeedsVerification: boolean;
  image: string | null;
  imageIsRepresentative: boolean;
  sources: { label: string; url: string }[];
};

export const DATA_CENTRES = dataset.records as DataCentre[];
export const DATASET_META = dataset.meta;

// Marker colours, as specified. Grey is used while a status has not been confirmed.
export const STATUS_INFO: Record<Status | 'unconfirmed', { label: string; color: string }> = {
  operational: { label: 'Operational', color: '#22c55e' },
  'under-construction': { label: 'Under construction', color: '#3b82f6' },
  approved: { label: 'Approved', color: '#eab308' },
  planning: { label: 'Planning', color: '#f97316' },
  announced: { label: 'Announced', color: '#a855f7' },
  unconfirmed: { label: 'Status to be confirmed', color: '#64748b' },
};

export const statusKey = (d: Pick<DataCentre, 'status'>) => d.status ?? 'unconfirmed';

export const formatMW = (mw: number) => `${mw.toLocaleString('en-AU', { maximumFractionDigits: 1 })} MW`;

// Fortis Cerebrum One: our own proposed project, highlighted separately and not counted in the stats
export const FORTIS_PROJECT: DataCentre = {
  id: 'fortis-cerebrum-one',
  name: 'Fortis Cerebrum One',
  city: 'Stapylton',
  region: 'Queensland',
  country: 'Australia',
  capacityMW: 1000,
  operator: 'Fortis Cerebrum One',
  status: 'planning',
  description:
    "Proposed next generation data centre at 50 Johnstone Road, Stapylton, within the northern Gold Coast's established industrial and logistics corridor. In the early stages of planning, targeting development approval by mid-2028.",
  expectedCompletion: 'Target commissioning 2031',
  latitude: -27.74,
  longitude: 153.24,
  coordinatesApproximate: true,
  locationNeedsVerification: false,
  image: '/hero-campus-exterior.webp',
  imageIsRepresentative: true,
  sources: [],
};

'use client';

// Interactive globe of hyperscale data centre campuses worldwide (500 MW and above), with
// illustrative animated links from the Fortis Cerebrum One site to each one.
// Drag to rotate, zoom with the buttons, pinch or Ctrl + scroll, hover a marker for its name and
// capacity, and click it to zoom in and open its details. Data lives in content/data-centres.json.
// Drawn on a <canvas> with d3-geo; the world map loads only when the globe nears the screen.

import { useEffect, useMemo, useRef, useState } from 'react';
import { geoDistance, geoGraticule10, geoOrthographic, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import {
  DATA_CENTRES,
  DATASET_META,
  FORTIS_PROJECT,
  STATUS_INFO,
  formatMW,
  statusKey,
  type DataCentre,
} from '../content/data-centres';

// ---------------------------------------------------------------------------------------------
// Globe engine settings

const HOME: { rotate: [number, number]; zoom: number } = { rotate: [-125, 8], zoom: 1 }; // Australia and Asia-Pacific
// Every data centre pin uses the same grey, as supplied: the dataset status is not used for colour
const PIN_COLOR = STATUS_INFO.unconfirmed.color;
const MIN_ZOOM = 1;
const MAX_ZOOM = 14;
const FOCUS_ZOOM = 7; // zoom level when a marker is clicked
const COLORS = {
  oceanInner: '#1d4f8f',
  oceanOuter: '#0b2147',
  land: 'rgba(214, 226, 242, 0.85)',
  border: 'rgba(120, 190, 255, 0.85)',
  graticule: 'rgba(92, 176, 255, 0.10)',
};

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Marker radius in pixels: grows with capacity, and a little with zoom */
const radiusFor = (mw: number, zoom: number) => (4 + Math.sqrt(mw / 2400) * 6) * Math.min(1 + (zoom - 1) * 0.05, 1.5);

type Drawn = { record: DataCentre; x: number; y: number; r: number };

type Engine = {
  flyTo: (d: DataCentre, zoom?: number) => void;
  reset: () => void;
  zoomBy: (factor: number) => void;
};

// ---------------------------------------------------------------------------------------------
// Filters

const CAPACITY_RANGES = [
  { id: 'all', label: 'All capacities', min: 0, max: Infinity },
  { id: '500-999', label: '500–999 MW', min: 500, max: 999.99 },
  { id: '1000-1499', label: '1,000–1,499 MW', min: 1000, max: 1499.99 },
  { id: '1500+', label: '1,500 MW and above', min: 1500, max: Infinity },
];

type Filters = { country: string; region: string; capacity: string; operator: string; status: string };
const NO_FILTERS: Filters = { country: '', region: '', capacity: 'all', operator: '', status: '' };
const UNCONFIRMED = '__unconfirmed';

const unique = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));

function matches(d: DataCentre, query: string, f: Filters) {
  const q = query.trim().toLowerCase();
  if (q && ![d.name, d.city, d.region, d.country, d.operator ?? ''].some((v) => v.toLowerCase().includes(q))) return false;
  if (f.country && d.country !== f.country) return false;
  if (f.region && d.region !== f.region) return false;
  const range = CAPACITY_RANGES.find((r) => r.id === f.capacity) ?? CAPACITY_RANGES[0];
  if (d.capacityMW < range.min || d.capacityMW > range.max) return false;
  if (f.operator === UNCONFIRMED ? d.operator !== null : f.operator && d.operator !== f.operator) return false;
  if (f.status && statusKey(d) !== f.status) return false;
  return true;
}

// ---------------------------------------------------------------------------------------------
// Small UI pieces

const ZOOM_BUTTON =
  'flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#0c1322]/85 text-lg text-white hover:bg-brand-accent';

const SELECT =
  'w-full cursor-pointer border border-brand-accent/30 bg-black/40 px-2.5 py-2 text-xs text-white focus:border-brand-accent focus:outline-none';

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="border border-brand-accent/40 bg-brand-accent/10 px-3 py-3 text-left">
      <p className="text-2xl leading-none font-light text-white tabular-nums md:text-3xl">{value}</p>
      <p className="mt-1.5 text-[11px] leading-snug text-white/70">{label}</p>
    </div>
  );
}

function StatusBadge({ d }: { d: DataCentre }) {
  const info = STATUS_INFO[statusKey(d)];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-2.5 py-1 text-xs text-white/90">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: info.color }} aria-hidden="true" />
      {info.label}
    </span>
  );
}

function Detail({ d, onClose }: { d: DataCentre; onClose: () => void }) {
  const isFortis = d.id === FORTIS_PROJECT.id;
  return (
    <div className="relative flex h-full flex-col overflow-hidden border border-brand-accent/50 bg-[#0c1322] text-left text-white shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
      {d.image && (
        <div className="theme-dark relative h-40 shrink-0 md:h-44">
          {/* eslint-disable-next-line @next/next/no-img-element -- dataset images may be remote, any size */}
          <img src={d.image} alt={`${d.name}`} className="absolute inset-0 h-full w-full object-cover" />
          {d.imageIsRepresentative && (
            <span className="absolute bottom-2 left-2 bg-black/70 px-2 py-0.5 text-[10px] tracking-wider text-white/85">
              {isFortis ? 'CONCEPT RENDER' : 'REPRESENTATIVE IMAGE'}
            </span>
          )}
        </div>
      )}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close details"
        className="absolute top-2 right-2 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
      >
        ✕
      </button>

      <div className="flex-1 overflow-y-auto p-5">
        {isFortis && <p className="text-[10px] tracking-[0.2em] text-[#5cb0ff]">THIS PROJECT</p>}
        <h4 className={`text-lg leading-snug font-medium ${d.image ? '' : 'pr-8'}`}>{d.name}</h4>
        <p className="mt-1 text-sm text-white/70">
          {d.city}, {d.region} · {d.country}
        </p>
        <p className="mt-4 text-4xl font-light text-[#5cb0ff] tabular-nums">{formatMW(d.capacityMW)}</p>
        <p className="text-[11px] text-white/55">Published capacity</p>

        <div className="mt-4">
          <StatusBadge d={d} />
        </div>

        <dl className="mt-5 space-y-3 text-sm">
          <div>
            <dt className="text-[11px] tracking-widest text-white/50">OPERATOR / DEVELOPER</dt>
            <dd className="mt-0.5">{d.operator ?? <span className="text-white/60">To be confirmed</span>}</dd>
          </div>
          <div>
            <dt className="text-[11px] tracking-widest text-white/50">DESCRIPTION</dt>
            <dd className="mt-0.5 leading-relaxed text-white/85">
              {d.description ?? (
                <span className="text-white/60">
                  Hyperscale data centre campus with a published capacity of {formatMW(d.capacityMW)}. Project details to be
                  confirmed.
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] tracking-widest text-white/50">EXPECTED COMPLETION</dt>
            <dd className="mt-0.5">{d.expectedCompletion ?? <span className="text-white/60">Not published</span>}</dd>
          </div>
          <div>
            <dt className="text-[11px] tracking-widest text-white/50">COORDINATES</dt>
            <dd className="mt-0.5 tabular-nums">
              {d.latitude.toFixed(2)}, {d.longitude.toFixed(2)}
              {d.coordinatesApproximate && <span className="block text-xs text-white/60">Approximate (town or suburb level)</span>}
              {d.locationNeedsVerification && <span className="block text-xs text-amber-300">Map position requires verification</span>}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] tracking-widest text-white/50">SOURCES</dt>
            <dd className="mt-0.5">
              {d.sources.length ? (
                <ul className="space-y-1">
                  {d.sources.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-[#5cb0ff] underline underline-offset-2 hover:text-white">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-white/60">{isFortis ? 'See the project information on this website' : 'To be added after verification'}</span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------

export default function AustraliaGlobe({ className = '' }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [selected, setSelected] = useState<DataCentre | null>(null);
  const [hover, setHover] = useState<{ d: DataCentre; x: number; y: number } | null>(null);
  const [zoomHint, setZoomHint] = useState(false);

  const filtered = useMemo(() => DATA_CENTRES.filter((d) => matches(d, query, filters)), [query, filters]);

  // The canvas engine reads the latest values from refs, so it never needs restarting
  const filteredRef = useRef(filtered);
  const selectedRef = useRef<DataCentre | null>(selected);
  // True while the details panel sits over the globe (large screens), so the globe shifts left
  const panelOverlapRef = useRef(false);
  // State setters never change, so the engine can hold them directly
  const onSelectRef = useRef(setSelected);
  const onHoverRef = useRef(setHover);
  useEffect(() => {
    filteredRef.current = filtered;
    selectedRef.current = selected;
    panelOverlapRef.current = !!selected && window.matchMedia('(min-width: 1024px)').matches;
  }, [filtered, selected]);

  // Options for the filter menus
  const countries = unique(DATA_CENTRES.map((d) => d.country));
  const regions = unique(DATA_CENTRES.filter((d) => !filters.country || d.country === filters.country).map((d) => d.region));
  const operators = unique(DATA_CENTRES.flatMap((d) => (d.operator ? [d.operator] : [])));

  // Dashboard figures for the current selection
  const totals = {
    projects: filtered.length,
    capacity: filtered.reduce((sum, d) => sum + d.capacityMW, 0),
    countries: new Set(filtered.map((d) => d.country)).size,
    operational: filtered.filter((d) => d.status === 'operational').length,
    construction: filtered.filter((d) => d.status === 'under-construction').length,
    planning: filtered.filter((d) => d.status === 'planning' || d.status === 'announced' || d.status === 'approved').length,
    unconfirmed: filtered.filter((d) => d.status === null).length,
  };

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!wrap || !canvas || !ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const projection = geoOrthographic().clipAngle(90).precision(0.3);
    const path = geoPath(projection, ctx);
    const graticule = geoGraticule10();

    let land: GeoPermissibleObjects | null = null;
    let borders: GeoPermissibleObjects | null = null;
    let rotation: [number, number] = [HOME.rotate[0] + 60, HOME.rotate[1] - 10]; // starts turned away, then spins in
    let zoom = 1;
    let size = 0;
    let baseScale = 1;
    let dpr = 1;
    let frame = 0;
    let visible = false;
    let anim: { from: [number, number]; to: [number, number]; fromZoom: number; toZoom: number; start: number; duration: number } | null = null;
    let velocity: [number, number] = [0, 0];
    let drag: { x: number; y: number; moved: boolean; rot: [number, number] } | null = null;
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch: { dist: number; zoom: number } | null = null;
    let drawn: Drawn[] = [];
    let fortisDrawn: Drawn | null = null;
    // Once someone has moved or zoomed the globe, the intro spin must not override their view
    let interacted = false;
    let offsetX = 0; // horizontal shift of the globe, eased towards its target each frame

    const resize = () => {
      const { width } = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = width;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(width * dpr);
      baseScale = width * 0.44;
    };

    const isFront = (lon: number, lat: number) => geoDistance([lon, lat], [-rotation[0], -rotation[1]]) < Math.PI / 2 - 0.02;

    /** Screen positions for visible markers; markers too close together fan out around their group */
    const layoutMarkers = (records: DataCentre[]) => {
      const placed: Drawn[] = [];
      for (const record of records) {
        if (!isFront(record.longitude, record.latitude)) continue;
        const pt = projection([record.longitude, record.latitude]);
        if (!pt) continue;
        placed.push({ record, x: pt[0], y: pt[1], r: radiusFor(record.capacityMW, zoom) });
      }
      // Group overlapping markers (greedy), then spread each group on a small circle
      const groups: Drawn[][] = [];
      for (const m of placed) {
        const g = groups.find((grp) => grp.some((o) => Math.hypot(o.x - m.x, o.y - m.y) < o.r + m.r + 2));
        if (g) g.push(m);
        else groups.push([m]);
      }
      const out: (Drawn & { ox: number; oy: number })[] = [];
      for (const g of groups) {
        if (g.length === 1) {
          out.push({ ...g[0], ox: g[0].x, oy: g[0].y });
          continue;
        }
        const cx = g.reduce((s, m) => s + m.x, 0) / g.length;
        const cy = g.reduce((s, m) => s + m.y, 0) / g.length;
        const maxR = Math.max(...g.map((m) => m.r));
        const ring = Math.max(maxR * 2.4, (g.length * (maxR * 2 + 3)) / (2 * Math.PI));
        g.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
        g.forEach((m, i) => {
          const a = -Math.PI / 2 + (i / g.length) * Math.PI * 2;
          out.push({ ...m, ox: m.x, oy: m.y, x: cx + Math.cos(a) * ring, y: cy + Math.sin(a) * ring });
        });
      }
      return out;
    };

    const render = (time: number) => {
      // Keep the focused point clear of the details panel on large screens
      const targetOffset = panelOverlapRef.current ? -Math.min(size * 0.24, 160) : 0;
      offsetX += (targetOffset - offsetX) * 0.12;
      const cx = size / 2 + offsetX;
      const cy = size / 2;
      projection.rotate([rotation[0], rotation[1], 0]).scale(baseScale * zoom).translate([cx, cy]);
      const r = projection.scale();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      // Atmosphere glow (only meaningful while the whole globe is in view)
      if (zoom < 1.6) {
        const glow = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.18);
        glow.addColorStop(0, 'rgba(92, 176, 255, 0.45)');
        glow.addColorStop(1, 'rgba(92, 176, 255, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, size, size);
      }

      // Ocean
      const ocean = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
      ocean.addColorStop(0, COLORS.oceanInner);
      ocean.addColorStop(1, COLORS.oceanOuter);
      ctx.beginPath();
      path({ type: 'Sphere' });
      ctx.fillStyle = ocean;
      ctx.fill();

      ctx.beginPath();
      path(graticule);
      ctx.strokeStyle = COLORS.graticule;
      ctx.lineWidth = 1;
      ctx.stroke();

      if (land) {
        ctx.beginPath();
        path(land);
        ctx.fillStyle = COLORS.land;
        ctx.fill();
      }
      // Illuminated country boundaries
      if (borders) {
        ctx.save();
        ctx.beginPath();
        path(borders);
        ctx.strokeStyle = COLORS.border;
        ctx.lineWidth = zoom > 3 ? 1.2 : 0.8;
        ctx.shadowColor = 'rgba(92, 176, 255, 0.9)';
        ctx.shadowBlur = 6;
        ctx.stroke();
        ctx.restore();
      }

      // Soft shading on the globe edge for depth
      const shade = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
      shade.addColorStop(0.6, 'rgba(0, 0, 0, 0)');
      shade.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
      ctx.beginPath();
      path({ type: 'Sphere' });
      ctx.fillStyle = shade;
      ctx.fill();

      // Illustrative links from the Fortis site to every data centre (not real network routes).
      // Dashes travel along each line to suggest data moving between them.
      {
        const fortisPt: [number, number] = [FORTIS_PROJECT.longitude, FORTIS_PROJECT.latitude];
        ctx.save();
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.lineDashOffset = reduceMotion ? 0 : -((time / 55) % 10);
        ctx.strokeStyle = 'rgba(92, 176, 255, 0.28)';
        for (const d of filteredRef.current) {
          ctx.beginPath();
          path({ type: 'LineString', coordinates: [fortisPt, [d.longitude, d.latitude]] });
          ctx.stroke();
        }
        ctx.restore();
      }

      // Data centre markers
      const sel = selectedRef.current;
      const laid = layoutMarkers(filteredRef.current);
      drawn = laid;
      for (const m of laid) {
        if (m.ox !== m.x || m.oy !== m.y) {
          // Leader line from the fanned-out marker back to its real position
          ctx.beginPath();
          ctx.moveTo(m.ox, m.oy);
          ctx.lineTo(m.x, m.y);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(m.ox, m.oy, 1.8, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
          ctx.fill();
        }
      }
      for (const m of laid) {
        const isSel = sel?.id === m.record.id;
        const color = PIN_COLOR;
        const pr = (isSel ? 8 : 6.5) * (zoom > 3 ? 1.15 : 1); // head radius
        const h = pr * 3; // pin height; the tip sits on the geo point (m.x, m.y)
        const hy = m.y - h + pr; // head centre
        if (isSel) {
          const pulse = reduceMotion ? 0.5 : (time / 1400) % 1;
          ctx.beginPath();
          ctx.arc(m.x, hy, pr + 4 + pulse * 14, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.8 * (1 - pulse)})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        // Teardrop location pin, pointing at the data centre's position
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.bezierCurveTo(m.x - pr * 0.4, m.y - h * 0.45, m.x - pr, m.y - h * 0.55, m.x - pr, hy);
        ctx.arc(m.x, hy, pr, Math.PI, 0);
        ctx.bezierCurveTo(m.x + pr, m.y - h * 0.55, m.x + pr * 0.4, m.y - h * 0.45, m.x, m.y);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = isSel ? 16 : 6;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = isSel ? 2 : 1.3;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        // Hollow centre, so the pin reads as a location marker
        ctx.beginPath();
        ctx.arc(m.x, hy, pr * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.fill();
      }

      // Labels: always for the selected marker; for others only when zoomed in and only where they
      // don't overlap another label (the selected one goes first so it always wins)
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.textAlign = 'left';
      const taken: { x: number; y: number; w: number; h: number }[] = [];
      const ordered = [...laid].sort((a, b) => (b.record.id === sel?.id ? 1 : 0) - (a.record.id === sel?.id ? 1 : 0));
      for (const m of ordered) {
        const isSel = sel?.id === m.record.id;
        if (!isSel && zoom < 6) continue;
        const pr = (isSel ? 8 : 6.5) * (zoom > 3 ? 1.15 : 1);
        const hy = m.y - pr * 3 + pr; // label sits beside the pin head
        const lx = m.x + pr + 5;
        const label = `${m.record.name} · ${formatMW(m.record.capacityMW)}`;
        const box = { x: lx - 2, y: hy - 9, w: ctx.measureText(label).width + 6, h: 18 };
        if (taken.some((t) => box.x < t.x + t.w && box.x + box.w > t.x && box.y < t.y + t.h && box.y + box.h > t.y)) continue;
        taken.push(box);
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(7, 16, 30, 0.85)';
        ctx.strokeText(label, lx, hy + 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, lx, hy + 4);
      }

      // Fortis Cerebrum One: highlighted pin (not part of the dataset statistics)
      fortisDrawn = null;
      if (isFront(FORTIS_PROJECT.longitude, FORTIS_PROJECT.latitude)) {
        const pt = projection([FORTIS_PROJECT.longitude, FORTIS_PROJECT.latitude]);
        if (pt) {
          const [x, y] = pt;
          const pulse = reduceMotion ? 0.5 : (time / 1600) % 1;
          ctx.beginPath();
          ctx.arc(x, y, 6 + pulse * 20, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(92, 176, 255, ${0.45 * (1 - pulse)})`;
          ctx.fill();
          const h = 24;
          const pr = 8;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.bezierCurveTo(x - pr * 0.4, y - h * 0.45, x - pr, y - h * 0.55, x - pr, y - h + pr);
          ctx.arc(x, y - h + pr, pr, Math.PI, 0);
          ctx.bezierCurveTo(x + pr, y - h * 0.55, x + pr * 0.4, y - h * 0.45, x, y);
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = 'rgba(92, 176, 255, 0.9)';
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.arc(x, y - h + pr, pr * 0.45, 0, Math.PI * 2);
          ctx.fillStyle = '#1f8ae0';
          ctx.fill();
          ctx.font = '600 12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(7, 16, 30, 0.85)';
          ctx.strokeText('Fortis Cerebrum One', x, y - h - 6);
          ctx.fillStyle = '#ffffff';
          ctx.fillText('Fortis Cerebrum One', x, y - h - 6);
          fortisDrawn = { record: FORTIS_PROJECT, x, y: y - h + pr, r: 12 };
        }
      }
    };

    const tick = (time: number) => {
      if (anim) {
        const t = anim.duration ? Math.min(1, (time - anim.start) / anim.duration) : 1;
        const k = ease(t);
        rotation = [anim.from[0] + (anim.to[0] - anim.from[0]) * k, anim.from[1] + (anim.to[1] - anim.from[1]) * k];
        // Zoom eases on a log scale so it feels even
        zoom = Math.exp(Math.log(anim.fromZoom) + (Math.log(anim.toZoom) - Math.log(anim.fromZoom)) * k);
        if (t >= 1) anim = null;
      } else if (!drag && (Math.abs(velocity[0]) > 0.01 || Math.abs(velocity[1]) > 0.01)) {
        // Inertia after a drag
        rotation = [rotation[0] + velocity[0], clamp(rotation[1] + velocity[1], -85, 85)];
        velocity = [velocity[0] * 0.92, velocity[1] * 0.92];
      }
      render(time);
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (visible && !frame) frame = requestAnimationFrame(tick);
    };

    const animateTo = (rotate: [number, number], toZoom: number, duration = 1200) => {
      // Turn the short way round
      const delta = ((rotate[0] - rotation[0]) % 360 + 540) % 360 - 180;
      const to: [number, number] = [rotation[0] + delta, clamp(rotate[1], -85, 85)];
      anim = { from: [...rotation], to, fromZoom: zoom, toZoom: clamp(toZoom, MIN_ZOOM, MAX_ZOOM), start: performance.now(), duration: reduceMotion ? 0 : duration };
      velocity = [0, 0];
      start();
    };

    engineRef.current = {
      flyTo: (d, toZoom = FOCUS_ZOOM) => {
        interacted = true;
        animateTo([-d.longitude, -d.latitude], Math.max(zoom, toZoom), 1400);
      },
      reset: () => {
        interacted = true;
        animateTo(HOME.rotate, HOME.zoom, 1200);
      },
      zoomBy: (factor) => {
        interacted = true;
        animateTo([...rotation], zoom * factor, 350);
      },
    };

    // Pointer: drag to rotate, pinch to zoom, hover for a tooltip, click a marker to open it
    const local = (e: { clientX: number; clientY: number }) => {
      const b = canvas.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top] as [number, number];
    };
    const hitTest = (x: number, y: number): DataCentre | null => {
      if (fortisDrawn && Math.hypot(fortisDrawn.x - x, fortisDrawn.y - y) < fortisDrawn.r + 4) return fortisDrawn.record;
      let hit: DataCentre | null = null;
      let best = Infinity;
      for (const m of drawn) {
        // The pin head sits above the geo point; accept a hit on either the head or the tip
        const hy = m.y - 7 * 3 + 7;
        const d = Math.min(Math.hypot(m.x - x, hy - y), Math.hypot(m.x - x, m.y - y));
        if (d < 13 && d < best) {
          best = d;
          hit = m.record;
        }
      }
      return hit;
    };

    const onDown = (e: PointerEvent) => {
      const [x, y] = local(e);
      interacted = true;
      pointers.set(e.pointerId, { x, y });
      canvas.setPointerCapture(e.pointerId);
      anim = null;
      velocity = [0, 0];
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom };
        drag = null;
        return;
      }
      drag = { x, y, moved: false, rot: [...rotation] };
    };
    const onMove = (e: PointerEvent) => {
      const [x, y] = local(e);
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x, y });
      if (pinch && pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        zoom = clamp(pinch.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.dist), MIN_ZOOM, MAX_ZOOM);
        start();
        return;
      }
      if (!drag) {
        const hit = hitTest(x, y);
        canvas.style.cursor = hit ? 'pointer' : 'grab';
        onHoverRef.current(hit ? { d: hit, x, y } : null);
        return;
      }
      const k = 75 / projection.scale();
      const dx = x - drag.x;
      const dy = y - drag.y;
      if (Math.hypot(dx, dy) > 4) drag.moved = true;
      const next: [number, number] = [drag.rot[0] + dx * k, clamp(drag.rot[1] - dy * k, -85, 85)];
      velocity = [next[0] - rotation[0], next[1] - rotation[1]];
      rotation = next;
      canvas.style.cursor = 'grabbing';
      onHoverRef.current(null);
      start();
    };
    const onUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pinch) {
        if (pointers.size < 2) pinch = null;
        return;
      }
      if (!drag) return;
      const wasClick = !drag.moved;
      drag = null;
      canvas.style.cursor = 'grab';
      if (!wasClick) return;
      const [x, y] = local(e);
      const hit = hitTest(x, y);
      if (hit) {
        onSelectRef.current(hit);
        engineRef.current?.flyTo(hit);
      }
    };
    const onLeave = () => onHoverRef.current(null);

    // Ctrl/⌘ + scroll zooms; a plain scroll keeps scrolling the page (and shows a hint)
    let hintTimer = 0;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) {
        setZoomHint(true);
        window.clearTimeout(hintTimer);
        hintTimer = window.setTimeout(() => setZoomHint(false), 1400);
        return;
      }
      e.preventDefault();
      anim = null;
      interacted = true;
      zoom = clamp(zoom * Math.exp(-e.deltaY * 0.0025), MIN_ZOOM, MAX_ZOOM);
      start();
    };
    // Double-click zooms in on that spot
    const onDblClick = (e: MouseEvent) => {
      const point = projection.invert?.(local(e));
      if (point) animateTo([-point[0], -point[1]], zoom * 2, 500);
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('dblclick', onDblClick);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      render(performance.now());
    });
    resizeObserver.observe(wrap);

    // Load the map and animate only while the globe is on screen
    let loading = false;
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !land && !loading) {
          loading = true;
          Promise.all([import('world-atlas/land-50m.json'), import('world-atlas/countries-50m.json')]).then(([l, c]) => {
            const landTopo = (l.default ?? l) as unknown as Topology;
            const countryTopo = (c.default ?? c) as unknown as Topology;
            land = feature(landTopo, landTopo.objects.land) as GeoPermissibleObjects;
            // Boundaries between countries only (not coastlines)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            borders = mesh(countryTopo, countryTopo.objects.countries as any, (a, b) => a !== b) as GeoPermissibleObjects;
            if (!interacted) animateTo(HOME.rotate, HOME.zoom, reduceMotion ? 0 : 1800);
          });
        }
        start();
      },
      { rootMargin: '200px' },
    );
    visibilityObserver.observe(wrap);

    resize();
    render(performance.now());
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(hintTimer);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('dblclick', onDblClick);
      engineRef.current = null;
    };
  }, []);

  const choose = (d: DataCentre) => {
    setSelected(d);
    engineRef.current?.flyTo(d);
  };
  const zoomIn = () => engineRef.current?.zoomBy(1.6);
  const zoomOut = () => engineRef.current?.zoomBy(1 / 1.6);
  const resetView = () => {
    setSelected(null);
    engineRef.current?.reset();
  };

  const setFilter = (key: keyof Filters, value: string) =>
    setFilters((prev) => ({ ...prev, [key]: value, ...(key === 'country' ? { region: '' } : {}) }));

  const filtersActive = query !== '' || JSON.stringify(filters) !== JSON.stringify(NO_FILTERS);

  return (
    <div className={`text-left ${className}`}>
      {/* Dashboard */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs tracking-widest text-brand-accent-light">GLOBAL HYPERSCALE DATA CENTRES</p>
          <p className="mt-1 text-sm text-white/70">1 GW and above, with a 500 MW+ extended set</p>
        </div>
        {filtersActive && <p className="text-xs text-white/60">Figures reflect the current search and filters</p>}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <Stat value={totals.projects} label="Qualifying projects" />
        <Stat value={formatMW(totals.capacity)} label="Total published capacity" />
        <Stat value={totals.countries} label="Countries represented" />
        <Stat value={totals.operational} label="Operational" />
        <Stat value={totals.construction} label="Under construction" />
        <Stat value={totals.planning} label="Approved, planning or announced" />
      </div>
      {totals.unconfirmed > 0 && (
        <p className="mt-2 text-xs text-white/55">
          {totals.unconfirmed} of {totals.projects} projects have a status still to be confirmed.
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
        {/* Search, filters and results */}
        <div className="order-2 lg:order-1">
          <label htmlFor="dc-search" className="sr-only">Search data centres</label>
          <input
            id="dc-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, city or country"
            className="w-full border border-brand-accent/30 bg-black/40 px-3 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-brand-accent focus:outline-none"
          />
          <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-1">
            <select aria-label="Country" value={filters.country} onChange={(e) => setFilter('country', e.target.value)} className={SELECT}>
              <option value="" className="bg-brand-bg">All countries</option>
              {countries.map((c) => <option key={c} value={c} className="bg-brand-bg">{c}</option>)}
            </select>
            <select aria-label="State or region" value={filters.region} onChange={(e) => setFilter('region', e.target.value)} className={SELECT}>
              <option value="" className="bg-brand-bg">All states and regions</option>
              {regions.map((r) => <option key={r} value={r} className="bg-brand-bg">{r}</option>)}
            </select>
            <select aria-label="Capacity" value={filters.capacity} onChange={(e) => setFilter('capacity', e.target.value)} className={SELECT}>
              {CAPACITY_RANGES.map((r) => <option key={r.id} value={r.id} className="bg-brand-bg">{r.label}</option>)}
            </select>
            <select aria-label="Operator" value={filters.operator} onChange={(e) => setFilter('operator', e.target.value)} className={SELECT}>
              <option value="" className="bg-brand-bg">All operators</option>
              {operators.map((o) => <option key={o} value={o} className="bg-brand-bg">{o}</option>)}
              <option value={UNCONFIRMED} className="bg-brand-bg">Operator to be confirmed</option>
            </select>
            <select aria-label="Development status" value={filters.status} onChange={(e) => setFilter('status', e.target.value)} className={`${SELECT} col-span-2 lg:col-span-1`}>
              <option value="" className="bg-brand-bg">All statuses</option>
              {Object.entries(STATUS_INFO).map(([k, v]) => <option key={k} value={k} className="bg-brand-bg">{v.label}</option>)}
            </select>
          </div>
          {filtersActive && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilters(NO_FILTERS);
              }}
              className="mt-2 cursor-pointer text-xs text-brand-accent-light underline underline-offset-2"
            >
              Clear search and filters
            </button>
          )}

          <ul className="mt-4 max-h-80 space-y-1 overflow-y-auto pr-1" aria-label="Data centres">
            {filtered.length === 0 && <li className="text-sm text-white/60">No data centres match.</li>}
            {[...filtered]
              .sort((a, b) => b.capacityMW - a.capacityMW)
              .map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => choose(d)}
                    aria-pressed={selected?.id === d.id}
                    className={`flex w-full cursor-pointer items-center gap-2.5 border px-2.5 py-2 text-left transition-colors ${
                      selected?.id === d.id ? 'border-brand-accent bg-brand-accent/15' : 'border-transparent hover:border-brand-accent/40 hover:bg-brand-accent/5'
                    }`}
                  >
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: STATUS_INFO[statusKey(d)].color }} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-white">{d.name}</span>
                      <span className="block truncate text-[11px] text-white/55">
                        {d.city}, {d.country}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-brand-accent-light tabular-nums">{formatMW(d.capacityMW)}</span>
                  </button>
                </li>
              ))}
          </ul>
          <button
            type="button"
            onClick={() => choose(FORTIS_PROJECT)}
            className="mt-3 flex w-full cursor-pointer items-center gap-2.5 border border-brand-accent/40 px-2.5 py-2 text-left text-sm text-white hover:border-brand-accent"
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-[#5cb0ff] bg-white" aria-hidden="true" />
            Fortis Cerebrum One (this project)
          </button>
        </div>

        {/* Globe, zoom controls, tooltip and details panel */}
        <div className="order-1 lg:order-2">
          <div className="relative">
            <div ref={wrapRef} className="relative mx-auto w-full max-w-[640px]">
              <canvas
                ref={canvasRef}
                className="aspect-square h-auto w-full touch-none select-none"
                role="img"
                aria-label={`Interactive globe of ${DATA_CENTRES.length} hyperscale data centre campuses worldwide, 500 MW and above, with illustrative links from the Fortis Cerebrum One site. Use the list to open each one.`}
              />

              {hover && (
                <div
                  className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded border border-white/15 bg-[#0c1322]/95 px-3 py-2 text-xs text-white shadow-lg"
                  style={{ left: hover.x, top: hover.y - 12 }}
                >
                  <p className="font-medium">{hover.d.name}</p>
                  <p className="text-[#5cb0ff] tabular-nums">{formatMW(hover.d.capacityMW)}</p>
                </div>
              )}

              {zoomHint && (
                <p className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto w-fit -translate-y-1/2 rounded bg-black/75 px-3 py-2 text-xs text-white">
                  Use Ctrl + scroll to zoom the globe
                </p>
              )}

              <div className="absolute top-2 left-2 flex flex-col gap-1.5">
                <button type="button" onClick={zoomIn} aria-label="Zoom in" className={ZOOM_BUTTON}>
                  +
                </button>
                <button type="button" onClick={zoomOut} aria-label="Zoom out" className={ZOOM_BUTTON}>
                  −
                </button>
                <button
                  type="button"
                  onClick={resetView}
                  aria-label="Reset view"
                  title="Reset view"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#0c1322]/85 text-white hover:bg-brand-accent"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M3 12a9 9 0 103-6.7M3 4v5h5" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Details: beside the globe on large screens, below it on smaller ones */}
            {selected && (
              <div className="mt-4 lg:absolute lg:top-0 lg:right-0 lg:mt-0 lg:h-full lg:max-h-[640px] lg:w-[19rem]">
                <Detail d={selected} onClose={resetView} />
              </div>
            )}
          </div>

          {/* Legend */}
          <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-white/80">
            <li className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-white/70" style={{ background: PIN_COLOR }} aria-hidden="true" />
              Data centre
            </li>
            <li className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border-2 border-[#5cb0ff] bg-white" aria-hidden="true" />
              Fortis Cerebrum One
            </li>
          </ul>
          <p className="mt-2 text-center text-xs text-white/50">
            Drag to rotate · +/− or Ctrl + scroll to zoom · click a pin for details. Lines from the Fortis
            site are illustrative only, not real network routes.
          </p>
          <p className="mt-1 text-center text-[11px] text-white/45">{DATASET_META.status} {DATASET_META.coordinates}</p>
        </div>
      </div>
    </div>
  );
}

'use client';

// Interactive globe centred on Australia. Drag to spin it; click a location (on the globe or in the
// list) and the globe turns to bring it to the front. Network lines are illustrative only.
// Drawn on a <canvas> with d3-geo; the world map is loaded only when the globe nears the screen.

import { useEffect, useRef, useState } from 'react';
import { geoDistance, geoGraticule10, geoOrthographic, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';

type Place = {
  id: string;
  name: string;
  detail: string;
  coords: [number, number];
  kind: 'project' | 'city' | 'international';
  /** Where to point the globe when this place is chosen, if not the place itself */
  view?: [number, number];
};

const PLACES: Place[] = [
  { id: 'stapylton', name: 'Fortis Cerebrum One', detail: 'Proposed data centre at 50 Johnstone Road, Stapylton, in the northern Gold Coast.', coords: [153.24, -27.74], kind: 'project', view: [138, -18] },
  { id: 'sydney', name: 'Sydney', detail: 'New South Wales', coords: [151.21, -33.87], kind: 'city' },
  { id: 'canberra', name: 'Canberra', detail: 'Australian Capital Territory', coords: [149.13, -35.28], kind: 'city' },
  { id: 'melbourne', name: 'Melbourne', detail: 'Victoria', coords: [144.96, -37.81], kind: 'city' },
  { id: 'hobart', name: 'Hobart', detail: 'Tasmania', coords: [147.33, -42.88], kind: 'city' },
  { id: 'adelaide', name: 'Adelaide', detail: 'South Australia', coords: [138.6, -34.93], kind: 'city' },
  { id: 'perth', name: 'Perth', detail: 'Western Australia', coords: [115.86, -31.95], kind: 'city' },
  { id: 'darwin', name: 'Darwin', detail: 'Northern Territory', coords: [130.84, -12.46], kind: 'city' },
  { id: 'singapore', name: 'Singapore', detail: 'International connection to Asia', coords: [103.82, 1.35], kind: 'international' },
  { id: 'auckland', name: 'Auckland', detail: 'International connection to New Zealand', coords: [174.76, -36.85], kind: 'international' },
  { id: 'guam', name: 'Guam', detail: 'International connection towards the Pacific and the Americas', coords: [144.79, 13.44], kind: 'international' },
];

// Illustrative connections between places (not actual network routes)
const LINKS: [string, string][] = [
  ['stapylton', 'sydney'],
  ['stapylton', 'melbourne'],
  ['stapylton', 'darwin'],
  ['stapylton', 'perth'],
  ['stapylton', 'adelaide'],
  ['sydney', 'canberra'],
  ['sydney', 'melbourne'],
  ['melbourne', 'hobart'],
  ['melbourne', 'adelaide'],
  ['adelaide', 'perth'],
  ['perth', 'singapore'],
  ['darwin', 'singapore'],
  ['sydney', 'auckland'],
  ['sydney', 'guam'],
];

const byId = Object.fromEntries(PLACES.map((p) => [p.id, p]));
const HOME: [number, number] = [-138, 26]; // rotation that centres Australia
const COLORS = {
  oceanInner: '#1d4f8f',
  oceanOuter: '#0b2147',
  land: 'rgba(214, 226, 242, 0.88)',
  landNear: 'rgba(214, 226, 242, 0.45)',
  graticule: 'rgba(92, 176, 255, 0.10)',
  link: 'rgba(92, 176, 255, 0.85)',
  linkIntl: 'rgba(232, 238, 247, 0.55)',
  pin: '#5cb0ff',
  project: '#ffffff',
};

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export default function AustraliaGlobe({ className = '' }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selected, setSelected] = useState<Place>(byId.stapylton);
  const flyToRef = useRef<(p: Place) => void>(() => {});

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
    let rotation: [number, number] = [HOME[0] + 70, HOME[1] - 10]; // starts turned away, then spins in
    let size = 0;
    let dpr = 1;
    let frame = 0;
    let visible = false;
    let dash = 0;
    let selectedId = 'stapylton';
    let anim: { from: [number, number]; to: [number, number]; start: number; duration: number } | null = null;
    let velocity: [number, number] = [0, 0];
    let drag: { x: number; y: number; moved: boolean; rot: [number, number]; last: number } | null = null;

    const resize = () => {
      const { width } = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = width;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(width * dpr);
      projection.scale(width * 0.44).translate([width / 2, width / 2]);
    };

    const isFront = (coords: [number, number]) => geoDistance(coords, [-rotation[0], -rotation[1]]) < Math.PI / 2 - 0.02;

    const drawPin = (x: number, y: number, place: Place, active: boolean, time: number) => {
      const project = place.kind === 'project';
      const s = project ? 1.25 : place.kind === 'international' ? 0.8 : 1;
      if (project) {
        const pulse = reduceMotion ? 0.5 : (time / 1600) % 1;
        ctx.beginPath();
        ctx.arc(x, y, 6 + pulse * 22, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(92, 176, 255, ${0.45 * (1 - pulse)})`;
        ctx.fill();
      }
      // Ground shadow
      ctx.beginPath();
      ctx.ellipse(x, y, 5 * s, 2 * s, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fill();
      // Teardrop pin
      const h = 22 * s;
      const r = 7 * s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x - r * 0.4, y - h * 0.45, x - r, y - h * 0.55, x - r, y - h + r);
      ctx.arc(x, y - h + r, r, Math.PI, 0);
      ctx.bezierCurveTo(x + r, y - h * 0.55, x + r * 0.4, y - h * 0.45, x, y);
      ctx.fillStyle = project ? COLORS.project : COLORS.pin;
      ctx.shadowColor = 'rgba(92, 176, 255, 0.9)';
      ctx.shadowBlur = active ? 16 : 6;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(x, y - h + r, r * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = project ? '#1f8ae0' : '#0b2147';
      ctx.fill();
      // Only the chosen place is labelled, so labels never overlap
      if (active) {
        ctx.font = `${project ? 600 : 500} ${project ? 13 : 12}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(7, 16, 30, 0.85)';
        const label = project ? 'Fortis Cerebrum One' : place.name;
        ctx.strokeText(label, x, y - h - 8);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, x, y - h - 8);
      }
    };

    const render = (time: number) => {
      projection.rotate([rotation[0], rotation[1], 0]);
      const c = size / 2;
      const r = projection.scale();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      // Atmosphere glow
      const glow = ctx.createRadialGradient(c, c, r * 0.9, c, c, r * 1.18);
      glow.addColorStop(0, 'rgba(92, 176, 255, 0.45)');
      glow.addColorStop(1, 'rgba(92, 176, 255, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      // Ocean
      const ocean = ctx.createRadialGradient(c - r * 0.35, c - r * 0.4, r * 0.1, c, c, r);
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

      // Network links: dashes travel along the line, like data moving
      ctx.save();
      ctx.lineWidth = 1.3;
      ctx.setLineDash([5, 5]);
      ctx.lineDashOffset = -dash;
      for (const [a, b] of LINKS) {
        const intl = byId[a].kind === 'international' || byId[b].kind === 'international';
        ctx.beginPath();
        path({ type: 'LineString', coordinates: [byId[a].coords, byId[b].coords] });
        ctx.strokeStyle = intl ? COLORS.linkIntl : COLORS.link;
        ctx.stroke();
      }
      ctx.restore();

      // Pins: back to front so the project pin is drawn last
      const order = [...PLACES].sort((p, q) => (p.kind === 'project' ? 1 : 0) - (q.kind === 'project' ? 1 : 0));
      for (const p of order) {
        if (!isFront(p.coords)) continue;
        const pt = projection(p.coords);
        if (pt) drawPin(pt[0], pt[1], p, p.id === selectedId, time);
      }

      // Soft shading on the globe edge for depth
      const shade = ctx.createRadialGradient(c - r * 0.3, c - r * 0.3, r * 0.2, c, c, r);
      shade.addColorStop(0.6, 'rgba(0, 0, 0, 0)');
      shade.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
      ctx.beginPath();
      path({ type: 'Sphere' });
      ctx.fillStyle = shade;
      ctx.fill();
    };

    const tick = (time: number) => {
      if (anim) {
        const t = Math.min(1, (time - anim.start) / anim.duration);
        const k = ease(t);
        rotation = [anim.from[0] + (anim.to[0] - anim.from[0]) * k, anim.from[1] + (anim.to[1] - anim.from[1]) * k];
        if (t >= 1) anim = null;
      } else if (!drag && (Math.abs(velocity[0]) > 0.01 || Math.abs(velocity[1]) > 0.01)) {
        // Inertia after a drag
        rotation = [rotation[0] + velocity[0], Math.max(-80, Math.min(80, rotation[1] + velocity[1]))];
        velocity = [velocity[0] * 0.94, velocity[1] * 0.94];
      }
      if (!reduceMotion) dash = (dash + 0.4) % 1000;
      render(time);
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (visible && !frame) frame = requestAnimationFrame(tick);
    };

    const flyTo = (coords: [number, number], duration = 1100) => {
      const to: [number, number] = [-coords[0], Math.max(-80, Math.min(80, -coords[1] + 3))];
      // Turn the short way round
      const delta = ((to[0] - rotation[0]) % 360 + 540) % 360 - 180;
      if (reduceMotion) {
        rotation = [rotation[0] + delta, to[1]];
        anim = null;
      } else {
        anim = { from: [...rotation], to: [rotation[0] + delta, to[1]], start: performance.now(), duration };
      }
      velocity = [0, 0];
      start();
    };

    flyToRef.current = (p: Place) => {
      selectedId = p.id;
      flyTo(p.view ?? p.coords);
    };

    // Pointer: drag to spin, click a pin (or anywhere on the globe) to turn it to the front
    const local = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top] as [number, number];
    };
    const onDown = (e: PointerEvent) => {
      const [x, y] = local(e);
      const dx = x - size / 2;
      const dy = y - size / 2;
      if (Math.hypot(dx, dy) > projection.scale() * 1.05) return;
      canvas.setPointerCapture(e.pointerId);
      anim = null;
      drag = { x, y, moved: false, rot: [...rotation], last: performance.now() };
      velocity = [0, 0];
    };
    const onMove = (e: PointerEvent) => {
      const [x, y] = local(e);
      if (!drag) {
        canvas.style.cursor = Math.hypot(x - size / 2, y - size / 2) <= projection.scale() ? 'grab' : 'default';
        return;
      }
      const k = 75 / projection.scale();
      const dx = x - drag.x;
      const dy = y - drag.y;
      if (Math.hypot(dx, dy) > 4) drag.moved = true;
      const next: [number, number] = [drag.rot[0] + dx * k, Math.max(-80, Math.min(80, drag.rot[1] - dy * k))];
      velocity = [next[0] - rotation[0], next[1] - rotation[1]];
      rotation = next;
      canvas.style.cursor = 'grabbing';
      start();
    };
    const onUp = (e: PointerEvent) => {
      if (!drag) return;
      const wasClick = !drag.moved;
      drag = null;
      canvas.style.cursor = 'grab';
      if (!wasClick) return;
      const [x, y] = local(e);
      // Nearest visible pin within reach of the click
      let hit: Place | null = null;
      let best = 26;
      for (const p of PLACES) {
        if (!isFront(p.coords)) continue;
        const pt = projection(p.coords);
        if (!pt) continue;
        const d = Math.hypot(pt[0] - x, pt[1] - 10 - y);
        if (d < best) {
          best = d;
          hit = p;
        }
      }
      if (hit) {
        selectedId = hit.id;
        setSelected(hit);
        flyTo(hit.view ?? hit.coords);
      } else {
        const point = projection.invert?.([x, y]);
        if (point) flyTo(point as [number, number], 900);
      }
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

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
          import('world-atlas/land-50m.json').then((mod) => {
            const topo = (mod.default ?? mod) as unknown as Topology;
            land = feature(topo, topo.objects.land) as GeoPermissibleObjects;
            flyTo(byId.stapylton.view ?? byId.stapylton.coords, reduceMotion ? 0 : 1800);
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
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const choose = (p: Place) => {
    setSelected(p);
    flyToRef.current(p);
  };

  return (
    <div className={`grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,12rem)_1fr] ${className}`}>
      <div className="order-2 md:order-1">
        <p className="text-xs tracking-widest text-brand-accent-light">EXPLORE THE MAP</p>
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 md:grid-cols-1">
          {PLACES.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => choose(p)}
                aria-pressed={selected.id === p.id}
                className={`cursor-pointer py-1 text-left text-sm transition-colors hover:text-brand-accent-light ${
                  selected.id === p.id ? 'text-brand-accent-light' : p.kind === 'project' ? 'text-white' : 'text-white/70'
                }`}
              >
                {p.kind === 'project' ? 'Fortis Cerebrum One' : p.name}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-4 border-l-2 border-brand-accent pl-3" aria-live="polite">
          <p className="text-sm text-white">{selected.kind === 'project' ? 'Stapylton, Queensland' : selected.name}</p>
          <p className="mt-1 text-xs leading-relaxed text-white/65">{selected.detail}</p>
        </div>
      </div>
      <div ref={wrapRef} className="order-1 mx-auto w-full max-w-[600px] md:order-2">
        <canvas
          ref={canvasRef}
          className="aspect-square h-auto w-full touch-none select-none"
          role="img"
          aria-label="Interactive globe centred on Australia, showing the proposed Fortis Cerebrum One site at Stapylton and illustrative connections to Australian capital cities and international links. Use the location list to turn the globe."
        />
        <p className="mt-2 text-center text-xs text-white/50">
          Drag to spin, or click a location. Connections are illustrative only.
        </p>
      </div>
    </div>
  );
}

'use client';

// Animated fly-through of a data hall: the camera glides down an aisle between two rows of server racks,
// status lights blink, and data packets streak past. Moving the pointer over it shifts where the camera looks.
// Drawn on a <canvas> so the animation stays smooth. It plays automatically, pauses while off-screen,
// and visitors can pause it with the button.

import { useEffect, useRef, useState } from 'react';

type Pt = [number, number];

// Scene is designed in a fixed 1200x420 space and scaled to cover the container (like object-fit: cover)
const W = 1200;
const H = 420;
const BASE_VP: Pt = [600, 196];
const RACKS = 10;
const LED_ROWS = 11;
const LED_COLS = 3;
const SPEED = 0.45; // racks passed per second
const LOOK_X = 70; // how far the vanishing point follows the pointer
const LOOK_Y = 28;

const NEAR_LEFT_TOP: Pt = [70, 30];
const NEAR_LEFT_BOTTOM: Pt = [70, 410];
const NEAR_RIGHT_TOP: Pt = [1130, 30];
const NEAR_RIGHT_BOTTOM: Pt = [1130, 410];
const FLOOR_STARTS: Pt[] = [-300, 0, 250, 450, 600, 750, 950, 1200, 1500].map((x) => [x, H]);
const CEILING_STARTS: Pt[] = [
  [380, 0],
  [820, 0],
];

// Data packets travelling along floor and ceiling lines towards the viewer
const PACKETS = [
  { line: 2, offset: 0.0, speed: 0.55 },
  { line: 6, offset: 0.35, speed: 0.48 },
  { line: 3, offset: 0.62, speed: 0.6 },
  { line: 5, offset: 0.8, speed: 0.52 },
  { line: -1, offset: 0.2, speed: 0.4 }, // ceiling
  { line: -2, offset: 0.7, speed: 0.45 }, // ceiling
];

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// Perspective spacing: equal steps along the aisle get closer together as they recede.
// Negative positions extrapolate past the viewer, so racks slide out of frame as we pass them.
const depth = (i: number) => 1 - 1 / (1 + 0.32 * i);
// Stable pseudo-random value per rack/LED so each rack keeps its own light pattern as it moves
const hash = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

function drawScene(ctx: CanvasRenderingContext2D, time: number, travel: number, vp: Pt) {
  const phase = travel % 1;
  const base = Math.floor(travel);

  // Background and end-of-aisle glow
  ctx.fillStyle = '#060a12';
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(vp[0], vp[1], 0, vp[0], vp[1], 430);
  glow.addColorStop(0, 'rgba(92,176,255,0.85)');
  glow.addColorStop(0.25, 'rgba(31,138,224,0.35)');
  glow.addColorStop(1, 'rgba(10,15,26,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Floor reflection
  const floor = ctx.createLinearGradient(0, vp[1], 0, H);
  floor.addColorStop(0, 'rgba(31,138,224,0.25)');
  floor.addColorStop(1, 'rgba(10,15,26,0)');
  ctx.fillStyle = floor;
  ctx.beginPath();
  ctx.moveTo(NEAR_LEFT_BOTTOM[0], NEAR_LEFT_BOTTOM[1]);
  ctx.lineTo(vp[0], vp[1]);
  ctx.lineTo(NEAR_RIGHT_BOTTOM[0], NEAR_RIGHT_BOTTOM[1]);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Floor tiles: converging lines plus cross lines that move towards the viewer
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(31,138,224,0.25)';
  ctx.beginPath();
  for (const s of FLOOR_STARTS) {
    ctx.moveTo(s[0], s[1]);
    ctx.lineTo(vp[0], vp[1]);
  }
  for (let j = 0; j <= RACKS + 1; j++) {
    const f = depth(j - phase);
    if (f < 0) continue;
    const a = lerp(NEAR_LEFT_BOTTOM, vp, f);
    const b = lerp(NEAR_RIGHT_BOTTOM, vp, f);
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
  }
  ctx.stroke();

  // Ceiling cable trays
  ctx.strokeStyle = 'rgba(92,176,255,0.3)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const s of CEILING_STARTS) {
    ctx.moveTo(s[0], s[1]);
    ctx.lineTo(vp[0], vp[1]);
  }
  ctx.stroke();

  // Racks, far to near so the nearer ones overlap
  for (let i = RACKS; i >= 0; i--) {
    const f0 = depth(i - phase);
    const f1 = depth(i + 1 - phase) - 0.012;
    // Fade racks in as they emerge from the glow at the far end
    const alpha = Math.min(1, Math.max(0, (RACKS + 0.2 - (i - phase)) / 1.2));
    const id = base + i;

    for (const side of [0, 1]) {
      const top = side === 0 ? NEAR_LEFT_TOP : NEAR_RIGHT_TOP;
      const bottom = side === 0 ? NEAR_LEFT_BOTTOM : NEAR_RIGHT_BOTTOM;
      const tn = lerp(top, vp, f0);
      const bn = lerp(bottom, vp, f0);
      const tf = lerp(top, vp, f1);
      const bf = lerp(bottom, vp, f1);

      ctx.globalAlpha = alpha;
      const face = ctx.createLinearGradient(tn[0], 0, tf[0], 0);
      face.addColorStop(0, '#13213a');
      face.addColorStop(1, '#0b1424');
      ctx.fillStyle = face;
      ctx.strokeStyle = 'rgba(31,138,224,0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tn[0], tn[1]);
      ctx.lineTo(tf[0], tf[1]);
      ctx.lineTo(bf[0], bf[1]);
      ctx.lineTo(bn[0], bn[1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Status lights
      const r = Math.min(5, Math.max(0.8, 3.2 * (1 - f0 * 1.05)));
      for (let row = 0; row < LED_ROWS; row++) {
        const v = 0.1 + (row / (LED_ROWS - 1)) * 0.75;
        for (let col = 0; col < LED_COLS; col++) {
          const seed = hash(id * 131 + side * 977 + row * 31 + col * 7);
          const u = 0.22 + col * 0.26;
          const [x, y] = lerp(lerp(tn, tf, u), lerp(bn, bf, u), v);
          const bright = seed > 0.33;
          const blinks = seed > 0.72;
          const on = !blinks || (time * (0.6 + seed) + seed * 10) % 1 > 0.45;
          ctx.globalAlpha = alpha * (on ? (bright ? 0.95 : 0.55) : 0.12);
          ctx.fillStyle = bright ? '#5cb0ff' : '#1f8ae0';
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
  ctx.globalAlpha = 1;

  // Data packets: short bright streaks rushing past along the floor and ceiling
  ctx.save();
  ctx.lineCap = 'round';
  ctx.shadowColor = '#5cb0ff';
  ctx.shadowBlur = 12;
  for (const p of PACKETS) {
    const start = p.line >= 0 ? FLOOR_STARTS[p.line] : CEILING_STARTS[-p.line - 1];
    const progress = (time * p.speed + p.offset) % 1; // 0 at the far end, 1 at the viewer
    const f = 0.97 * (1 - progress) ** 2.2;
    const a = lerp(start, vp, f);
    const b = lerp(start, vp, Math.min(0.99, f + 0.05 + 0.1 * f));
    ctx.globalAlpha = Math.min(1, progress * 4) * 0.9;
    ctx.strokeStyle = '#9fd0ff';
    ctx.lineWidth = 1 + 3 * progress;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
  ctx.restore();
}

export default function ServerHall({ className = '' }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(true);
  const playingRef = useRef(true);
  const look = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!wrap || !canvas || !ctx) return;

    let frame = 0;
    let visible = true;
    let last = performance.now();
    let time = 0;
    let travel = 0;
    let transform = { scale: 1, ox: 0, oy: 0, dpr: 1, width: 0, height: 0 };

    const resize = () => {
      const { width, height } = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      // Cover the frame, but on tall narrow screens (phones) don't zoom in so far that the racks
      // fall off the sides: cap the zoom and let the dark background fill above and below.
      const scale = Math.min(Math.max(width / W, height / H), (width / W) * 2.4);
      transform = { scale, ox: (width - W * scale) / 2, oy: (height - H * scale) / 2, dpr, width, height };
    };

    const render = () => {
      const l = look.current;
      l.x += (l.tx - l.x) * 0.06;
      l.y += (l.ty - l.y) * 0.06;
      const { scale, ox, oy, dpr, width, height } = transform;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#060a12';
      ctx.fillRect(0, 0, width, height);
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
      drawScene(ctx, time, travel, [BASE_VP[0] + l.x * LOOK_X, BASE_VP[1] + l.y * LOOK_Y]);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (playingRef.current) {
        time += dt;
        travel += dt * SPEED;
      }
      render();
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      render();
    });
    resizeObserver.observe(wrap);

    // Only animate while the illustration is on screen
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    visibilityObserver.observe(wrap);

    resize();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    look.current.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    look.current.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
  };
  const onPointerLeave = () => {
    look.current.tx = 0;
    look.current.ty = 0;
  };

  const toggle = () => {
    playingRef.current = !playingRef.current;
    setPlaying(playingRef.current);
  };

  return (
    <div ref={wrapRef} className={`relative bg-[#060a12] ${className}`} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label="Animated walk-through of a data hall: rows of server racks with blinking status lights and data streaming past"
      />
      <button
        type="button"
        onClick={toggle}
        aria-pressed={!playing}
        aria-label={playing ? 'Pause animation' : 'Play animation'}
        className="absolute top-3 right-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-brand-accent/60 bg-black/50 text-brand-accent-light backdrop-blur-sm transition-colors hover:bg-brand-accent hover:text-white"
      >
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="5" y="4" width="5" height="16" rx="1" />
            <rect x="14" y="4" width="5" height="16" rx="1" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 4l13 8-13 8V4z" />
          </svg>
        )}
      </button>
    </div>
  );
}

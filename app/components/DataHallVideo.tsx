'use client';

// Background video of a data hall for "The cloud has a physical home".
// Plays muted on a loop; visitors can pause it, and it starts paused (showing the poster)
// for anyone who has asked their system to reduce motion. It also pauses while off-screen.

import { useEffect, useRef, useState } from 'react';

// Bump ?v= whenever the file is replaced, so browsers don't keep playing a cached copy
const SRC = '/video-data-hall.mp4?v=2';
const POSTER = '/video-data-hall-poster.webp?v=2';

export default function DataHallVideo({ className = '' }: { className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // Remembers a visitor's choice to pause, so scrolling back into view doesn't restart it
  const userPaused = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) userPaused.current = true;

    // Counts as on screen once a quarter of it is visible, so it doesn't flicker at the edges
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused.current) {
          video.play().catch(() => setPlaying(false));
        } else if (!entry.isIntersecting) {
          video.pause();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      video.play().catch(() => setPlaying(false));
    } else {
      userPaused.current = true;
      video.pause();
    }
  };

  return (
    <div className={`relative bg-[#060a12] ${className}`}>
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        src={SRC}
        poster={POSTER}
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        aria-label="Video of a data hall: rows of server racks with status lights"
      />
      <button
        type="button"
        onClick={toggle}
        aria-pressed={!playing}
        aria-label={playing ? 'Pause video' : 'Play video'}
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

'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

const HERO_IMAGES = [
  { src: '/hero-feel-good-technology.jpg', alt: 'People using technology' },
  { src: '/hero-datacentre.webp', alt: 'Concept render of the Fortis Cerebrum One data centre campus entrance' },
  { src: '/hero-data-hall.webp', alt: 'Data hall with rows of server cabinets' },
  { src: '/hero-campus-exterior.webp', alt: 'Concept render of the Fortis Cerebrum One data centre campus' },
  { src: '/hero-data-hall-branded.webp', alt: 'Concept render of a Fortis Cerebrum One data hall with rows of server racks' },
  { src: '/hero-plant-room.webp', alt: 'Concept render of the Fortis Cerebrum One cooling plant room' },
];

const INTERVAL_MS = 5000;

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % HERO_IMAGES.length), INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      {HERO_IMAGES.map((img, i) => (
        <Image
          key={img.src}
          src={img.src}
          alt={img.alt}
          fill
          priority={i === 0}
          // Load the rest straight away (at low priority) so each slide is ready before it fades in
          loading={i === 0 ? undefined : 'eager'}
          fetchPriority={i === 0 ? undefined : 'low'}
          sizes="100vw"
          className={`object-cover transition-opacity duration-1000 ${i === index ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
      {/* True black, so the overlay stays dark in the light theme too (`bg-black` is white there) */}
      <div className="absolute inset-0 bg-[rgba(0,0,0,0.5)]" />
    </div>
  );
}

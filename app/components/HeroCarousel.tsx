'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

const HERO_IMAGES = [
  { src: '/hero-renewables.jpg', alt: 'Renewable energy generation' },
  { src: '/hero-feel-good-technology.jpg', alt: 'People using technology' },
  { src: '/hero-datacentre.png', alt: 'Cerebrum One data centre render' },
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
          sizes="100vw"
          className={`object-cover transition-opacity duration-1000 ${i === index ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
      <div className="absolute inset-0 bg-black/50" />
    </div>
  );
}

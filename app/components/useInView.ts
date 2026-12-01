'use client';

import { useEffect, useRef, useState } from 'react';

/** True once the element has scrolled into view (it stays true), for one-off entrance animations */
export default function useInView<T extends HTMLElement>(rootMargin = '0px 0px -20% 0px') {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);
  return { ref, inView };
}

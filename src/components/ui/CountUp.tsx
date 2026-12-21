import { useEffect, useRef, useState } from 'react';

/** Compteur déclenché à l’apparition, avec texte final conservé pour les lecteurs d’écran. */
export function CountUp({ value, enabled }: { value: string; enabled: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    const node = ref.current;
    const match = value.match(/^(\d+)(.*)$/);
    if (!node || !match || !enabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }
    let frame = 0;
    const target = Number(match[1]);
    const suffix = match[2];
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / 1050);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(`${Math.round(target * eased)}${suffix}`);
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value, enabled]);
  return <span ref={ref}><span aria-hidden="true">{display}</span><span className="sr-only">{value}</span></span>;
}

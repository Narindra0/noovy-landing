import { useEffect } from 'react';

/** Parallax léger, piloté par une seule frame RAF et des variables CSS. */
export function useParallax(enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'));
    if (!elements.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const viewport = window.innerHeight;
      elements.forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > viewport + 100) return;
        const speed = Number(element.dataset.parallax) || 0.08;
        const offset = Math.max(-90, Math.min(90, (viewport / 2 - rect.top - rect.height / 2) * speed));
        element.style.setProperty('--parallax-y', `${offset.toFixed(2)}px`);
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      elements.forEach((element) => element.style.removeProperty('--parallax-y'));
    };
  }, [enabled]);
}

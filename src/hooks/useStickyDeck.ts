import { useEffect } from 'react';

/**
 * Effet « classeur » : chaque carte projet est épinglée (sticky), la suivante
 * la recouvre en douceur pendant que la précédente recule (scale + assombrissement).
 * Le visuel de chaque carte glisse en parallax à l'intérieur de son cadre.
 */
export function useStickyDeck(enabled: boolean, version: number) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-deck-card="true"]'));
    if (!cards.length) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const viewport = window.innerHeight;
      cards.forEach((card, index) => {
        const rect = card.getBoundingClientRect();
        if (rect.bottom < -260 || rect.top > viewport + 260) return;

        // Parallax du visuel à l'intérieur de la carte
        const img = card.querySelector<HTMLElement>('[data-deck-img="true"]');
        if (img) {
          const center = rect.top + rect.height / 2;
          const offset = Math.max(-52, Math.min(52, (viewport / 2 - center) * 0.1));
          img.style.setProperty('--deck-img-y', `${offset.toFixed(1)}px`);
        }

        // Recul de la carte quand la suivante la recouvre (0 = suivante en bas d'écran, 1 = suivante épinglée)
        if (index < cards.length - 1) {
          const next = cards[index + 1];
          const nextTop = next.getBoundingClientRect().top;
          const nextStickyTop = parseFloat(getComputedStyle(next).top) || 120;
          const progress = Math.max(0, Math.min(1, (viewport - nextTop) / Math.max(1, viewport - nextStickyTop)));
          card.style.setProperty('--deck-scale', (1 - 0.05 * progress).toFixed(4));
          card.style.setProperty('--deck-dim', (1 - 0.32 * progress).toFixed(3));
        } else {
          // Dernière carte : même recul quand la section suivante la recouvre en fin de deck.
          const stickyTop = parseFloat(getComputedStyle(card).top) || 120;
          const progress = Math.max(0, Math.min(1, (stickyTop - rect.top) / 220));
          card.style.setProperty('--deck-scale', (1 - 0.05 * progress).toFixed(4));
          card.style.setProperty('--deck-dim', (1 - 0.32 * progress).toFixed(3));
        }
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
      cards.forEach((card) => {
        card.style.removeProperty('--deck-scale');
        card.style.removeProperty('--deck-dim');
        card.querySelector<HTMLElement>('[data-deck-img="true"]')?.style.removeProperty('--deck-img-y');
      });
    };
  }, [enabled, version]);
}

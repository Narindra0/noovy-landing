import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'noovy-motion';

/** Animations activées par défaut, sauf si l’utilisateur préfère moins de mouvement. */
export function useMotionPreference() {
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === 'undefined') return true;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'off') return false;
      if (saved === 'on') return true;
    } catch { /* Le stockage peut être désactivé en navigation privée. */ }
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    document.documentElement.dataset.motion = enabled ? 'on' : 'off';
    try { localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off'); } catch { /* Sans stockage, le contrôle reste utilisable. */ }
  }, [enabled]);

  const toggle = useCallback(() => setEnabled((value) => !value), []);
  return { enabled, toggle };
}

import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
const STORAGE_KEY = 'noovy-theme';

/** Le thème sombre met en valeur la scène 3D ; le choix du visiteur est mémorisé. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'dark';
    try { return localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark'; }
    catch { return 'dark'; }
  });
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0B0E1B' : '#F7F5F0');
    try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* Préférence conservée en mémoire si le stockage est bloqué. */ }
  }, [theme]);
  const toggleTheme = useCallback(() => setTheme((value) => value === 'dark' ? 'light' : 'dark'), []);
  return { theme, toggleTheme, isDark: theme === 'dark' };
}

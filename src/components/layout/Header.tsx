import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import type { Dictionary } from '@/i18n';
import { cn } from '@/utils/cn';

interface HeaderProps {
  t: Dictionary['nav'];
  isDark: boolean;
  onToggleTheme: () => void;
  hasProjects: boolean;
  hasOffers: boolean;
  hasTeam: boolean;
}

export function Header({ t, isDark, onToggleTheme, hasProjects, hasOffers, hasTeam }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('');
  const links = [
    ...(hasProjects ? [{ href: '#realisations', label: t.projects }] : []),
    { href: '#services', label: t.services },
    { href: '#methode', label: t.method },
    ...(hasOffers ? [{ href: '#offres', label: t.offers }] : []),
    ...(hasTeam ? [{ href: '#equipe', label: t.team }] : []),
  ];

  useEffect(() => {
    const onScroll = () => { setScrolled(window.scrollY > 24); if (window.scrollY < 200) setActive(''); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) setActive(`#${entry.target.id}`);
    }, { rootMargin: '-20% 0px -65% 0px' });
    links.forEach(({ href }) => { const node = document.querySelector(href); if (node) observer.observe(node); });
    return () => { window.removeEventListener('scroll', onScroll); observer.disconnect(); };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false); };
    const onResize = () => { if (window.innerWidth >= 1024) setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); };
  }, [menuOpen]);

  return (
    <header className={cn('site-header', (scrolled || menuOpen) && 'is-scrolled')}>
      <div className="header-inner">
        <a href="#accueil" className="header-logo" aria-label="Noovy — Retour à l’accueil" onClick={() => setMenuOpen(false)}><Logo /></a>
        <nav aria-label="Navigation principale" className="desktop-nav">
          {links.map((link) => <a key={link.href} href={link.href} className={cn(active === link.href && 'is-active')}>{link.label}</a>)}
        </nav>
        <div className="header-actions">
          <button type="button" className="theme-toggle" onClick={onToggleTheme} aria-label={isDark ? t.toggleThemeToLight : t.toggleThemeToDark} title={isDark ? t.toggleThemeToLight : t.toggleThemeToDark} aria-pressed={isDark}>
            {isDark ? <Sun size={17} strokeWidth={1.7} /> : <Moon size={17} strokeWidth={1.7} />}
          </button>
          <a href="#contact" className="header-cta">{t.cta}<ArrowUpRight size={16} strokeWidth={1.8} /></a>
          <button type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="mobile-navigation" aria-label={menuOpen ? t.closeMenu : t.openMenu} onClick={() => setMenuOpen((value) => !value)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {menuOpen && <nav id="mobile-navigation" aria-label="Navigation mobile" className="mobile-nav nv-fade-up">
        {links.map((link, index) => <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}><span>0{index + 1}</span>{link.label}<ArrowUpRight size={18} /></a>)}
        <a href="#contact" className="mobile-contact" onClick={() => setMenuOpen(false)}>{t.cta}<ArrowUpRight size={18} /></a>
      </nav>}
    </header>
  );
}

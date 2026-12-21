import { useEffect, useState } from 'react';
import type * as React from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Code2, Globe2, RotateCw, Sparkles } from 'lucide-react';
import { OrbitScene } from '@/components/hero/OrbitScene';
import { MagneticLink } from '@/components/ui/MagneticLink';
import type { Dictionary } from '@/i18n';

interface HeroProps {
  t: Dictionary['hero'];
  motionEnabled: boolean;
  hasProjects: boolean;
}

/**
 * Hero plein écran : titre monumental « Du design au code. » qui s'affiche
 * ligne par ligne, scène 3D agrandie à droite et deux appels à l'action directs.
 */
export function Hero({ t, motionEnabled, hasProjects }: HeroProps) {
  const [wordIndex, setWordIndex] = useState(0);
  const [spin, setSpin] = useState(0);
  const words = t.rotatingWords;

  useEffect(() => {
    if (!motionEnabled || words.length <= 1) return;
    const timer = window.setInterval(() => setWordIndex((index) => (index + 1) % words.length), 3400);
    return () => window.clearInterval(timer);
  }, [motionEnabled, words.length]);

  const activeWord = words[wordIndex] ?? words[0];

  return (
    <section id="accueil" aria-labelledby="hero-title" className="hero-section">
      <div className="hero-backdrop" aria-hidden="true" />
      <div className="page-container hero-main">
        <div className="hero-copy">
          <p className="hero-eyebrow hero-reveal" style={{ '--d': '0ms' } as React.CSSProperties}>
            <span className="status-dot" />
            {t.eyebrow}
          </p>

          <h1 id="hero-title" className="hero-title">
            <span className="hero-line" style={{ '--d': '120ms' } as React.CSSProperties}>
              <span>{t.titleLine1}</span>
            </span>
            <span className="hero-line" style={{ '--d': '260ms' } as React.CSSProperties}>
              <span>
                au <span className="hero-title-accent">code</span>
                <span className="hero-title-dot">.</span>
              </span>
            </span>
          </h1>

          <p className="hero-promise hero-reveal" style={{ '--d': '480ms' } as React.CSSProperties}>
            {t.leadPrefix}{' '}
            <span className="sr-only">{words[0]}</span>
            <span className="hero-word-window" aria-hidden="true">
              <span key={activeWord} className="hero-word">{activeWord}</span>
            </span>
          </p>

          <p className="hero-description hero-reveal" style={{ '--d': '600ms' } as React.CSSProperties}>{t.subtitle}</p>

          <div className="hero-actions hero-reveal" style={{ '--d': '720ms' } as React.CSSProperties}>
            <MagneticLink href="#contact" className="button-primary">
              {t.primaryCta}
              <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true" />
            </MagneticLink>
            {hasProjects && (
              <a href="#realisations" className="button-secondary">
                {t.secondaryCta}
                <ArrowRight size={17} strokeWidth={1.7} aria-hidden="true" />
              </a>
            )}
          </div>

          <div className="hero-proof hero-reveal" style={{ '--d': '840ms' } as React.CSSProperties}>
            <p>
              <strong>Des humains. Une seule équipe.</strong>
              <span>{t.highlights[0]} · {t.highlights[2]}</span>
            </p>
          </div>
        </div>

        <div className="hero-art" data-parallax="0.05">
          <div className="orbit-glow" aria-hidden="true" />
          <OrbitScene enabled={motionEnabled} spin={spin} />
          <div className="orbit-label orbit-label-design" aria-hidden="true"><Sparkles size={16} strokeWidth={1.6} /><span>DESIGN SUR MESURE</span></div>
          <div className="orbit-label orbit-label-code" aria-hidden="true"><Code2 size={18} strokeWidth={1.6} /><span>CODE PROPRE</span><i /></div>
          <div className="orbit-coordinate" aria-hidden="true"><span>18°54′ S</span><span>47°31′ E</span></div>
          <button type="button" className="orbit-spin" onClick={() => setSpin((value) => value + 1)} aria-label="Faire tourner les anneaux 3D" disabled={!motionEnabled}>
            <RotateCw size={13} strokeWidth={1.6} /><span>Faites tourner les idées</span>
          </button>
          <div className="orbit-ground" aria-hidden="true" />
        </div>
      </div>

      <div className="page-container hero-bottom">
        <span className="hero-tech"><span>Figma</span><i>→</i><span>TypeScript</span><i>→</i><span>Netlify</span></span>
        <a href={hasProjects ? '#realisations' : '#services'} className="scroll-cue"><ArrowDown size={14} strokeWidth={1.6} />Scroll pour explorer</a>
        <span className="hero-location"><Globe2 size={14} strokeWidth={1.5} />Antananarivo, Madagascar · UTC+3</span>
      </div>
    </section>
  );
}

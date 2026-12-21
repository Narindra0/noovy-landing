import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Code2,
  FileCheck2,
  FileText,
  Globe,
  Layers,
  Send,
  Sparkles,
} from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import type { MethodStep } from '@/data/types';
import type { Dictionary } from '@/i18n';
import { cn } from '@/utils/cn';

interface MethodProps {
  t: Dictionary['method'];
  steps: MethodStep[];
  motionEnabled: boolean;
}



/** Panneau 1 : fil de discussion projet épuré */
function ChatPanelVisual() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col justify-between rounded-2xl border border-line bg-canvas p-4"
    >
      <div className="flex items-center justify-between border-b border-line pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-turquoise" />
          <span className="font-display text-xs font-semibold text-ink">
            Refonte site · Cadrage
          </span>
        </div>
        <span className="font-mono text-[10px] text-muted">3 participants</span>
      </div>

      <div className="my-3 space-y-2.5 text-[11.5px] leading-snug">
        <div className="max-w-[84%] rounded-2xl rounded-tl-md border border-line bg-surface px-3.5 py-2.5 text-ink">
          <p className="mb-0.5 font-mono text-[10px] text-muted">Claire · 09:41</p>
          Bonjour ! Est-ce qu’on peut partir sur 5 pages avec un formulaire de devis ?
        </div>
        <div className="ml-auto max-w-[84%] rounded-2xl rounded-tr-md bg-indigo px-3.5 py-2.5 text-white">
          <p className="mb-0.5 font-mono text-[10px] text-white/90">Riana · 09:43</p>
          Oui, tout à fait. On note aussi le suivi WhatsApp et le SEO local.
        </div>
        <div className="ml-auto max-w-[84%] rounded-2xl rounded-tr-md bg-encre px-3.5 py-2.5 text-creme dark:bg-surface-subtle">
          <p className="mb-0.5 font-mono text-[10px] text-[#A9B1C3]">Mialy · 09:45</p>
          Parfait, vous recevez l’arborescence et le devis détaillé demain matin.
        </div>
      </div>

      <div className="flex items-center justify-between rounded-full border border-line bg-surface px-3.5 py-2 text-[11px] text-muted">
        <span>Écrire un message à l’équipe…</span>
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-corail text-encre">
          <Send className="h-3 w-3" strokeWidth={2} />
        </span>
      </div>
    </div>
  );
}

/** Panneau 2 : aperçu interactif Maquette ↔ Code (signature « Du design au code. ») */
function DesignCodePanelVisual() {
  const [tab, setTab] = useState<'design' | 'code'>('design');

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex items-center justify-between gap-2 border-b border-line bg-surface px-3.5 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-corail" />
          <span className="h-2 w-2 rounded-full bg-turquoise" />
          <span className="h-2 w-2 rounded-full bg-indigo" />
        </div>

        <div
          role="group"
          aria-label="Basculer entre l’aperçu maquette et l’aperçu code"
          className="inline-flex rounded-full border border-line bg-surface-subtle p-0.5"
        >
          <button
            type="button"
            aria-pressed={tab === 'design'}
            onClick={() => setTab('design')}
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-medium transition-colors',
              tab === 'design' ? 'bg-surface text-ink shadow-2xs' : 'text-muted hover:text-ink',
            )}
          >
            <Layers className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
            Design
          </button>
          <button
            type="button"
            aria-pressed={tab === 'code'}
            onClick={() => setTab('code')}
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-medium transition-colors',
              tab === 'code' ? 'bg-surface text-ink shadow-2xs' : 'text-muted hover:text-ink',
            )}
          >
            <Code2 className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
            Code
          </button>
        </div>
      </div>

      {tab === 'design' ? (
        <div
          aria-hidden="true"
          className="hero-dot-grid nv-fade-up flex flex-1 flex-col justify-between bg-canvas/80 p-4"
        >
          <div className="flex items-center justify-between font-mono text-[10px] text-accent-indigo">
            <span>Frame / Accueil</span>
            <span className="text-muted">1280 × 720</span>
          </div>

          <div className="relative rounded-xl border border-indigo/45 bg-surface p-3.5 shadow-ui">
            <span className="absolute -top-1 -left-1 h-2 w-2 rounded-[2px] border border-indigo bg-surface" />
            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-[2px] border border-indigo bg-surface" />
            <span className="absolute -bottom-1 -left-1 h-2 w-2 rounded-[2px] border border-indigo bg-surface" />
            <span className="absolute -right-1 -bottom-1 h-2 w-2 rounded-[2px] border border-indigo bg-surface" />

            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <span className="inline-flex gap-1">
                <span className="h-2.5 w-2.5 rounded-full border-2 border-indigo" />
                <span className="h-2.5 w-2.5 rounded-full border-2 border-turquoise" />
              </span>
              <span className="h-4 w-12 rounded-full bg-corail" />
            </div>

            <div className="mt-3 grid grid-cols-12 items-center gap-3">
              <div className="col-span-7 space-y-2">
                <span className="block h-2.5 w-11/12 rounded-full bg-ink" />
                <span className="block h-2.5 w-2/3 rounded-full bg-ink" />
                <span className="block h-1.5 w-full rounded-full bg-ink/20" />
                <span className="mt-2 block h-5 w-16 rounded-full bg-indigo" />
              </div>
              <div className="col-span-5 flex h-16 items-end gap-1 rounded-lg bg-surface-subtle p-2">
                <span className="h-[45%] w-full rounded-t bg-indigo/35" />
                <span className="h-[75%] w-full rounded-t bg-indigo" />
                <span className="h-[60%] w-full rounded-t bg-turquoise/75" />
                <span className="h-[92%] w-full rounded-t bg-turquoise" />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between font-mono text-[10px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo" />
              <span className="h-2.5 w-2.5 rounded-full bg-turquoise" />
              <span className="h-2.5 w-2.5 rounded-full bg-corail" />
              <span className="h-2.5 w-2.5 rounded-full bg-encre" />
            </span>
            <span>Sora · Inter · AA</span>
          </div>
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="nv-fade-up flex flex-1 flex-col justify-between bg-encre p-4 font-mono text-[11px] leading-relaxed text-creme/90"
        >
          <pre className="overflow-x-auto">
            <code>
              <span className="text-[#8F88FF]">export const</span>{' '}
              <span className="text-white">page</span> = {'{\n'}
              {'  '}titre: <span className="text-[#2DD4BF]">&apos;Du design au code.&apos;</span>,{'\n'}
              {'  '}stack: <span className="text-[#2DD4BF]">&apos;TypeScript + Tailwind&apos;</span>,{'\n'}
              {'  '}responsive: <span className="text-[#8F88FF]">true</span>,{'\n'}
              {'  '}contraste: <span className="text-[#FF6B5E]">&apos;WCAG AA&apos;</span>,{'\n'}
              {'  '}hebergement: <span className="text-[#2DD4BF]">&apos;Netlify&apos;</span>,{'\n'}
              {'}'};
            </code>
          </pre>
          <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[10px] text-[#2DD4BF]">
            <span>Build vérifié · 0 erreur</span>
            <span>Figma → Prod</span>
          </div>
        </div>
      )}
    </div>
  );
}

/** Panneau 3 : pile de documents projet datés et rangés */
function DocumentsPanelVisual() {
  const docs = [
    {
      title: 'Devis n°2026-011',
      status: 'Accepté',
      date: '2 avr.',
      icon: FileCheck2,
      tone: 'bg-turquoise/15 text-accent-turquoise',
    },
    {
      title: 'Maquettes Figma · v2',
      status: 'Validées',
      date: '14 avr.',
      icon: Sparkles,
      tone: 'bg-indigo/12 text-accent-indigo',
    },
    {
      title: 'Facture n°2026-014',
      status: 'Payée',
      date: '16 avr.',
      icon: FileText,
      tone: 'bg-turquoise/15 text-accent-turquoise',
    },
    {
      title: 'Préproduction Netlify',
      status: 'En ligne',
      date: '28 avr.',
      icon: Globe,
      tone: 'bg-corail/16 text-[#B83227] dark:text-[#FF8C82]',
    },
  ];

  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col justify-between rounded-2xl border border-line bg-canvas p-4"
    >
      <div className="flex items-center justify-between pb-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
          Dossier projet
        </span>
        <span className="font-mono text-[10px] text-muted">4 fichiers</span>
      </div>

      <ul className="space-y-2">
        {docs.map((doc) => {
          const Icon = doc.icon;
          return (
            <li
              key={doc.title}
              className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5 shadow-2xs"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-ink">
                  <Icon className="h-4 w-4" strokeWidth={1.6} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink">{doc.title}</p>
                  <p className="font-mono text-[10px] text-muted">{doc.date}</p>
                </div>
              </div>
              <span
                className={cn(
                  'shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium',
                  doc.tone,
                )}
              >
                {doc.status}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Panneau 4 : suivi d'avancement en temps réel */
function TimelinePanelVisual() {
  const milestones = [
    { label: 'Cadrage & arborescence', meta: 'Clôturée · 3 avr.', state: 'done' as const },
    { label: 'Maquettes & design UI', meta: 'Validée · 14 avr.', state: 'done' as const },
    { label: 'Développement & SEO', meta: 'En cours · 80 %', state: 'current' as const },
    { label: 'Mise en ligne & guide', meta: 'Prévue · 15 mai', state: 'next' as const },
  ];

  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-encre p-4 text-creme"
    >
      {/* Mini carte d'accès projet */}
      <div className="flex items-center justify-between rounded-xl border border-white/12 bg-white/[0.05] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-0.5">
            <span className="h-3 w-3 rounded-full border-2 border-[#6366F1]" />
            <span className="h-3 w-3 rounded-full border-2 border-turquoise" />
          </span>
          <span className="font-mono text-[10px] text-creme/85">Suivi · Votre projet</span>
        </div>
        <span className="font-mono text-[10px] font-medium text-[#2DD4BF]">En temps réel</span>
      </div>

      {/* Jalons */}
      <ol className="my-2 space-y-2.5">
        {milestones.map((item) => (
          <li key={item.label} className="flex items-start gap-3">
            <span
              className={cn(
                'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                item.state === 'done' && 'border-turquoise bg-turquoise text-encre',
                item.state === 'current' && 'border-[#8F88FF] bg-[#8F88FF]/20',
                item.state === 'next' && 'border-white/25 bg-transparent',
              )}
            >
              {item.state === 'done' && <Check className="h-3 w-3" strokeWidth={2.5} />}
              {item.state === 'current' && (
                <span className="h-2 w-2 rounded-full bg-[#8F88FF]" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p
                  className={cn(
                    'truncate text-xs font-medium',
                    item.state === 'next' ? 'text-[#A9B1C3]' : 'text-creme',
                  )}
                >
                  {item.label}
                </p>
                <span className="shrink-0 font-mono text-[10px] text-[#A9B1C3]">
                  {item.meta}
                </span>
              </div>
              {item.state === 'current' && (
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-4/5 rounded-full bg-[#8F88FF]" />
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>

      <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[10px] text-[#A9B1C3]">
        <span>Propriété 100 % client</span>
        <span className="text-creme">Support inclus</span>
      </div>
    </div>
  );
}

/**
 * Méthode en 4 étapes présentée sous forme de 4 panneaux horizontaux interactifs
 * (inspirés des galeries produit modernes : maquette d'interface en haut,
 * phrase d'accroche avec premier mot fort en bas).
 */
export function Method({ t, steps, motionEnabled }: MethodProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const railRef = useRef<HTMLDivElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);

  const scrollToPanel = useCallback((index: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const panels = rail.querySelectorAll<HTMLElement>('[data-panel="true"]');
    const clamped = Math.max(0, Math.min(index, panels.length - 1));
    const target = panels[clamped];
    if (!target) return;
    const computedPadLeft = parseFloat(window.getComputedStyle(rail).paddingLeft) || 0;

    // Mode épinglé (scroll vertical → carrousel) : on fait défiler la page vers la position du panneau.
    const pin = pinRef.current;
    const sticky = stickyRef.current;
    if (pin && sticky && rail.classList.contains('is-pinned')) {
      const distance = pin.offsetHeight - sticky.offsetHeight;
      if (distance > 0) {
        const progress = panels.length > 1 ? clamped / (panels.length - 1) : 0;
        const stickyTop = parseFloat(window.getComputedStyle(sticky).top) || 0;
        const pinTop = pin.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: pinTop - stickyTop + progress * distance, behavior: 'smooth' });
        setActiveIndex(clamped);
        return;
      }
    }

    rail.scrollTo({
      left: Math.max(0, target.offsetLeft - computedPadLeft),
      behavior: 'smooth',
    });
    setActiveIndex(clamped);
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    const handleScroll = () => {
      // En mode épinglé, l'index actif est calculé depuis la progression du scroll vertical.
      if (rail.classList.contains('is-pinned')) return;
      const panels = rail.querySelectorAll<HTMLElement>('[data-panel="true"]');
      if (panels.length === 0) return;
      const computedPadLeft = parseFloat(window.getComputedStyle(rail).paddingLeft) || 0;
      const currentLeft = rail.scrollLeft + computedPadLeft;
      let closestIdx = 0;
      let minDist = Number.POSITIVE_INFINITY;
      panels.forEach((panel, idx) => {
        const dist = Math.abs(panel.offsetLeft - currentLeft);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      setActiveIndex(closestIdx);
    };

    rail.addEventListener('scroll', handleScroll, { passive: true });
    return () => rail.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll vertical → défilement horizontal du carrousel (section épinglée sur grand écran).
  useEffect(() => {
    const pin = pinRef.current;
    const sticky = stickyRef.current;
    const rail = railRef.current;
    if (!pin || !sticky || !rail) return;
    const desktop = window.matchMedia('(min-width: 901px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let resizeFrame = 0;

    const isActive = () => motionEnabled && desktop.matches && !reduced.matches;

    const update = () => {
      frame = 0;
      if (!rail.classList.contains('is-pinned')) return;
      const stickyTop = parseFloat(window.getComputedStyle(sticky).top) || 0;
      const distance = pin.offsetHeight - sticky.offsetHeight;
      const maxScroll = rail.scrollWidth - rail.clientWidth;
      if (distance <= 0 || maxScroll <= 0) return;
      const progress = Math.max(0, Math.min(1, (stickyTop - pin.getBoundingClientRect().top) / distance));
      rail.scrollLeft = progress * maxScroll;
      const count = rail.querySelectorAll<HTMLElement>('[data-panel="true"]').length;
      if (count > 1) setActiveIndex(Math.round(progress * (count - 1)));
    };

    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };

    const setup = () => {
      resizeFrame = 0;
      if (!isActive()) {
        pin.style.height = '';
        rail.classList.remove('is-pinned');
        return;
      }
      const wasPinned = rail.classList.contains('is-pinned');
      if (!wasPinned) {
        // Mesure la course horizontale avant d'épingler.
        rail.classList.add('is-pinned');
      }
      const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
      pin.style.height = `${sticky.offsetHeight + Math.round(maxScroll * 1.05)}px`;
      if (!wasPinned) {
        const panels = rail.querySelectorAll<HTMLElement>('[data-panel="true"]');
        const computedPadLeft = parseFloat(window.getComputedStyle(rail).paddingLeft) || 0;
        let closestIdx = 0;
        let minDist = Number.POSITIVE_INFINITY;
        panels.forEach((panel, idx) => {
          const dist = Math.abs(panel.offsetLeft - computedPadLeft - rail.scrollLeft);
          if (dist < minDist) { minDist = dist; closestIdx = idx; }
        });
        if (closestIdx === 0) rail.scrollLeft = 0;
      }
      schedule();
    };

    const scheduleSetup = () => { if (!resizeFrame) resizeFrame = requestAnimationFrame(setup); };

    scheduleSetup();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', scheduleSetup);
    desktop.addEventListener('change', scheduleSetup);
    reduced.addEventListener('change', scheduleSetup);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleSetup) : null;
    observer?.observe(rail);

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(resizeFrame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', scheduleSetup);
      desktop.removeEventListener('change', scheduleSetup);
      reduced.removeEventListener('change', scheduleSetup);
      observer?.disconnect();
      pin.style.height = '';
      rail.classList.remove('is-pinned');
    };
  }, [motionEnabled]);

  return (
    <section
      id="methode"
      aria-labelledby="method-title"
      className="border-y border-line bg-canvas-alt/65 py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <SectionHeader
            titleId="method-title"
            eyebrow={t.eyebrow}
            title={t.title}
            subtitle={t.subtitle}
            action={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollToPanel(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  aria-label={t.prev}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-surface text-ink transition-colors hover:border-ink hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToPanel(activeIndex + 1)}
                  disabled={activeIndex >= steps.length - 1}
                  aria-label={t.next}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-surface text-ink transition-colors hover:border-ink hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowRight className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </button>
              </div>
            }
          />

          {/* Sélecteur rapide des 4 étapes */}
          <div
            role="group"
            aria-label="Accéder à une étape de la méthode"
            className="mt-8 flex flex-wrap items-center gap-2"
          >
            {steps.map((step, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => scrollToPanel(idx)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors sm:text-sm',
                    active
                      ? 'border-encre bg-encre text-creme dark:border-creme dark:bg-creme dark:text-encre'
                      : 'border-line bg-surface text-muted hover:border-line-strong hover:text-ink',
                  )}
                >
                  <span className="font-mono text-[11px]">{step.number}</span>
                  <span>{step.title}</span>
                </button>
              );
            })}
          </div>
        </Reveal>
      </div>

      {/* Rail horizontal des 4 panneaux interactifs, piloté par le scroll vertical quand il est épinglé */}
      <div ref={pinRef} className="method-pin">
        <div ref={stickyRef} className="method-sticky">
      <div
        ref={railRef}
        tabIndex={0}
        role="region"
        aria-label={t.panelsRegionLabel}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            scrollToPanel(activeIndex + 1);
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            scrollToPanel(activeIndex - 1);
          }
        }}
        className="nv-reel-padding no-scrollbar method-rail relative mt-14 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 sm:mt-16 sm:gap-7"
      >
        {steps.map((step, idx) => (
            <article
              key={step.id}
              data-panel="true"
              data-parallax={idx % 2 === 0 ? '0.035' : '-0.035'}
              className="flex w-[86vw] shrink-0 snap-start flex-col justify-between rounded-[30px] border border-line bg-surface p-5 shadow-ui sm:w-[440px] sm:p-6 lg:w-[470px]"
            >
              {/* Visuel UI artisanal */}
              <div className="h-[300px] sm:h-[316px]">
                {idx === 0 && <ChatPanelVisual />}
                {idx === 1 && <DesignCodePanelVisual />}
                {idx === 2 && <DocumentsPanelVisual />}
                {idx === 3 && <TimelinePanelVisual />}
              </div>

              {/* Texte d'accroche façon galerie moderne */}
              <div className="mt-6 flex flex-1 flex-col px-1">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-mono text-xs font-medium tracking-[0.06em] uppercase text-accent-indigo">
                    {step.number} · {step.title}
                  </h3>
                  <span className="font-mono text-xs text-muted">{step.duration}</span>
                </div>

                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted sm:text-base">
                  <strong className="font-display font-semibold text-ink">
                    {step.leadWord}
                  </strong>{' '}
                  {step.description}
                </p>

                <p className="mt-auto pt-5 text-xs text-muted">
                  <span className="font-mono uppercase tracking-wide text-ink/70">
                    {t.deliverableLabel} :
                  </span>{' '}
                  <span className="font-medium text-ink">{step.deliverable}</span>
                </p>
              </div>
            </article>
        ))}
      </div>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ArrowUpRight, Layers, LayoutGrid, MapPin } from 'lucide-react';
import { OptimizedImage } from '@/components/ui/OptimizedImage';
import { TiltCard } from '@/components/ui/TiltCard';
import { useStickyDeck } from '@/hooks/useStickyDeck';
import type { ProjectItem } from '@/data/types';
import type { Dictionary } from '@/i18n';
import { cn } from '@/utils/cn';

interface ProjectsProps { t: Dictionary['projects']; items: ProjectItem[]; motionEnabled: boolean; onOpenProject: (project: ProjectItem) => void }

/** Carte compacte pour la vue grille (filtres). */
function GridCard({ project, onOpen }: { project: ProjectItem; onOpen: () => void }) {
  const imageRef = useRef<HTMLDivElement>(null);
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    imageRef.current?.style.setProperty('--cursor-x', `${event.clientX - rect.left}px`);
    imageRef.current?.style.setProperty('--cursor-y', `${event.clientY - rect.top}px`);
  };
  return (
    <TiltCard intensity={3}>
      <button type="button" className="project-card nv-fade-up" onClick={onOpen} aria-label={`Découvrir le projet ${project.title}`}>
        <div ref={imageRef} className="project-image" onPointerMove={move}>
          <OptimizedImage src={project.image} alt={project.imageAlt} width={1280} height={800} sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
          {project.category && <span className="project-category">{project.category}</span>}
          {project.year && <span className="project-year">{project.year}</span>}
          <span className="project-cursor" aria-hidden="true"><ArrowUpRight size={22} strokeWidth={1.6} /><span>Explorer</span></span>
        </div>
        <div className="project-meta"><div><h3>{project.title}</h3>{project.role && <p>{project.role}</p>}</div><span className="project-arrow" aria-hidden="true"><ArrowUpRight size={19} strokeWidth={1.6} /></span></div>
        {project.result && <p className="project-result"><i />{project.result}</p>}
      </button>
    </TiltCard>
  );
}

export function Projects({ t, items, motionEnabled, onOpenProject }: ProjectsProps) {
  const [grid, setGrid] = useState(false);
  const [category, setCategory] = useState(t.allFilter);
  const [version, setVersion] = useState(0);
  const deckActive = motionEnabled && !grid;
  useStickyDeck(deckActive, version);
  useEffect(() => { setVersion((value) => value + 1); }, [grid, category]);

  const categories = useMemo(
    () => [t.allFilter, ...new Set(items.map((item) => item.category).filter(Boolean))],
    [items, t.allFilter],
  );
  const filtered = useMemo(() => category === t.allFilter ? items : items.filter((item) => item.category === category), [items, category, t.allFilter]);

  return (
    <section id="realisations" aria-labelledby="projects-title" className="projects-section">
      <div className="page-container">
        <div className="projects-heading">
          <div>
            <p className="section-eyebrow"><span />{t.eyebrow}<i>2024 — 2026</i></p>
            <h2 id="projects-title">{t.title}</h2>
            <p className="projects-subtitle">{t.subtitle}</p>
          </div>
          <div className="projects-tools">
            <span className="projects-count">{items.length} projet{items.length > 1 ? 's' : ''} · faites défiler ↓</span>
            <button type="button" className="text-link" onClick={() => setGrid((value) => !value)} aria-pressed={grid}>
              {grid ? <Layers size={15} strokeWidth={1.7} /> : <LayoutGrid size={15} strokeWidth={1.7} />}
              {grid ? t.showReel : `${t.showAllGrid} (${items.length})`}
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>

        {grid && <div className="filter-tabs deck-filters" role="group" aria-label="Filtrer les réalisations">
          {categories.map((item) => <button type="button" key={item} aria-pressed={category === item} className={cn(category === item && 'is-active')} onClick={() => setCategory(item)}>{item}</button>)}
        </div>}
      </div>

      {grid ? <div className="page-container project-grid">{filtered.map((project) => <article key={project.id}><GridCard project={project} onOpen={() => onOpenProject(project)} /></article>)}</div> : (
        /* Deck « classeur » : chaque projet s'affiche en grand, épinglé, puis est recouvert par le suivant. */
        <div className="deck page-container">
          {items.map((project, index) => (
            <article
              key={project.id}
              data-deck-card="true"
              className="deck-card"
              style={{ '--deck-i': index } as CSSProperties}
              aria-label={`Projet ${index + 1} sur ${items.length} : ${project.title}`}
            >
              <div className="deck-img" data-deck-img="true"><OptimizedImage src={project.image} alt={project.imageAlt} width={1280} height={800} loading={index < 2 ? 'eager' : 'lazy'} sizes="100vw" className="object-cover" /></div>
              <div className="deck-shade" aria-hidden="true" />
              <div className="deck-spine" aria-hidden="true">
                <span>№ {String(index + 1).padStart(2, '0')}{project.category ? ` · ${project.category}` : ''}</span>
                {project.year && <span>{project.year}</span>}
              </div>
              <div className="deck-info">
                <div>
                  {project.clientLocation && (
                    <p className="deck-location"><MapPin size={13} strokeWidth={1.6} />{project.clientLocation}</p>
                  )}
                  <h3>{project.title}</h3>
                  {project.role && <p className="deck-role">{project.role}</p>}
                </div>
                <div className="deck-bottom">
                  {project.result && (
                    <p className="deck-result"><i />{project.result}</p>
                  )}
                  <button type="button" className="deck-cta" onClick={() => onOpenProject(project)}>
                    {t.viewDetails}<ArrowUpRight size={17} strokeWidth={1.7} />
                  </button>
                </div>
              </div>
              <span className="deck-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}/{String(items.length).padStart(2, '0')}</span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

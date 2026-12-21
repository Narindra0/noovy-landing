import { useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight, Check, X } from 'lucide-react';
import { OptimizedImage } from '@/components/ui/OptimizedImage';
import type { ProjectItem } from '@/data/types';
import type { Dictionary } from '@/i18n';

interface ProjectModalProps {
  project: ProjectItem | null;
  t: Dictionary['projects'];
  onClose: () => void;
  onDiscuss: (project: ProjectItem) => void;
}

export function ProjectModal({
  project,
  t,
  onClose,
  onDiscuss,
}: ProjectModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!project) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, select, textarea, [tabindex="0"]');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus();
    };
  }, [project, onClose]);

  if (!project) return null;

  const meta = [project.category, project.clientLocation, project.year].filter(Boolean).join(' · ');
  const hasRole = Boolean(project.role);
  const hasResult = Boolean(project.result);
  const hasDeliverables = project.deliverables.length > 0;
  const hasStack = project.stack.length > 0;
  const hasUrl = /^https:\/\//i.test(project.url);

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      {/* Fond semi-transparent */}
      <div
        className="fixed inset-0 bg-encre/60 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Fenêtre modale */}
      <div className="nv-fade-up relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-line bg-surface shadow-window">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label={t.modalClose}
          className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface/95 text-ink shadow-xs backdrop-blur-xs transition-colors hover:bg-surface-subtle"
        >
          <X className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
        </button>

        <div className="aspect-[16/10] w-full overflow-hidden bg-canvas-alt">
          <OptimizedImage
            src={project.image}
            alt={project.imageAlt}
            width={1280}
            height={800}
            loading="eager"
            className="object-cover"
          />
        </div>

        <div className="p-6 sm:p-9">
          {meta && <p className="font-mono text-xs text-muted">{meta}</p>}

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <h2
              id="project-modal-title"
              className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl"
            >
              {project.title}
            </h2>
            {hasUrl && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-subtle"
              >
                {t.viewDetails}
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
              </a>
            )}
          </div>

          {(hasRole || hasResult) && (
            <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-line bg-surface-subtle/80 p-4 sm:grid-cols-2 sm:p-5">
              {hasRole && (
                <div>
                  <p className="font-mono text-[11px] uppercase text-muted">{t.roleLabel}</p>
                  <p className="mt-1 text-sm font-medium text-ink">{project.role}</p>
                </div>
              )}
              {hasResult && (
                <div>
                  <p className="font-mono text-[11px] uppercase text-accent-turquoise">
                    {t.resultLabel}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink">{project.result}</p>
                </div>
              )}
            </div>
          )}

          {project.summary && (
            <div className="mt-6">
              <h3 className="font-display text-sm font-semibold text-ink">
                {t.modalContext}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-[0.9375rem]">
                {project.summary}
              </p>
            </div>
          )}

          {(hasDeliverables || hasStack) && (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-12">
              {hasDeliverables && (
                <div className={hasStack ? 'sm:col-span-7' : 'sm:col-span-12'}>
                  <h3 className="font-display text-sm font-semibold text-ink">
                    {t.modalDeliverables}
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-ink/90">
                    {project.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-accent-indigo"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {hasStack && (
                <div className={hasDeliverables ? 'sm:col-span-5' : 'sm:col-span-12'}>
                  <h3 className="font-display text-sm font-semibold text-ink">
                    {t.modalStack}
                  </h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {project.stack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-full border border-line bg-surface-subtle px-3 py-1 font-mono text-xs text-ink"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-line-strong px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-subtle"
            >
              Fermer
            </button>
            <a
              href="#contact"
              onClick={() => onDiscuss(project)}
              className="inline-flex items-center gap-2 rounded-full bg-corail px-6 py-2.5 text-sm font-semibold text-encre transition-colors hover:bg-corail-hover"
            >
              {t.modalCta}
              <ArrowRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

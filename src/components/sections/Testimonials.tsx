import { useCallback, useState, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import type { TestimonialItem } from '@/data/types';
import type { Dictionary } from '@/i18n';
import { cn } from '@/utils/cn';

interface TestimonialsProps {
  t: Dictionary['testimonials'];
  items: TestimonialItem[];
}

export function Testimonials({ t, items }: TestimonialsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = items.length;

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    }
  };

  const current = items[activeIndex];
  if (!current) return null;

  return (
    <section
      id="temoignages"
      aria-labelledby="testimonials-title"
      className="border-y border-line bg-canvas-alt/65 py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <SectionHeader
            titleId="testimonials-title"
            eyebrow={t.eyebrow}
            title={t.title}
            action={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={t.prev}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-surface text-ink transition-colors hover:border-ink hover:bg-surface-subtle"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={t.next}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-surface text-ink transition-colors hover:border-ink hover:bg-surface-subtle"
                >
                  <ArrowRight className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </button>
              </div>
            }
          />
        </Reveal>

        <Reveal delay={80} className="mt-14 lg:mt-16">
          <div
            role="region"
            aria-roledescription="carrousel"
            aria-label="Témoignages clients"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className="rounded-[30px] border border-line bg-surface p-7 shadow-ui sm:p-11 lg:p-14"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3.5 py-1 font-mono text-xs text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-turquoise" aria-hidden="true" />
                {current.projectTag}
              </span>
              <span className="font-mono text-xs text-muted tabular-nums">
                {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
            </div>

            <figure
              key={current.id}
              aria-live="polite"
              className="nv-fade-up mt-8 min-h-[168px] sm:min-h-[152px]"
            >
              <blockquote className="max-w-4xl font-display text-xl leading-[1.46] font-medium tracking-[-0.02em] text-ink sm:text-2xl lg:text-[1.85rem]">
                « {current.quote} »
              </blockquote>
              <figcaption className="mt-6 text-sm text-muted">
                <span className="font-display font-semibold text-ink">{current.author}</span>
                {' — '}
                {current.role}, {current.organization} · {current.location}
              </figcaption>
            </figure>

            {/* Sélecteurs directs des 3 emplacements */}
            <div
              role="group"
              aria-label="Choisir un témoignage"
              className="mt-9 grid grid-cols-1 gap-2 border-t border-line pt-6 sm:grid-cols-3 sm:gap-4"
            >
              {items.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    aria-current={isActive ? 'true' : undefined}
                    aria-label={`${t.goTo} ${idx + 1} sur ${total} : ${item.author}`}
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      'group rounded-2xl border px-4 py-3 text-left transition-all',
                      isActive
                        ? 'border-indigo/35 bg-canvas'
                        : 'border-transparent bg-transparent hover:bg-canvas/60',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'mb-2.5 block h-0.5 rounded-full transition-all duration-300',
                        isActive ? 'w-10 bg-indigo' : 'w-5 bg-line-strong group-hover:w-8',
                      )}
                    />
                    <span className="block font-display text-sm font-semibold text-ink">
                      {item.author}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted">
                      {item.organization}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

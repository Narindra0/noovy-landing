import { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import type { FaqItem } from '@/data/types';
import type { Dictionary } from '@/i18n';
import { cn } from '@/utils/cn';

interface FaqProps {
  t: Dictionary['faq'];
  items: FaqItem[];
}

export function Faq({ t, items }: FaqProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-20">
          {/* Colonne gauche */}
          <Reveal className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <SectionHeader
                titleId="faq-title"
                eyebrow={t.eyebrow}
                title={t.title}
                subtitle={t.subtitle}
              />
              <a
                href="#contact"
                className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold text-accent-indigo transition-colors hover:underline underline-offset-4"
              >
                {t.directCta}
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </a>
            </div>
          </Reveal>

          {/* Accordéon épuré à filets */}
          <Reveal delay={80} className="lg:col-span-7">
            <div className="divide-y divide-line border-y border-line">
              {items.map((item) => {
                const isOpen = openId === item.id;
                const triggerId = `faq-trigger-${item.id}`;
                const panelId = `faq-panel-${item.id}`;

                return (
                  <div key={item.id}>
                    <h3>
                      <button
                        id={triggerId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggle(item.id)}
                        className="group flex w-full items-start justify-between gap-5 py-7 text-left"
                      >
                        <span className="flex flex-col gap-1.5">
                          <span className="font-mono text-[11px] font-medium tracking-wide uppercase text-muted">
                            {item.topic}
                          </span>
                          <span className="font-display text-base font-semibold tracking-[-0.01em] text-ink transition-colors group-hover:text-accent-indigo sm:text-lg">
                            {item.question}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            'mt-3 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200',
                            isOpen
                              ? 'rotate-45 border-indigo bg-indigo text-white'
                              : 'border-line-strong bg-surface text-ink group-hover:border-ink/40',
                          )}
                        >
                          <Plus className="h-4 w-4" strokeWidth={1.8} />
                        </span>
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      data-open={isOpen}
                      aria-hidden={!isOpen}
                      className="accordion-panel"
                    >
                      <div>
                        <p className="max-w-2xl pb-6 pr-8 text-sm leading-relaxed text-muted sm:text-[0.9375rem]">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

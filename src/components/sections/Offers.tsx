import { useState } from 'react';
import { ArrowRight, Check, Clock, FileCheck2 } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import type { Currency, OfferItem } from '@/data/types';
import type { Dictionary } from '@/i18n';
import { cn } from '@/utils/cn';

interface OffersProps {
  t: Dictionary['offers'];
  items: OfferItem[];
  onSelectOffer: (offer: OfferItem) => void;
}

/** Formate un montant numérique dans sa devise (« 2 200 000 Ar », « 1 200 € »). */
function formatPrice(value: string, currency: Currency): string {
  const raw = value.trim();
  if (!raw) return '';
  const compact = raw.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(compact)) return raw;
  const amount = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })
    .format(Number(compact))
    .replace(/[\u202f\u00a0]/g, '\u00a0');
  return currency === 'MGA' ? `${amount}\u00a0Ar` : `${amount}\u00a0€`;
}

/**
 * Offres en 3 packs avec bascule EUR / MGA et mention « Sur devis, à partir de »,
 * accompagnées d'un aperçu interactif de devis chiffré ligne par ligne.
 */
export function Offers({ t, items, onSelectOffer }: OffersProps) {
  // Devises réellement renseignées dans les offres publiées.
  const currencies = (['EUR', 'MGA'] as Currency[]).filter((code) =>
    items.some((item) => Boolean(item.startingPrice[code]?.trim())),
  );
  const [selectedCurrency, setSelectedCurrency] = useState<Currency | null>(null);
  const currency: Currency =
    selectedCurrency && currencies.includes(selectedCurrency) ? selectedCurrency : (currencies[0] ?? 'EUR');
  const hasPrices = currencies.length > 0;

  const [previewId, setPreviewId] = useState<string>('');
  const quoteOffers = items.filter((item) => item.quoteLines.length > 0 || item.quoteInstalments.length > 0);
  const previewOffer =
    quoteOffers.find((item) => item.id === previewId) ??
    quoteOffers.find((item) => item.highlighted) ??
    quoteOffers[0];

  const priceFor = (offer: OfferItem): { value: string; currency: Currency } | null => {
    const ordered: Currency[] = [currency, currency === 'EUR' ? 'MGA' : 'EUR'];
    for (const code of ordered) {
      const value = offer.startingPrice[code]?.trim();
      if (value) return { value, currency: code };
    }
    return null;
  };

  return (
    <section
      id="offres"
      aria-labelledby="offers-title"
      className="py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <SectionHeader
            titleId="offers-title"
            eyebrow={t.eyebrow}
            title={t.title}
            subtitle={t.subtitle}
            action={
              currencies.length > 1 ? (
              <div
                role="group"
                aria-label={t.currencyLabel}
                className="inline-flex items-center rounded-full border border-line bg-surface p-1 shadow-xs"
              >
                {currencies.map((code) => {
                  const active = currency === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedCurrency(code)}
                      className={cn(
                        'rounded-full px-4 py-1.5 font-mono text-xs font-medium transition-colors',
                        active
                          ? 'bg-encre text-creme dark:bg-creme dark:text-encre'
                          : 'text-muted hover:text-ink',
                      )}
                    >
                      {code === 'EUR' ? 'EUR (€)' : 'MGA (Ar)'}
                    </button>
                  );
                })}
              </div>
              ) : undefined
            }
          />
        </Reveal>

        {/* Les 3 packs */}
        <div className="mt-16 grid grid-cols-1 gap-7 lg:mt-20 lg:grid-cols-3 lg:items-stretch">
          {items.map((offer, idx) => {
            const isHighlighted = Boolean(offer.highlighted);
            const offerPrice = priceFor(offer);

            return (
              <Reveal key={offer.id} delay={idx * 80} className="h-full">
                <article
                  className={cn(
                    'relative flex h-full flex-col rounded-[28px] border p-7 transition-all duration-200 sm:p-8',
                    isHighlighted
                      ? 'border-indigo bg-surface shadow-window ring-1 ring-indigo/20'
                      : 'border-line bg-surface shadow-ui hover:border-line-strong hover:shadow-ui-hover',
                  )}
                >
                  <div className="flex min-h-[28px] items-center justify-between gap-3">
                    {offer.audience ? (
                      <span className="font-mono text-xs text-muted">{offer.audience}</span>
                    ) : (
                      <span aria-hidden="true" />
                    )}
                    {isHighlighted && (
                      <span className="shrink-0 rounded-full bg-indigo px-3 py-1 text-[11px] font-semibold text-white">
                        {t.popularBadge}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.025em] text-ink">
                    {offer.name}
                  </h3>
                  {offer.tagline && (
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {offer.tagline}
                    </p>
                  )}

                  {/* Bloc tarifaire */}
                  <div className="mt-6 rounded-2xl border border-line bg-canvas p-5">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      {offerPrice && offer.priceFrom && (
                        <span className="text-sm font-medium text-muted">À partir de</span>
                      )}
                      <p className="font-display text-3xl font-bold tracking-[-0.03em] text-ink tabular-nums">
                        {offerPrice ? formatPrice(offerPrice.value, offerPrice.currency) : 'Sur devis'}
                      </p>
                    </div>
                    {offer.timeline && (
                      <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-muted">
                        <Clock className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                        {offer.timeline}
                      </p>
                    )}
                  </div>

                  {/* Inclus */}
                  {offer.features.length > 0 && (
                    <ul className="mt-6 flex-1 space-y-3 text-sm leading-snug text-ink/90">
                      {offer.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <Check
                            className={cn(
                              'mt-0.5 h-4 w-4 shrink-0',
                              isHighlighted ? 'text-accent-indigo' : 'text-accent-turquoise',
                            )}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {offer.features.length === 0 && <div className="flex-1" />}

                  <a
                    href="#contact"
                    onClick={() => onSelectOffer(offer)}
                    className={cn(
                      'group mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold transition-all active:scale-[0.99]',
                      isHighlighted
                        ? 'bg-corail text-encre hover:bg-corail-hover'
                        : 'border border-line-strong bg-surface text-ink hover:border-ink/40 hover:bg-surface-subtle',
                    )}
                  >
                    {t.cta}
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </a>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* Aperçu interactif de devis ligne par ligne (masqué tant que les montants ne sont pas renseignés) */}
        {hasPrices && previewOffer && quoteOffers.length > 0 && (
          <Reveal delay={100} className="mt-14 lg:mt-18">
            <div className="rounded-[30px] border border-line bg-surface p-6 shadow-ui sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-5">
                  <p className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.1em] uppercase text-accent-indigo">
                    <FileCheck2 className="h-3.5 w-3.5 text-turquoise" strokeWidth={1.8} aria-hidden="true" />
                    {t.quotePreview.eyebrow}
                  </p>
                  <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-[1.75rem]">
                    {t.quotePreview.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[0.9375rem]">
                    {t.quotePreview.subtitle}
                  </p>

                  {/* Sélection du pack à inspecter */}
                  <div
                    role="group"
                    aria-label="Choisir une offre pour prévisualiser un exemple de devis"
                    className="mt-6 flex flex-wrap gap-2"
                  >
                    {quoteOffers.map((item) => {
                      const active = item.id === previewOffer.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setPreviewId(item.id)}
                          className={cn(
                            'rounded-full border px-3.5 py-2 text-xs font-medium transition-colors',
                            active
                              ? 'border-indigo bg-indigo text-white'
                              : 'border-line bg-canvas text-muted hover:border-line-strong hover:text-ink',
                          )}
                        >
                          {item.shortName}
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-6 text-xs leading-relaxed text-muted">{t.note}</p>
                </div>

                {/* Feuille de devis interactive */}
                <div className="lg:col-span-7">
                  <div
                    key={`${previewOffer.id}-${currency}`}
                    className="nv-fade-up rounded-2xl border border-line bg-canvas p-5 sm:p-7"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                          <span className="h-3 w-3 rounded-full border-2 border-indigo" />
                          <span className="h-3 w-3 rounded-full border-2 border-turquoise" />
                        </span>
                        <span className="font-display text-sm font-semibold text-ink">
                          {t.quotePreview.sheetLabel} · {previewOffer.name}
                        </span>
                      </div>
                      <span className="rounded-full border border-line bg-surface px-3 py-1 font-mono text-[11px] text-muted">
                        {t.quotePreview.validity}
                      </span>
                    </div>

                    {/* Lignes chiffrées */}
                    <ul className="divide-y divide-line">
                      {previewOffer.quoteLines.map((line) => (
                        <li
                          key={line.label}
                          className="flex items-baseline justify-between gap-4 py-3 text-sm"
                        >
                          <span className="text-ink/90">{line.label}</span>
                          <span className="shrink-0 font-mono text-xs font-medium text-ink tabular-nums sm:text-sm">
                            {formatPrice(line.amount[currency] || line.amount[currency === 'EUR' ? 'MGA' : 'EUR'], currency)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* Total */}
                    <div className="mt-1 flex items-baseline justify-between gap-4 border-t border-line-strong pt-4">
                      <span className="font-display text-sm font-semibold text-ink sm:text-base">
                        {t.quotePreview.totalLabel}
                      </span>
                      <span className="font-display text-2xl font-bold tracking-[-0.03em] text-ink tabular-nums">
                        {(() => {
                          const previewPrice = priceFor(previewOffer);
                          return previewPrice ? formatPrice(previewPrice.value, previewPrice.currency) : 'Sur devis';
                        })()}
                      </span>
                    </div>

                    {/* Échéancier 40 / 30 / 30 */}
                    <div className="mt-5 rounded-xl border border-line bg-surface p-4">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                        {t.quotePreview.scheduleLabel}
                      </p>
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                        {previewOffer.quoteInstalments.map((inst) => (
                          <div key={inst.label}>
                            <p className="font-mono text-[11px] text-accent-turquoise">
                              {inst.share}
                            </p>
                            <p className="mt-0.5 font-display text-sm font-semibold text-ink tabular-nums">
                              {formatPrice(inst.amount[currency] || inst.amount[currency === 'EUR' ? 'MGA' : 'EUR'], currency)}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-snug text-muted">
                              {inst.label}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex justify-end">
                      <a
                        href="#contact"
                        onClick={() => onSelectOffer(previewOffer)}
                        className="group inline-flex items-center gap-2 text-sm font-semibold text-accent-indigo underline-offset-4 hover:underline"
                      >
                        {t.quotePreview.cta}
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}

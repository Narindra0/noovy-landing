import { Reveal } from '@/components/ui/Reveal';
import { CountUp } from '@/components/ui/CountUp';
import type { TrustMetric } from '@/data/types';
import type { Dictionary } from '@/i18n';

interface TrustBandProps { t: Dictionary['trust']; cities: string[]; metrics: TrustMetric[]; motionEnabled: boolean }

export function TrustBand({ t, cities, metrics, motionEnabled }: TrustBandProps) {
  return <section aria-label="Zones d’intervention et indicateurs de confiance" className="border-y border-line bg-surface">
    <div className="py-14 sm:py-16">
      <p className="px-5 text-center font-mono text-xs font-medium tracking-[0.12em] uppercase text-muted">{t.zonesLabel}</p>
      <div className="marquee-mask mt-5 overflow-hidden"><div className="marquee-track">{[false, true].map((duplicate) => <ul key={String(duplicate)} aria-hidden={duplicate} className={duplicate ? 'marquee-duplicate flex items-center' : 'flex items-center'}>{cities.map((city, index) => <li key={city} className="inline-flex items-center"><span className="px-5 font-display text-2xl font-semibold tracking-[-0.03em] text-ink/85 sm:px-7 sm:text-3xl lg:text-[2.1rem]">{city}</span><span aria-hidden="true" className={index % 2 === 0 ? 'h-2 w-2 rounded-full bg-indigo/70' : 'h-2 w-2 rounded-full bg-turquoise/85'} /></li>)}</ul>)}</div></div>
    </div>
    <div className="border-t border-line"><div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20"><Reveal className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
      <div className={metrics.length ? 'lg:col-span-5 lg:pr-6' : 'max-w-2xl lg:col-span-12'}><h2 className="font-display text-xl font-semibold tracking-[-0.025em] text-ink sm:text-2xl">{t.headline}</h2><p className="mt-3.5 text-sm leading-relaxed text-muted sm:text-[0.9375rem]">{t.subline}</p></div>
      {metrics.length > 0 && <dl className="grid grid-cols-3 gap-4 sm:gap-0 sm:divide-x sm:divide-line lg:col-span-7">{metrics.map((metric, index) => <div key={metric.id} className={`flex flex-col ${index === 0 ? 'sm:pr-6 lg:pr-8' : index === metrics.length - 1 ? 'sm:pl-6 lg:pl-8' : 'sm:px-6 lg:px-8'}`}><dt className="order-2 mt-1.5 text-xs font-semibold text-ink sm:text-sm">{metric.label}</dt><dd className="order-1 font-display text-2xl font-semibold tracking-[-0.035em] text-ink tabular-nums sm:text-4xl lg:text-[2.6rem]"><CountUp value={metric.value} enabled={motionEnabled} /></dd><dd className="order-3 mt-0.5 hidden text-xs text-muted sm:block">{metric.detail}</dd></div>)}</dl>}
    </Reveal></div></div>
  </section>;
}

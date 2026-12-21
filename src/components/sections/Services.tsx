import { useState } from 'react';
import { ArrowUpRight, Code2, Compass, Megaphone, PenTool, Plus } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { TiltCard } from '@/components/ui/TiltCard';
import type { ServiceIconName, ServiceItem } from '@/data/types';
import type { Dictionary } from '@/i18n';
import { cn } from '@/utils/cn';

interface ServicesProps { t: Dictionary['services']; items: ServiceItem[]; stack: string[] }
const ICONS: Record<ServiceIconName, typeof Code2> = { code: Code2, palette: PenTool, megaphone: Megaphone, compass: Compass };

export function Services({ t, items, stack }: ServicesProps) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section id="services" aria-labelledby="services-title" className="services-section">
      <div className="page-container">
        <Reveal><div className="section-heading"><p className="section-eyebrow"><span />{t.eyebrow}</p><h2 id="services-title">{t.title}</h2><p>{t.subtitle}</p></div></Reveal>
        <div className="services-grid">
          {items.map((service, index) => {
            const Icon = ICONS[service.icon];
            const expanded = open === service.id;
            return <Reveal key={service.id} delay={index * 65} className={cn('service-reveal', index === 0 && 'service-featured')}>
              <TiltCard intensity={2} className={cn('service-card', `service-${service.accent}`, expanded && 'is-expanded')}>
                <button type="button" className="service-toggle" aria-expanded={expanded} aria-controls={`service-${service.id}`} onClick={() => setOpen(expanded ? null : service.id)}>
                  <div className="service-top"><span className="service-icon"><Icon size={23} strokeWidth={1.5} /></span><span className="service-index">/{service.index}</span></div>
                  <h3>{service.title}</h3><p>{service.description}</p>
                  <span className="service-more">{expanded ? 'Réduire' : 'Découvrir l’expertise'}<Plus size={18} strokeWidth={1.6} /></span>
                </button>
                <div id={`service-${service.id}`} className="service-details" data-open={expanded} aria-hidden={!expanded} inert={!expanded}><div><ul>{service.deliverables.map((item) => <li key={item}><span />{item}</li>)}</ul><a href="#contact">Parlons de votre projet<ArrowUpRight size={15} /></a></div></div>
              </TiltCard>
            </Reveal>;
          })}
        </div>
      </div>
      <div className="tech-strip"><p>{t.stackLabel}</p><div className="marquee-mask"><div className="marquee-track-slow">{[false, true].map((duplicate) => <ul key={String(duplicate)} aria-hidden={duplicate} className={duplicate ? 'marquee-duplicate' : ''}>{stack.map((tool) => <li key={tool}><span />{tool}</li>)}</ul>)}</div></div></div>
    </section>
  );
}

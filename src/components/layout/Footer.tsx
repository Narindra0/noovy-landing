import { ArrowUpRight, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { legalPages } from '@/config/legalPages';
import type { Dictionary } from '@/i18n';
import { useSiteContent } from '@/lib/content';

interface FooterProps {
  t: Dictionary['footer'];
  nav: Dictionary['nav'];
  hasProjects: boolean;
  hasOffers: boolean;
  hasTeam: boolean;
  onOpenPrivacy: () => void;
}

export function Footer({ t, nav, hasProjects, hasOffers, hasTeam, onOpenPrivacy }: FooterProps) {
  const { settings } = useSiteContent();
  const currentYear = new Date().getFullYear();

  const navLinks = [
    ...(hasProjects ? [{ href: '#realisations', label: nav.projects }] : []),
    { href: '#services', label: nav.services },
    { href: '#methode', label: nav.method },
    ...(hasOffers ? [{ href: '#offres', label: nav.offers }] : []),
    ...(hasTeam ? [{ href: '#equipe', label: nav.team }] : []),
    { href: '#faq', label: nav.faq },
  ];

  const offerLinks = [
    { href: '#offres', label: 'Pack Lancement' },
    { href: '#offres', label: 'Pack Digital PME' },
    { href: '#offres', label: 'Pack Application' },
    { href: '#services', label: 'Design UI/UX & code' },
    { href: '#contact', label: 'Renfort pour agences' },
  ];

  const hasAddress = Boolean(settings.location.street || settings.location.postalCode);
  const hasPhone = Boolean(settings.phoneDisplay);
  const hasEmail = Boolean(settings.email);
  const hasWebsite = /^https?:\/\//i.test(settings.url);
  const websiteLabel = settings.url.replace(/^https?:\/\//i, '').replace(/\/$/, '');
  const hasLegalIds = Boolean(settings.legal.nif || settings.legal.stat || settings.legal.rcs);

  return (
    <footer className="border-t border-white/10 bg-encre text-creme">
      <div className="mx-auto max-w-7xl px-5 pt-16 pb-12 sm:px-8 lg:px-10 lg:pt-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Colonne marque */}
          <div className="lg:col-span-4 lg:pr-6">
            <a
              href="#accueil"
              className="inline-flex items-center rounded-lg"
              aria-label={`${settings.name} — Retour en haut de page`}
            >
              <Logo onDark />
            </a>
            <p className="mt-3 font-display text-sm font-medium text-creme/90">
              {settings.slogan}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A9B1C3]">
              {t.description}
            </p>

            {settings.socials.length > 0 && (
              <ul className="mt-6 flex flex-wrap items-center gap-2" aria-label="Réseaux sociaux">
                {settings.socials.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-creme/85 transition-colors hover:border-turquoise hover:text-white"
                    >
                      {social.label}
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-xs font-medium tracking-[0.08em] uppercase text-[#A9B1C3]">
              {t.navigationTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-creme/85 transition-colors hover:text-turquoise"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Offres */}
          {hasOffers && (
            <div className="lg:col-span-3">
              <h3 className="font-mono text-xs font-medium tracking-[0.08em] uppercase text-[#A9B1C3]">
                {t.offersTitle}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {offerLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-creme/85 transition-colors hover:text-turquoise"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Coordonnées (seules les informations confirmées sont affichées) */}
          <div className={hasOffers ? 'lg:col-span-3' : 'lg:col-span-6 lg:pl-8'}>
            <h3 className="font-mono text-xs font-medium tracking-[0.08em] uppercase text-[#A9B1C3]">
              {t.contactTitle}
            </h3>
            <address className="mt-4 space-y-3 text-sm not-italic text-creme/85">
              <p className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-turquoise"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <span>
                  {hasAddress ? (
                    <>
                      {settings.location.street}
                      {settings.location.street && <br />}
                      {settings.location.postalCode} {settings.location.city}
                      <br />
                      {settings.location.country}
                    </>
                  ) : (
                    <>{settings.location.city}, {settings.location.country}</>
                  )}
                </span>
              </p>
              {hasEmail && (
                <p className="flex items-center gap-2.5">
                  <Mail
                    className="h-4 w-4 shrink-0 text-turquoise"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${settings.email}`}
                    className="transition-colors hover:text-white"
                  >
                    {settings.email}
                  </a>
                </p>
              )}
              {hasPhone && (
                <p className="flex items-center gap-2.5">
                  <Phone
                    className="h-4 w-4 shrink-0 text-turquoise"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <a
                    href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
                    className="tabular-nums transition-colors hover:text-white"
                  >
                    {settings.phoneDisplay}
                  </a>
                </p>
              )}
              {hasWebsite && (
                <p className="flex items-center gap-2.5">
                  <Globe
                    className="h-4 w-4 shrink-0 text-turquoise"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <a
                    href={settings.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white"
                  >
                    {websiteLabel}
                  </a>
                </p>
              )}
            </address>

            {hasLegalIds && (
              <dl className="mt-5 space-y-1 border-t border-white/10 pt-4 font-mono text-xs text-[#A9B1C3]">
                {settings.legal.nif && (
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="text-creme/70">NIF :</dt>
                    <dd>{settings.legal.nif}</dd>
                  </div>
                )}
                {settings.legal.stat && (
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="text-creme/70">STAT :</dt>
                    <dd>{settings.legal.stat}</dd>
                  </div>
                )}
                {settings.legal.rcs && (
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="text-creme/70">RCS :</dt>
                    <dd>{settings.legal.rcs}</dd>
                  </div>
                )}
              </dl>
            )}
          </div>
        </div>

        {/* Barre inférieure */}
        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-7 pr-0 text-xs text-[#A9B1C3] sm:flex-row sm:items-center sm:justify-between sm:pr-16">
          <p>
            © {currentYear} {settings.name}. {t.rights} {t.madeIn}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            {legalPages.mentions.published && (
              <a
                href={legalPages.mentions.href}
                className="text-creme/80 underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                {legalPages.mentions.label}
              </a>
            )}
            {legalPages.conditions.published && (
              <a
                href={legalPages.conditions.href}
                className="text-creme/80 underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                {legalPages.conditions.label}
              </a>
            )}
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="text-creme/80 underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              {t.privacyPolicy}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

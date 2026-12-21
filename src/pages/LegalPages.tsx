import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { useSiteContent } from '@/lib/content';

function LegalShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <a href="/" aria-label="Noovy — Retour à l’accueil" className="inline-flex items-center rounded-lg">
            <Logo />
          </a>
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-subtle"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
            Retour au site
          </a>
        </div>
      </header>
      <main id="contenu-principal" tabIndex={-1} className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
        {children}
      </main>
    </div>
  );
}

/**
 * Mentions légales — seules les informations confirmées sont publiées.
 * Forme juridique, NIF, STAT, RCS, adresse complète, e-mail et téléphone
 * seront ajoutés depuis src/config/site.ts quand ils seront connus.
 */
export function MentionsLegalesPage() {
  const { settings } = useSiteContent();
  return (
    <LegalShell>
      <article className="space-y-8">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.1em] text-accent-indigo">
            Informations légales
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
            Mentions légales
          </h1>
        </div>

        <section className="space-y-2 rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <h2 className="font-display text-lg font-semibold text-ink">
            1. Éditeur du site
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Le site <strong className="text-ink">{settings.name}</strong> est édité par{' '}
            {settings.legal.companyName}, studio digital basé à {settings.location.city},{' '}
            {settings.location.country}.
          </p>
          {settings.legal.legalForm && (
            <p className="text-sm leading-relaxed text-muted">
              Forme juridique : {settings.legal.legalForm}.
            </p>
          )}
          {settings.legal.publicationDirector && (
            <p className="text-sm leading-relaxed text-muted">
              Directeur de la publication : {settings.legal.publicationDirector}.
            </p>
          )}
          {(settings.legal.nif || settings.legal.stat || settings.legal.rcs) && (
            <p className="font-mono text-xs leading-relaxed text-muted">
              {settings.legal.nif && <>NIF : {settings.legal.nif}</>}
              {settings.legal.stat && <>{settings.legal.nif ? ' · ' : ''}STAT : {settings.legal.stat}</>}
              {settings.legal.rcs && <>{settings.legal.nif || settings.legal.stat ? ' · ' : ''}RCS : {settings.legal.rcs}</>}
            </p>
          )}
          {(settings.email || settings.phoneDisplay) && (
            <p className="text-sm leading-relaxed text-muted">
              {settings.email && (
                <>
                  Contact :{' '}
                  <a href={`mailto:${settings.email}`} className="text-accent-indigo underline underline-offset-4">
                    {settings.email}
                  </a>
                </>
              )}
              {settings.email && settings.phoneDisplay && ' · '}
              {settings.phoneDisplay}
            </p>
          )}
          {(settings.location.street || settings.location.postalCode) && (
            <p className="text-sm leading-relaxed text-muted">
              Siège social :{' '}
              {[
                settings.location.street,
                [settings.location.postalCode, settings.location.city].filter(Boolean).join(' '),
                settings.location.country,
              ]
                .filter(Boolean)
                .join(', ')}
              .
            </p>
          )}
          {/^https?:\/\//i.test(settings.url) && (
            <p className="text-sm leading-relaxed text-muted">
              Site web :{' '}
              <a
                href={settings.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent-indigo underline underline-offset-4"
              >
                {settings.url.replace(/^https?:\/\//i, '').replace(/\/$/, '')}
              </a>
            </p>
          )}
        </section>

        <section className="space-y-2 rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <h2 className="font-display text-lg font-semibold text-ink">
            2. Hébergement
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            {settings.legal.host.name} — {settings.legal.host.address}. Site web :{' '}
            <a
              href={settings.legal.host.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-indigo underline underline-offset-4"
            >
              {settings.legal.host.website}
            </a>
            .
          </p>
        </section>

        <section className="space-y-2 rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <h2 className="font-display text-lg font-semibold text-ink">
            3. Propriété intellectuelle
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            L’ensemble des éléments présents sur ce site (textes, logotype, maquettes, visuels,
            code source) est protégé par le droit de la propriété intellectuelle. Toute
            reproduction ou représentation, totale ou partielle, sans autorisation écrite préalable
            de {settings.name} est interdite.
          </p>
        </section>

        <section className="space-y-2 rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <h2 className="font-display text-lg font-semibold text-ink">
            4. Données personnelles
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Le traitement des données envoyées via le formulaire de contact est décrit dans la
            politique de confidentialité, accessible depuis le pied de page du site.
          </p>
        </section>
      </article>
    </LegalShell>
  );
}

/**
 * Conditions de prestation — structure prête, contenu à rédiger.
 * Tant que `legalPages.conditions.published` vaut false dans src/config/legalPages.ts,
 * cette page n'est ni liée ni affichée sur le site.
 */
const conditionsSections: { title: string; body: string }[] = [
  { title: '1. Objet et champ d’application', body: '' },
  { title: '2. Devis et validation de la commande', body: '' },
  { title: '3. Prix et modalités de paiement', body: '' },
  { title: '4. Délais et obligations des parties', body: '' },
  { title: '5. Livraison, recette et garantie', body: '' },
  { title: '6. Propriété intellectuelle et droits d’utilisation', body: '' },
  { title: '7. Modification, résiliation et résolution des litiges', body: '' },
  { title: '8. Droit applicable et juridiction compétente', body: '' },
];

export function ConditionsPrestationPage() {
  return (
    <LegalShell>
      <article className="space-y-8">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.1em] text-accent-indigo">
            Informations légales
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
            Conditions de prestation
          </h1>
        </div>

        {conditionsSections.map((section) => (
          <section key={section.title} className="space-y-2 rounded-2xl border border-line bg-surface p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-ink">{section.title}</h2>
            <p className="text-sm leading-relaxed text-muted">{section.body}</p>
          </section>
        ))}
      </article>
    </LegalShell>
  );
}

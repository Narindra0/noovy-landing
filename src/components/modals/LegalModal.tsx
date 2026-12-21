import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useSiteContent } from '@/lib/content';

interface LegalModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Modale accessible présentant la politique de confidentialité.
 * Les mentions légales et les conditions de prestation sont des pages dédiées.
 */
export function LegalModal({ open, onClose }: LegalModalProps) {
  const { settings } = useSiteContent();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div
        className="fixed inset-0 bg-encre/60 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="nv-fade-up relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-window">
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4 sm:px-8">
          <h2
            id="legal-modal-title"
            className="font-display text-lg font-semibold text-ink"
          >
            Politique de confidentialité
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-surface-subtle"
          >
            <X className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto px-6 py-6 text-sm leading-relaxed text-muted sm:px-8 sm:py-7">
          <section className="space-y-1.5">
            <h3 className="font-display text-base font-semibold text-ink">
              1. Données collectées
            </h3>
            <p>
              Lorsque vous utilisez le formulaire de contact, nous collectons uniquement les
              informations nécessaires au traitement de votre demande : nom, adresse e-mail,
              téléphone (facultatif), type de besoin, budget estimatif et message.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-display text-base font-semibold text-ink">
              2. Finalité et conservation
            </h3>
            <p>
              Ces données sont traitées via le service Netlify Forms afin de répondre à votre
              demande de devis ou de renseignement. Elles ne sont ni vendues, ni cédées à des
              tiers, et sont conservées au maximum 3 ans après le dernier échange commercial.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-display text-base font-semibold text-ink">
              3. Cookies et préférences locales
            </h3>
            <p>
              Ce site n’utilise aucun cookie publicitaire. Vos préférences de thème (clair ou sombre)
              et d’animations (activées ou en pause) sont enregistrées localement dans votre navigateur via{' '}
              <code className="font-mono text-xs text-ink">localStorage</code>.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-display text-base font-semibold text-ink">
              4. Vos droits
            </h3>
            <p>
              Conformément à la réglementation applicable (loi malgache n° 2014-038 et RGPD
              pour les résidents de l’Union européenne), vous disposez d’un droit d’accès, de
              rectification et de suppression de vos données.
              {settings.email && (
                <>
                  {' '}Vous pouvez exercer ces droits en écrivant à{' '}
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-accent-indigo underline underline-offset-4"
                  >
                    {settings.email}
                  </a>
                  .
                </>
              )}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

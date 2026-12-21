import type { Dictionary } from '@/i18n';

interface WhatsAppButtonProps {
  t: Dictionary['whatsapp'];
  /** Lien wa.me construit depuis les réglages de contenu (vide si aucun numéro). */
  url: string;
}

/**
 * Bouton WhatsApp flottant discret et accessible.
 * Affiché uniquement quand un numéro WhatsApp valide est fourni par le contenu.
 */
export function WhatsAppButton({ t, url }: WhatsAppButtonProps) {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.ariaLabel}
      className="group fixed right-5 bottom-5 z-30 inline-flex h-12 min-w-12 items-center justify-center gap-0 rounded-full border border-encre/10 bg-turquoise px-3.5 text-encre shadow-[0_10px_28px_-8px_rgba(15,18,34,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:gap-2 hover:bg-[#12a594] focus-visible:gap-2 sm:right-6 sm:bottom-6"
    >
      {/* Pictogramme WhatsApp en trait fin */}
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
        <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
      </svg>
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-xs font-semibold transition-all duration-200 group-hover:max-w-[160px] group-focus-visible:max-w-[160px] sm:inline-block">
        {t.tooltip}
      </span>
    </a>
  );
}

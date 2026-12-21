import { cn } from '@/utils/cn';

interface LogoProps {
  className?: string;
  /** Variante forcée sur fond sombre (ex. footer) */
  onDark?: boolean;
}

/**
 * Logotype officiel « noovy » :
 * Les deux « o » sont dessinés comme deux cercles géométriques purs,
 * le premier en indigo (#4F46E5) et le second en turquoise (#14B8A6).
 */
export function Logo({ className, onDark = false }: LogoProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center select-none',
        onDark ? 'text-creme' : 'text-ink',
        className,
      )}
    >
      <svg
        viewBox="0 0 100 32"
        className="h-8 w-auto overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="noovy"
      >
        {/* n */}
        <path
          d="M2 24V8.8H5.8V11.1C6.9 9.4 8.9 8.4 11.4 8.4C15.5 8.4 18.2 11.1 18.2 15.4V24H14.2V16C14.2 13.4 12.8 11.9 10.3 11.9C7.8 11.9 6 13.6 6 16.3V24H2Z"
          fill="currentColor"
        />
        {/* Premier « o » : cercle indigo */}
        <circle
          cx="29.6"
          cy="16.4"
          r="6.1"
          stroke={onDark ? '#6366F1' : '#4F46E5'}
          className={onDark ? undefined : 'dark:stroke-[#6C65FF]'}
          strokeWidth="3.8"
        />
        {/* Second « o » : cercle turquoise */}
        <circle
          cx="48.8"
          cy="16.4"
          r="6.1"
          stroke="#14B8A6"
          strokeWidth="3.8"
        />
        {/* v */}
        <path
          d="M59.5 8.8H63.8L68.6 19.9L73.4 8.8H77.6L70.7 24H66.5L59.5 8.8Z"
          fill="currentColor"
        />
        {/* y */}
        <path
          d="M79.3 8.8H83.6L88.4 19.6L93.1 8.8H97.3L88.1 29.8H83.9L86.4 24.1L79.3 8.8Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

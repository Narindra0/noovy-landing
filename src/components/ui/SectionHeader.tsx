import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  action?: ReactNode;
  className?: string;
  titleId?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  action,
  className,
  titleId,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-6',
        action && 'lg:flex-row lg:items-end lg:justify-between',
        align === 'center' && 'items-center text-center',
        className,
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        <p className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.1em] uppercase text-accent-indigo">
          <span
            className="h-1.5 w-1.5 rounded-full bg-turquoise"
            aria-hidden="true"
          />
          {eyebrow}
        </p>
        <h2
          id={titleId}
          className="mt-3.5 font-display text-3xl leading-[1.12] font-semibold tracking-[-0.03em] text-ink sm:text-4xl lg:text-[2.65rem]"
        >
          {title}
        </h2>
        {subtitle && (
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-[1.0625rem]">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

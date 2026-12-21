import { useRef, type AnchorHTMLAttributes, type PointerEvent } from 'react';
import { cn } from '@/utils/cn';

/** Un CTA légèrement magnétique : le mouvement reste inférieur à 5 px. */
export function MagneticLink({ className, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const ref = useRef<HTMLAnchorElement>(null);
  const move = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== 'mouse' || document.documentElement.dataset.motion === 'off') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * 0.08;
    const y = (event.clientY - rect.top - rect.height / 2) * 0.15;
    ref.current?.style.setProperty('--magnet-x', `${x}px`);
    ref.current?.style.setProperty('--magnet-y', `${y}px`);
  };
  const reset = () => {
    ref.current?.style.setProperty('--magnet-x', '0px');
    ref.current?.style.setProperty('--magnet-y', '0px');
  };
  return <a ref={ref} {...props} onPointerMove={move} onPointerLeave={reset} className={cn('nv-magnetic', className)}>{children}</a>;
}

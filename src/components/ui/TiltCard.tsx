import { useRef, type ReactNode, type PointerEvent } from 'react';
import { cn } from '@/utils/cn';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
}

/** Relief 3D discret et éclairage au pointeur. Inactif sur tactile et mouvements réduits. */
export function TiltCard({ children, className, intensity = 4 }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node || event.pointerType !== 'mouse' || document.documentElement.dataset.motion === 'off') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    node.style.setProperty('--tilt-x', `${(0.5 - y) * intensity}deg`);
    node.style.setProperty('--tilt-y', `${(x - 0.5) * intensity}deg`);
    node.style.setProperty('--pointer-x', `${x * 100}%`);
    node.style.setProperty('--pointer-y', `${y * 100}%`);
  };

  const reset = () => {
    ref.current?.style.setProperty('--tilt-x', '0deg');
    ref.current?.style.setProperty('--tilt-y', '0deg');
  };

  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={reset} className={cn('nv-tilt', className)}>
      {children}
    </div>
  );
}

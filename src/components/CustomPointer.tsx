import { useEffect, useState } from 'react';

export function CustomPointer() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [hovering, setHovering] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isTouch || reduced || window.innerWidth < 1024) return;

    setEnabled(true);
    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const interactive = (e.target as HTMLElement | null)?.closest('a, button');
      setHovering(Boolean(interactive));
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  if (!enabled) return null;

  return (
    <div
      className="pointer-events-none fixed z-50 hidden -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#60a5fa]/70 transition-[width,height,background-color] duration-200 lg:block"
      style={{
        left: pos.x,
        top: pos.y,
        width: hovering ? 34 : 12,
        height: hovering ? 34 : 12,
        backgroundColor: hovering ? 'rgba(59, 130, 246, 0.16)' : 'rgba(255, 255, 255, 0.85)',
      }}
      aria-hidden="true"
    />
  );
}

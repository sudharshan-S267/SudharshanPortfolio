import { useEffect, useRef } from 'react';

export function DotCanvas({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    let mx = -9999;
    let my = -9999;
    let raf = 0;

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove, { passive: true });

    const gap = 28;
    const render = () => {
      ctx.clearRect(0, 0, w, h);
      const scrollOff = (window.scrollY * 0.15) % gap;

      for (let x = gap / 2; x < w; x += gap) {
        for (let y = gap / 2 - scrollOff; y < h; y += gap) {
          const dx = x - mx;
          const dy = y - my;
          const dist = Math.hypot(dx, dy);
          const near = !reducedMotion && dist < 170;
          const alpha = near ? 0.18 + (1 - dist / 170) * 0.65 : 0.11;
          ctx.fillStyle = near
            ? `rgba(255, 36, 26, ${alpha.toFixed(2)})`
            : `rgba(245, 242, 242, ${alpha.toFixed(2)})`;
          const r = near ? 1.6 : 1;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        raf = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen"
      style={{
        maskImage: 'radial-gradient(110% 95% at 50% 42%, #000 40%, rgba(0,0,0,0.3) 100%)',
        WebkitMaskImage: 'radial-gradient(110% 95% at 50% 42%, #000 40%, rgba(0,0,0,0.3) 100%)',
      }}
    />
  );
}

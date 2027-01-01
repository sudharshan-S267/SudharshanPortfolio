import { useEffect, useRef, useState } from 'react';
import { SKILL_GROUPS } from '../data';
import { SectionLabel } from './SectionLabel';
import { CurvedRise } from './CurvedRise';

type BallTone = 'black' | 'blue' | 'white';

interface Ball {
  id: string;
  label: string;
  tone: BallTone;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export function SkillsPhysics() {
  const arenaRef = useRef<HTMLDivElement>(null);
  const ballElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const ballsRef = useRef<Ball[]>([]);
  const [initialized, setInitialized] = useState(false);

  const flatSkills = SKILL_GROUPS.flatMap((grp, gIdx) =>
    grp.items.map((name) => ({
      name,
      tone: (gIdx % 3 === 0 ? 'black' : gIdx % 3 === 1 ? 'blue' : 'white') as BallTone,
    }))
  );

  // Real 60Hz Fixed-Step 2D Physics Solver (gravity, wall bounce, 6-iter collision, cursor push & drag)
  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = arena.clientWidth || 900;
    const height = arena.clientHeight || 460;
    const isPhone = window.innerWidth < 768;

    ballsRef.current = flatSkills.map((s, idx) => {
      const r = isPhone ? Math.max(28, Math.min(40, 22 + s.name.length * 1.1)) : Math.max(34, Math.min(54, 24 + s.name.length * 1.4));
      return {
        id: `${s.name}-${idx}`,
        label: s.name,
        tone: s.tone,
        x: ((idx % 7) + 1) * (width / 8) + (Math.random() - 0.5) * 24,
        y: prefersReduced ? height - r - Math.floor(idx / 7) * (r * 1.7) - 10 : -80 - Math.floor(idx / 6) * 95,
        vx: (Math.random() - 0.5) * 2.5,
        vy: 0,
        r,
      };
    });
    setInitialized(true);

    if (prefersReduced) {
      ballsRef.current.forEach((b, i) => {
        const el = ballElsRef.current[i];
        if (el) el.style.transform = `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0)`;
      });
      return;
    }

    let inView = false;
    let draggedIdx: number | null = null;
    let pointerX = -9999;
    let pointerY = -9999;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let raf = 0;
    let accumulator = 0;
    let lastTime = performance.now();

    const obs = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
    });
    obs.observe(arena);

    const getLocal = (clientX: number, clientY: number) => {
      const rect = arena.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    };

    const onPointerDown = (e: PointerEvent) => {
      const { x, y } = getLocal(e.clientX, e.clientY);
      pointerX = x;
      pointerY = y;
      lastPointerX = x;
      lastPointerY = y;
      const balls = ballsRef.current;
      for (let i = balls.length - 1; i >= 0; i--) {
        if (Math.hypot(x - balls[i].x, y - balls[i].y) <= balls[i].r) {
          draggedIdx = i;
          arena.setPointerCapture(e.pointerId);
          break;
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const { x, y } = getLocal(e.clientX, e.clientY);
      lastPointerX = pointerX;
      lastPointerY = pointerY;
      pointerX = x;
      pointerY = y;

      if (draggedIdx !== null) {
        const b = ballsRef.current[draggedIdx];
        if (b) {
          b.x = x;
          b.y = y;
          b.vx = (x - lastPointerX) * 0.65;
          b.vy = (y - lastPointerY) * 0.65;
        }
      }
    };

    const onPointerUp = () => {
      draggedIdx = null;
    };

    arena.addEventListener('pointerdown', onPointerDown);
    arena.addEventListener('pointermove', onPointerMove);
    arena.addEventListener('pointerup', onPointerUp);
    arena.addEventListener('pointerleave', () => {
      pointerX = -9999;
      pointerY = -9999;
      draggedIdx = null;
    });

    const step = () => {
      const W = arena.clientWidth || width;
      const H = arena.clientHeight || height;
      const balls = ballsRef.current;
      const gravity = 0.42;
      const bounce = 0.55;
      const friction = 0.992;

      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        if (i === draggedIdx) continue;

        b.vy += gravity;
        b.vx *= friction;
        b.vy *= friction;

        // Cursor repulsion push
        const dxP = b.x - pointerX;
        const dyP = b.y - pointerY;
        const distP = Math.hypot(dxP, dyP);
        if (distP < b.r + 48 && distP > 1) {
          const push = (b.r + 48 - distP) * 0.09;
          b.vx += (dxP / distP) * push;
          b.vy += (dyP / distP) * push;
        }

        b.x += b.vx;
        b.y += b.vy;

        // Walls & Floor
        if (b.x - b.r < 0) {
          b.x = b.r;
          b.vx = Math.abs(b.vx) * bounce;
        } else if (b.x + b.r > W) {
          b.x = W - b.r;
          b.vx = -Math.abs(b.vx) * bounce;
        }
        if (b.y + b.r > H) {
          b.y = H - b.r;
          b.vy = -Math.abs(b.vy) * bounce;
          b.vx *= 0.95;
        }
      }

      // 6 iterations circle-to-circle collision solver
      for (let iter = 0; iter < 6; iter++) {
        for (let i = 0; i < balls.length; i++) {
          for (let j = i + 1; j < balls.length; j++) {
            const a = balls[i];
            const b = balls[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            const minDist = a.r + b.r + 2;
            if (dist < minDist && dist > 0.01) {
              const overlap = (minDist - dist) * 0.5;
              const nx = dx / dist;
              const ny = dy / dist;
              if (i !== draggedIdx) {
                a.x -= nx * overlap;
                a.y -= ny * overlap;
              }
              if (j !== draggedIdx) {
                b.x += nx * overlap;
                b.y += ny * overlap;
              }
              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const velAlongNormal = rvx * nx + rvy * ny;
              if (velAlongNormal < 0) {
                const impulse = -(1 + bounce) * velAlongNormal * 0.5;
                if (i !== draggedIdx) {
                  a.vx -= impulse * nx;
                  a.vy -= impulse * ny;
                }
                if (j !== draggedIdx) {
                  b.vx += impulse * nx;
                  b.vy += impulse * ny;
                }
              }
            }
          }
        }
      }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!inView) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      accumulator += dt;
      const fixed = 1 / 60;
      while (accumulator >= fixed) {
        step();
        accumulator -= fixed;
      }

      const balls = ballsRef.current;
      for (let i = 0; i < balls.length; i++) {
        const el = ballElsRef.current[i];
        const b = balls[i];
        if (el) {
          el.style.transform = `translate3d(${(b.x - b.r).toFixed(1)}px, ${(b.y - b.r).toFixed(1)}px, 0)`;
        }
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      arena.removeEventListener('pointerdown', onPointerDown);
      arena.removeEventListener('pointermove', onPointerMove);
      arena.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  return (
    <>
      <CurvedRise fill="#ffffff" underBg="#0a0b0f" />

      {/* 5. SKILLS PHYSICS BALL PIT (White #ffffff) */}
      <section
        id="skills"
        className="relative bg-[#ffffff] px-6 py-20 text-[#07080c] md:px-10 md:py-28"
      >
        <div className="mx-auto max-w-[1360px]">
          <SectionLabel label="SKILLS" darkText rightText="05 / 08" />

          <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="font-serif-ed text-4xl font-normal text-[#07080c] sm:text-6xl">
                The stack, <em className="italic text-[#2f66b8]">in your hands</em>
              </h2>
              <p className="font-space-mono mt-2 text-[11px] uppercase tracking-[0.2em] text-[#07080c]/60">
                PUSH THEM AROUND, OR PICK ONE UP
              </p>
            </div>

            {/* 3-Tone Legend */}
            <div className="font-space-mono flex flex-wrap gap-4 text-[10px] uppercase tracking-wider">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#07080c]" /> Languages / Core
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#84afe5]" /> Web &amp; Data
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full border border-black/30 bg-white" /> AI &amp; Tools
              </span>
            </div>
          </div>

          {/* Interactive 2D Physics Ball Pit */}
          <div
            ref={arenaRef}
            className="relative mt-10 h-[460px] w-full select-none overflow-hidden rounded-2xl border border-black/10 bg-[#f4f4f2] touch-none sm:h-[520px]"
          >
            {initialized &&
              ballsRef.current.map((b, i) => {
                const styleTone =
                  b.tone === 'black'
                    ? 'bg-[#07080c] text-white shadow-[inset_-4px_-6px_14px_rgba(255,255,255,0.12)]'
                    : b.tone === 'blue'
                    ? 'bg-[#84afe5] text-[#07080c] shadow-[inset_-4px_-6px_14px_rgba(255,255,255,0.38)]'
                    : 'border border-black/20 bg-white text-[#07080c] shadow-[inset_-4px_-6px_14px_rgba(0,0,0,0.06)]';

                return (
                  <div
                    key={b.id}
                    ref={(el) => {
                      ballElsRef.current[i] = el;
                    }}
                    className={`absolute flex cursor-grab items-center justify-center rounded-full px-2 text-center text-[11px] font-medium leading-tight active:cursor-grabbing ${styleTone}`}
                    style={{
                      width: `${b.r * 2}px`,
                      height: `${b.r * 2}px`,
                    }}
                  >
                    {b.label}
                  </div>
                );
              })}
          </div>
        </div>
      </section>
    </>
  );
}

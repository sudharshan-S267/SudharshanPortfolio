import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data';
import { MOTION_TOKENS } from '../tokens';

function Barcode({ height = 22 }: { height?: number }) {
  const widths = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 1, 3, 2, 1];
  let x = 0;
  return (
    <svg height={height} viewBox={`0 0 64 ${height}`} className="opacity-90" aria-hidden="true">
      {widths.map((w, i) => {
        const rect = (
          <rect
            key={i}
            x={x}
            y={0}
            width={w}
            height={height}
            fill={i % 2 === 0 ? '#FFFFFF' : 'transparent'}
          />
        );
        x += w + 1.2;
        return rect;
      })}
    </svg>
  );
}

export function LanyardBadge() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const assemblyRef = useRef<HTMLDivElement>(null);
  const glossRef = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const assembly = assemblyRef.current;
    const wrapper = wrapperRef.current;
    if (!assembly || !wrapper) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let dropY = -120;
    let rx = -16;
    let ry = 12;
    let rz = -5;
    let vx = 0;
    let vy = 0;
    let vz = 0;
    let vDrop = 0;
    let tx = 0;
    let ty = 0;
    let tz = 0;

    let dragging = false;
    let startX = 0;
    let startY = 0;
    let grabOffsetX = 0;
    let t = 0;
    let accumulator = 0;
    let lastTime = performance.now();
    let raf = 0;

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button, a')) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      const rect = assembly.getBoundingClientRect();
      grabOffsetX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      assembly.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        const pull = MOTION_TOKENS.physics.pullRange;
        tz = Math.max(-24, Math.min(24, dx * 0.18 * pull));
        ty = Math.max(-30, Math.min(30, (dx * 0.22 + grabOffsetX * 12) * pull));
        tx = Math.max(-18, Math.min(18, -dy * 0.16 * pull));
        return;
      }

      const rect = assembly.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (window.innerWidth * 0.45);
      const dy = (e.clientY - cy) / (window.innerHeight * 0.45);

      if (Math.abs(dx) < 1.15 && Math.abs(dy) < 1.15) {
        ty = Math.max(-16, Math.min(16, dx * 15));
        tx = Math.max(-13, Math.min(13, -dy * 11));
        tz = Math.max(-7, Math.min(7, dx * 5));
      } else {
        tx = 0;
        ty = 0;
        tz = 0;
      }
    };

    const onPointerUp = () => {
      if (dragging) {
        dragging = false;
        tx = 0;
        ty = 0;
        tz = 0;
      }
    };

    const onScroll = () => {
      const sy = window.scrollY;
      const progress = Math.min(1, Math.max(0, sy / (window.innerHeight * 0.9)));
      const scale = 1 - progress * 0.22;
      const opacity = 1 - progress * 0.75;
      wrapper.style.transform = `translate3d(0, ${(progress * 44).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      wrapper.style.opacity = opacity.toFixed(3);
    };

    assembly.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('scroll', onScroll, { passive: true });

    const fixedStep = MOTION_TOKENS.physics.fixedStep;
    const damp = 1 - MOTION_TOKENS.physics.damping * 0.18;

    const stepPhysics = () => {
      t += fixedStep;
      const ambientZ = dragging ? 0 : Math.sin(t * 1.4) * 1.8;
      const ambientY = dragging ? 0 : Math.cos(t * 0.95) * 2.8;

      const k = 0.045;
      vDrop = (vDrop + (0 - dropY) * 0.06) * 0.88;
      dropY += vDrop;

      vx = (vx + (tx - rx) * k) * damp;
      vy = (vy + (ty + ambientY - ry) * k) * damp;
      vz = (vz + (tz + ambientZ - rz) * k) * damp;

      rx += vx;
      ry += vy;
      rz += vz;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      accumulator += dt;
      while (accumulator >= fixedStep) {
        stepPhysics();
        accumulator -= fixedStep;
      }

      assembly.style.transform = `translate3d(0, ${dropY.toFixed(1)}px, 0) perspective(1150px) rotateZ(${rz.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;

      if (glossRef.current) {
        glossRef.current.style.transform = `translate(${(ry * 2.2).toFixed(1)}px, ${(rx * 2.2).toFixed(1)}px) rotate(-50deg)`;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      assembly.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="relative flex flex-col items-center select-none"
      style={{ perspective: '1250px' }}
    >
      {/* Blue Back-Glow Aura */}
      <div className="pointer-events-none absolute top-24 h-72 w-72 rounded-full bg-[#3b82f6]/35 blur-3xl" />

      <div
        ref={assemblyRef}
        className="relative flex cursor-grab flex-col items-center active:cursor-grabbing"
        style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
        data-cursor="DRAG"
      >
        {/* Woven Blue Lanyard Strap */}
        <div
          className="-mt-24 flex h-36 w-8 items-end justify-center overflow-hidden border-x border-black/40 pb-3 shadow-inner"
          style={{
            background:
              'repeating-linear-gradient(0deg, #3b82f6 0px, #3b82f6 2px, #1e40af 2px, #1e40af 4px)',
            boxShadow: 'inset 3px 0 8px rgba(0,0,0,0.45), inset -3px 0 8px rgba(0,0,0,0.45)',
          }}
        >
          <span className="font-mono text-[8px] font-bold tracking-[0.22em] text-white/95 [writing-mode:vertical-rl]">
            SUDHARSHAN S · KPRIET
          </span>
        </div>

        {/* Gunmetal Hardware */}
        <div className="h-3.5 w-10 rounded-sm border border-neutral-600 bg-gradient-to-b from-neutral-500 via-neutral-700 to-neutral-900 shadow-lg" />
        <div className="-mt-0.5 h-3.5 w-4 rounded-b-full border-2 border-t-0 border-neutral-400" />

        {/* 0.72:1 Portrait Card (~304 x 422 px) */}
        <div className="-mt-1.5 h-[422px] w-[304px] [perspective:1200px]">
          <div
            className="relative h-full w-full transition-transform duration-700"
            style={{
              transformStyle: 'preserve-3d',
              transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              transitionTimingFunction: MOTION_TOKENS.easeOut,
            }}
          >
            {/* FRONT FACE */}
            <div
              className="absolute inset-0 flex flex-col justify-between overflow-hidden border border-white/20 p-5 text-white shadow-[0_32px_70px_rgba(0,0,0,0.8),0_0_45px_rgba(59,130,246,0.28)]"
              style={{
                borderRadius: '22px',
                backfaceVisibility: 'hidden',
                pointerEvents: flipped ? 'none' : 'auto',
                background:
                  'radial-gradient(circle at 82% 16%, rgba(59,130,246,0.85) 0%, rgba(30,64,175,0.68) 38%, #0b1730 72%, #050b18 100%)',
              }}
            >
              {/* Glossy -50deg Directional Sheen */}
              <div
                ref={glossRef}
                className="pointer-events-none absolute -inset-1/2 opacity-45 mix-blend-screen"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 34%, rgba(255,255,255,0.45) 50%, rgba(96,165,250,0.35) 56%, transparent 68%)',
                }}
              />

              {/* Punched Eyelet */}
              <div className="absolute left-1/2 top-2.5 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-neutral-500 bg-[#070506]" />

              {/* Header */}
              <div className="relative z-10 mt-2 flex items-center justify-between font-mono text-[10px] tracking-wider text-white/90">
                <span>KPRIET · 25CS267</span>
                <div className="flex items-center gap-2">
                  <span>2026</span>
                  <button
                    type="button"
                    onClick={() => setFlipped(true)}
                    className="rounded-full border border-white/30 bg-black/40 px-2.5 py-0.5 text-[9px] font-semibold uppercase hover:border-[#3b82f6] hover:bg-[#3b82f6]"
                    aria-label="Flip ID card to back"
                  >
                    Flip ↻
                  </button>
                </div>
              </div>

              {/* Studio Crimson Portrait Showcase */}
              <div
                className="relative z-10 mx-auto my-2 h-[196px] w-full overflow-hidden rounded-2xl border border-white/20 shadow-[0_12px_30px_rgba(0,0,0,0.65)]"
                style={{
                  background:
                    'radial-gradient(circle at 50% 42%, rgba(59,130,246,0.75) 0%, rgba(30,64,175,0.75) 52%, #071126 100%)',
                }}
              >
                <div className="orbit-spin pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/35" />
                <img
                  src={`${import.meta.env.BASE_URL}me.png`}
                  alt="Sudharshan S"
                  className="relative z-10 h-full w-full scale-110 object-cover object-[50%_22%] drop-shadow-[0_12px_22px_rgba(0,0,0,0.85)]"
                  draggable={false}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-[#090607]/90 to-transparent" />
              </div>

              {/* Status Pill & Identity */}
              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3b82f6] px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-widest text-white shadow-lg">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  OPEN FOR PROJECTS
                </span>

                <h2 className="mt-2 font-sans text-2xl font-extrabold leading-tight tracking-tight text-white">
                  {PROFILE.name}
                </h2>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-blue-200">
                  AI · FULL-STACK · DATA ANALYTICS
                </p>
              </div>

              {/* Footer */}
              <div className="relative z-10 mt-2 flex items-center justify-between border-t border-dashed border-white/30 pt-2.5">
                <span className="rounded bg-[#3b82f6]/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white border border-[#3b82f6]/50">
                  CGPA <span className="text-[#93c5fd]">{PROFILE.cgpa}</span> / 10
                </span>
                <Barcode height={20} />
              </div>
            </div>

            {/* BACK FACE */}
            <div
              className="absolute inset-0 flex flex-col justify-between overflow-hidden border border-white/20 p-5 text-center text-white shadow-[0_32px_70px_rgba(0,0,0,0.8)]"
              style={{
                borderRadius: '22px',
                backfaceVisibility: 'hidden',
                pointerEvents: flipped ? 'auto' : 'none',
                transform: 'rotateY(180deg)',
                background:
                  'radial-gradient(circle at 20% 80%, rgba(59,130,246,0.68) 0%, rgba(30,64,175,0.55) 45%, #050b18 100%)',
              }}
            >
              <div className="absolute left-1/2 top-2.5 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-neutral-500 bg-[#070506]" />

              <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-white/85">
                <span>ID // SPEC</span>
                <button
                  type="button"
                  onClick={() => setFlipped(false)}
                  className="rounded-full border border-white/30 bg-black/40 px-2.5 py-0.5 text-[9px] uppercase hover:border-[#3b82f6]"
                >
                  Photo ↻
                </button>
              </div>

              <div className="space-y-4">
                <div className="font-sans text-xl font-extrabold text-blue-100">{PROFILE.name}</div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-blue-300">
                  B.E. CSE · KPRIET · CLASS OF 2029
                </div>
                <div className="space-y-2.5 rounded-xl border border-white/15 bg-black/45 p-3.5 text-left font-mono text-[11px] text-neutral-200">
                  <div>
                    <div className="text-[9px] uppercase tracking-widest text-blue-300">EMAIL</div>
                    <a href={`mailto:${PROFILE.email}`} className="text-white hover:text-[#60a5fa]">
                      {PROFILE.email}
                    </a>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase tracking-widest text-blue-300">GITHUB</div>
                    <a href={PROFILE.github} target="_blank" rel="noreferrer" className="text-white hover:text-[#60a5fa]">
                      github.com/sudharshan-S267 ↗
                    </a>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase tracking-widest text-blue-300">LINKEDIN</div>
                    <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="text-white hover:text-[#60a5fa]">
                      in/sudharshan-s-3197b03a7 ↗
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center gap-2 border-t border-dashed border-white/30 pt-3">
                <Barcode height={26} />
                <span className="font-mono text-[9px] uppercase tracking-widest text-white/75">
                  TIRUPPUR, TAMIL NADU · © 2026
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <span className="mt-3 rounded-full border border-blue-400/30 bg-blue-950/35 px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest text-blue-200 backdrop-blur">
        Drag to swing in 3D · Click Flip
      </span>
    </div>
  );
}

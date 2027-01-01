import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PROJECTS, ProjectItem } from '../data';
import { SectionLabel } from './SectionLabel';
import { CurvedRise } from './CurvedRise';

export function WorkStudio() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightbox, setLightbox] = useState<ProjectItem | null>(null);
  const active = PROJECTS[activeIdx];

  const prev = () => setActiveIdx((i) => (i - 1 + PROJECTS.length) % PROJECTS.length);
  const next = () => setActiveIdx((i) => (i + 1) % PROJECTS.length);

  return (
    <>
      <CurvedRise fill="#07080c" underBg="#84afe5" />

      {/* 3. WORK, THE STUDIO (Black, Curved 3D Reel + Glossy Floor Reflection) */}
      <section
        id="work"
        className="relative overflow-hidden bg-[#07080c] px-6 py-24 text-[#f4f4f2] md:px-10 md:py-32"
      >
        {/* Soft studio blue glow */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4f88d8]/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-[1360px]">
          <SectionLabel label="SELECTED WORK" rightText="NOW SCREENING" />

          <div className="mt-8 flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-serif-ed text-4xl font-normal text-white sm:text-6xl">
              Curved Studio <em className="italic text-[#84afe5]">Showcase</em>
            </h2>
            <div className="font-serif-ed text-4xl text-[#84afe5] sm:text-6xl">
              {String(activeIdx + 1).padStart(2, '0')}{' '}
              <span className="text-xl text-[#9a9ca3]">/ {PROJECTS.length}</span>
            </div>
          </div>

          {/* 3D Curved Film Reel */}
          <div
            className="relative mt-14 flex h-[360px] items-center justify-center overflow-hidden sm:h-[420px]"
            style={{ perspective: '1300px' }}
          >
            {PROJECTS.map((proj, idx) => {
              let offset = idx - activeIdx;
              if (offset > PROJECTS.length / 2) offset -= PROJECTS.length;
              if (offset < -PROJECTS.length / 2) offset += PROJECTS.length;
              const abs = Math.abs(offset);
              if (abs > 2) return null;

              const tx = offset * 340;
              const tz = -abs * 140;
              const ry = offset * -24;
              const opacity = abs === 0 ? 1 : abs === 1 ? 0.55 : 0.2;

              return (
                <div
                  key={proj.id}
                  onClick={() => (abs === 0 ? setLightbox(proj) : setActiveIdx(idx))}
                  className="group absolute w-[88%] max-w-[540px] cursor-pointer transition-all duration-500"
                  style={{
                    transform: `translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg)`,
                    opacity,
                    zIndex: 10 - abs,
                    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <div className="aspect-video overflow-hidden rounded-lg border border-white/15 bg-[#11141b] shadow-2xl">
                    <img
                      src={proj.image}
                      alt={proj.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  {/* Mirrored Glossy Floor Reflection */}
                  <div
                    className="pointer-events-none mt-1 h-14 overflow-hidden opacity-25 blur-[2px]"
                    style={{
                      transform: 'scaleY(-1)',
                      maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)',
                      WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)',
                    }}
                    aria-hidden="true"
                  >
                    <img src={proj.image} alt="" className="h-32 w-full object-cover" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Caption + Controls */}
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-6">
            <div className="max-w-xl">
              <div className="font-space-mono text-[11px] uppercase tracking-[0.2em] text-[#84afe5]">
                {active.category} · {active.status}
              </div>
              <h3 className="font-serif-ed mt-1 text-3xl text-white">{active.title}</h3>
              <p className="mt-1.5 text-sm text-[#9a9ca3]">{active.shortDesc}</p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={prev}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white hover:border-[#84afe5] hover:text-[#84afe5]"
                aria-label="Previous project"
              >
                ←
              </button>
              <button
                type="button"
                onClick={next}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white hover:border-[#84afe5] hover:text-[#84afe5]"
                aria-label="Next project"
              >
                →
              </button>
              <button
                type="button"
                onClick={() => setLightbox(active)}
                className="rounded-full bg-[#84afe5] px-5 py-2.5 font-space-mono text-[11px] font-bold uppercase tracking-wider text-[#07080c] transition-opacity hover:opacity-90"
              >
                Watch full screen ↗
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Player */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl rounded-xl border border-white/15 bg-[#11141b] p-6 text-[#f4f4f2]"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="font-space-mono text-[10px] uppercase tracking-[0.2em] text-[#84afe5]">
                    {lightbox.role} · {lightbox.status}
                  </span>
                  <h3 className="font-serif-ed mt-1 text-2xl">{lightbox.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="rounded-full border border-white/20 px-3 py-1 font-space-mono text-xs"
                >
                  CLOSE ×
                </button>
              </div>
              <div className="mt-4 aspect-video overflow-hidden rounded-lg border border-white/10">
                <img src={lightbox.image} alt={lightbox.title} className="h-full w-full object-cover" />
              </div>
              <p className="mt-4 text-sm text-[#9a9ca3]">{lightbox.shortDesc}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                {lightbox.github && (
                  <a
                    href={lightbox.github}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full bg-[#84afe5] px-4 py-2 font-space-mono text-[11px] font-bold uppercase text-[#07080c]"
                  >
                    GitHub ↗
                  </a>
                )}
                {lightbox.demo && (
                  <a
                    href={lightbox.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-white/25 px-4 py-2 font-space-mono text-[11px] uppercase text-white"
                  >
                    Live Demo ↗
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'framer-motion';
import { PROJECTS, ProjectItem } from '../data';

gsap.registerPlugin(ScrollTrigger);

export function ProjectsRail() {
  const mainProjects = PROJECTS.filter((p) => p.category !== 'More Build');
  const deckProjects = PROJECTS.filter((p) => p.category === 'More Build');

  const railSectionRef = useRef<HTMLElement>(null);
  const railTrackRef = useRef<HTMLDivElement>(null);
  const [railPct, setRailPct] = useState(0);
  const [deckIdx, setDeckIdx] = useState(0);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [activeCase, setActiveCase] = useState<ProjectItem | null>(null);
  const dragStartRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const sec = railSectionRef.current;
    const track = railTrackRef.current;
    if (!sec || !track) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || window.innerWidth < 1024) return;

    const ctx = gsap.context(() => {
      const dist = Math.max(track.scrollWidth - window.innerWidth + 120, 400);
      gsap.to(track, {
        x: -dist,
        ease: 'none',
        scrollTrigger: {
          trigger: sec,
          start: 'top top',
          end: `+=${dist}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
          onUpdate: (self) => setRailPct(Math.round(self.progress * 100)),
        },
      });
    }, sec);

    return () => ctx.revert();
  }, []);

  const nextDeck = () => setDeckIdx((i) => (i + 1) % deckProjects.length);
  const prevDeck = () => setDeckIdx((i) => (i - 1 + deckProjects.length) % deckProjects.length);

  const onDeckPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onDeckPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setDragOffset({
      x: e.clientX - dragStartRef.current.x,
      y: (e.clientY - dragStartRef.current.y) * 0.25,
    });
  };

  const onDeckPointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (dragOffset.x < -60) nextDeck();
    else if (dragOffset.x > 60) prevDeck();
    setDragOffset({ x: 0, y: 0 });
  };

  return (
    <>
      {/* SELECTED PROJECTS HORIZONTAL RAIL (sruthikshaileshr style) */}
      <section
        id="projects"
        ref={railSectionRef}
        className="relative z-10 overflow-hidden border-t border-white/10 py-20 md:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-widest text-[#8a8183]">
                <span className="eyebrow-dot" />
                SELECTED PROJECTS
              </div>
              <h2 className="font-display mt-3 text-4xl text-white sm:text-6xl">
                THINGS I’VE BUILT.
              </h2>
            </div>
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#ff241a]">
              0{mainProjects.length} / PROJECTS
            </span>
          </div>
        </div>

        {/* Horizontal Track on Desktop / 2-Col Grid on Mobile */}
        <div
          ref={railTrackRef}
          className="mx-auto mt-10 grid max-w-[1440px] grid-cols-1 gap-8 px-6 md:grid-cols-2 lg:flex lg:max-w-none lg:gap-10 lg:px-10"
        >
          {mainProjects.map((proj) => (
            <article
              key={proj.id}
              className="group flex w-full shrink-0 flex-col justify-between border border-white/10 bg-[#0b090b] p-5 transition-colors duration-300 hover:border-[#ff241a] lg:w-[460px]"
            >
              <div>
                <div
                  onClick={() => setActiveCase(proj)}
                  className="li-frame aspect-video w-full cursor-pointer border border-white/10 transition-transform duration-300 group-hover:-translate-y-1"
                >
                  <img
                    src={proj.image}
                    alt={proj.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="li-veil" />
                  <div className="li-sweep" />
                </div>

                <div className="mt-5 flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-wider">
                  <span className="text-[#8a8183]">{proj.year} · {proj.role}</span>
                  <span className="text-[#ff241a]">{proj.status}</span>
                </div>

                <h3
                  onClick={() => setActiveCase(proj)}
                  className="mt-2 cursor-pointer font-sans text-2xl font-semibold text-white transition-colors group-hover:text-[#ff241a]"
                >
                  {proj.title}
                </h3>

                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#8a8183]">
                  {proj.shortDesc}
                </p>
              </div>

              <div className="mt-6 space-y-4 border-t border-white/10 pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {proj.tags.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/15 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#f5f2f2]/85"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-5 font-mono-tech text-[11px] uppercase tracking-wider">
                  <button
                    type="button"
                    onClick={() => setActiveCase(proj)}
                    className="text-white transition-colors hover:text-[#ff241a]"
                  >
                    CASE STUDY ↗
                  </button>
                  {proj.github && (
                    <a
                      href={proj.github}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#8a8183] transition-colors hover:text-white"
                    >
                      GITHUB ↗
                    </a>
                  )}
                  {proj.demo && (
                    <a
                      href={proj.demo}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#ff241a] hover:underline"
                    >
                      LIVE ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom Rail Progress Bar */}
        <div className="mx-auto mt-10 max-w-[1440px] px-6 md:px-10">
          <div className="relative h-[1px] w-full bg-white/15">
            <div
              className="absolute left-0 top-0 h-[2px] -translate-y-[0.5px] bg-[#ff241a] shadow-[0_0_12px_rgba(255,36,26,0.85)]"
              style={{ width: `${Math.max(8, railPct)}%` }}
            />
          </div>
          <div className="mt-3 flex justify-between font-mono-tech text-[10px] uppercase tracking-widest text-[#8a8183]">
            <span>SCROLL TO EXPLORE</span>
            <span>{String(railPct).padStart(2, '0')}%</span>
          </div>
        </div>
      </section>

      {/* ADDITIONAL PROJECTS 3D STACKED CARD DECK (sruthikshaileshr style) */}
      <section className="relative z-10 border-t border-white/10 px-6 py-24 md:px-10 md:py-32">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Index & Controls */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-widest text-[#8a8183]">
                <span className="eyebrow-dot" />
                MORE BUILDS &amp; EXPERIMENTS
              </div>
              <h2 className="font-display mt-3 text-4xl text-white sm:text-5xl">
                Additional Projects
              </h2>
              <p className="mt-2 text-sm text-[#8a8183]">
                Hackathon entries, Android utilities, Web Audio arcade experiments, and builds in progress.
              </p>
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10">
              {deckProjects.map((p, i) => {
                const active = i === deckIdx;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setDeckIdx(i)}
                    className={`group flex w-full items-center justify-between py-3.5 text-left transition-all ${
                      active ? 'pl-3 text-[#ff241a]' : 'text-white/75 hover:pl-3 hover:text-white'
                    }`}
                  >
                    <span className="font-sans text-base font-medium">{p.title}</span>
                    <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#8a8183]">
                      0{i + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={prevDeck}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 font-mono-tech text-sm text-white transition-colors hover:border-[#ff241a] hover:text-[#ff241a]"
                aria-label="Previous project card"
              >
                ←
              </button>
              <button
                type="button"
                onClick={nextDeck}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 font-mono-tech text-sm text-white transition-colors hover:border-[#ff241a] hover:text-[#ff241a]"
                aria-label="Next project card"
              >
                →
              </button>
              <span className="font-mono-tech text-xs text-[#8a8183]">
                0{deckIdx + 1} / 0{deckProjects.length}
              </span>
            </div>
          </div>

          {/* Right Draggable 3D Stacked Deck */}
          <div className="relative flex h-[470px] items-center justify-center lg:col-span-7" style={{ perspective: '1400px' }}>
            {deckProjects.map((proj, i) => {
              const offset = (i - deckIdx + deckProjects.length) % deckProjects.length;
              const isFront = offset === 0;
              const tx = isFront ? dragOffset.x : offset * 18;
              const ty = isFront ? dragOffset.y : offset * -10;
              const tz = -offset * 65;
              const rot = isFront ? dragOffset.x * 0.04 : offset * 2.5;
              const opacity = offset > 3 ? 0 : 1 - offset * 0.22;

              return (
                <div
                  key={proj.id}
                  onPointerDown={isFront ? onDeckPointerDown : undefined}
                  onPointerMove={isFront ? onDeckPointerMove : undefined}
                  onPointerUp={isFront ? onDeckPointerUp : undefined}
                  className={`group absolute w-full max-w-[440px] border bg-[#0b090b] p-5 shadow-[0_28px_72px_rgba(0,0,0,0.65)] transition-all ${
                    isFront
                      ? 'z-30 cursor-grab border-[#ff241a]/60 active:cursor-grabbing'
                      : 'z-10 border-white/15'
                  }`}
                  style={{
                    transform: `translate3d(${tx}px, ${ty}px, ${tz}px) rotateZ(${rot}deg)`,
                    opacity,
                    zIndex: deckProjects.length - offset,
                    transitionDuration: isDragging && isFront ? '0ms' : '450ms',
                    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <div className="li-frame aspect-video w-full border border-white/10">
                    <img src={proj.image} alt={proj.title} className="h-full w-full object-cover" draggable={false} />
                    <div className="li-veil" />
                    <div className="li-sweep" />
                  </div>
                  <div className="mt-4 flex items-center justify-between font-mono-tech text-[10px] uppercase text-[#ff241a]">
                    <span>{proj.status}</span>
                    <span className="text-[#8a8183]">{proj.year}</span>
                  </div>
                  <h3 className="mt-1 font-sans text-xl font-semibold text-white">{proj.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-xs text-[#8a8183]">{proj.shortDesc}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                    <div className="flex flex-wrap gap-1">
                      {proj.tags.slice(0, 3).map((t) => (
                        <span key={t} className="rounded-full border border-white/15 px-2 py-0.5 font-mono-tech text-[9px] text-white/80">
                          {t}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveCase(proj)}
                      className="rounded-full border border-[#ff241a]/50 px-3 py-1 font-mono-tech text-[10px] uppercase text-white hover:bg-[#ff241a]"
                    >
                      Open details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FULL-SCREEN CASE STUDY OVERLAY (.pdetail style) */}
      <AnimatePresence>
        {activeCase && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] overflow-y-auto bg-[#050507]/95 p-6 backdrop-blur-md md:p-12"
          >
            <div className="mx-auto max-w-[1200px]">
              <div className="flex items-center justify-between border-b border-white/15 pb-5 font-mono-tech text-xs uppercase tracking-widest">
                <button
                  type="button"
                  onClick={() => setActiveCase(null)}
                  className="text-white hover:text-[#ff241a]"
                >
                  ← ALL PROJECTS
                </button>
                <span className="text-[#8a8183]">{activeCase.index} / {PROJECTS.length}</span>
                <button
                  type="button"
                  onClick={() => setActiveCase(null)}
                  className="border border-white/20 px-3 py-1 text-white hover:border-[#ff241a]"
                >
                  ✕
                </button>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
                <aside className="space-y-6 lg:sticky lg:top-10 lg:col-span-4 lg:self-start">
                  <div>
                    <span className="rounded-full border border-[#ff241a]/50 bg-[#ff241a]/15 px-3 py-1 font-mono-tech text-[10px] uppercase text-[#ff241a]">
                      {activeCase.status}
                    </span>
                    <h3 className="font-display mt-4 text-4xl text-white md:text-5xl">
                      {activeCase.title}
                    </h3>
                    <p className="mt-2 font-mono-tech text-xs text-[#8a8183]">
                      {activeCase.role} · {activeCase.year}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {activeCase.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-white/15 px-2.5 py-1 font-mono-tech text-[10px] text-white"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2 font-mono-tech text-xs uppercase">
                    {activeCase.github && (
                      <a
                        href={activeCase.github}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-[#ff241a] px-4 py-2 text-white"
                      >
                        GITHUB ↗
                      </a>
                    )}
                    {activeCase.demo && (
                      <a
                        href={activeCase.demo}
                        target="_blank"
                        rel="noreferrer"
                        className="border border-white/25 px-4 py-2 text-white hover:border-[#ff241a]"
                      >
                        LIVE DEMO ↗
                      </a>
                    )}
                  </div>
                </aside>

                <div className="space-y-8 lg:col-span-8">
                  <div className="aspect-video overflow-hidden border border-white/15 bg-[#0b090b]">
                    <img src={activeCase.image} alt={activeCase.title} className="h-full w-full object-cover" />
                  </div>

                  <div className="space-y-6 border-t border-white/10 pt-6">
                    <div>
                      <div className="font-mono-tech text-[10px] uppercase tracking-widest text-[#ff241a]">
                        OVERVIEW
                      </div>
                      <p className="mt-2 text-base leading-relaxed text-[#f5f2f2]/85">
                        {activeCase.shortDesc}
                      </p>
                    </div>

                    <div>
                      <div className="font-mono-tech text-[10px] uppercase tracking-widest text-[#ff241a]">
                        PROBLEM SOLVED
                      </div>
                      <p className="mt-2 text-base leading-relaxed text-[#f5f2f2]/85">
                        {activeCase.problemSolved}
                      </p>
                    </div>

                    <div>
                      <div className="font-mono-tech text-[10px] uppercase tracking-widest text-[#ff241a]">
                        APPROACH &amp; HIGHLIGHTS
                      </div>
                      <div className="mt-3 divide-y divide-white/10 border-y border-white/10">
                        {activeCase.features.map((f, i) => (
                          <div key={f} className="flex gap-5 py-4 text-sm text-[#f5f2f2]/85">
                            <span className="font-mono-tech text-xs text-[#ff241a]">0{i + 1}</span>
                            <span>{f}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

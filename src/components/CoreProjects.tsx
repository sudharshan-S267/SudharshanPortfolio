import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PROJECTS } from '../data';
import { SectionLabel } from './SectionLabel';
import { CurvedRise } from './CurvedRise';

const HOOKS = [
  'Unified campus mapping & navigation awarded seed funding under Campus Innovation.',
  'Real-time multi-camera video intelligence connecting FastAPI, YOLO, ByteTrack & PostgreSQL.',
  'Satellite wildfire early-warning prototype analyzing live NASA FIRMS thermal telemetry.',
];

export function CoreProjects() {
  const top3 = PROJECTS.slice(0, 3);
  const [projIdx, setProjIdx] = useState(0);
  const [beatIdx, setBeatIdx] = useState(0);

  const proj = top3[projIdx];
  const beats = [
    { label: 'THE PROBLEM', text: proj.problemSolved },
    { label: 'WHAT I BUILT', text: proj.shortDesc },
    { label: 'THE RESULT', text: proj.features.join(' · ') },
  ];

  const selectProject = (i: number) => {
    setProjIdx(i);
    setBeatIdx(0);
  };

  return (
    <>
      <CurvedRise fill="#0a0b0f" underBg="#07080c" />

      {/* 4. CORE PROJECTS (Black #0a0b0f, One at a time with Browser Mockup) */}
      <section
        id="projects"
        className="relative overflow-hidden bg-[#0a0b0f] px-6 py-24 text-[#f4f4f2] md:px-10 md:py-32"
      >
        <div className="mx-auto max-w-[1360px]">
          <SectionLabel label="CORE PROJECTS" rightText={`0${projIdx + 1} / 0${top3.length}`} />

          <div className="mt-14 grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
            {/* Left Narrative (No lines, borders or boxes) */}
            <AnimatePresence mode="wait">
              <motion.div
                key={proj.id}
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -24, opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6 lg:col-span-6"
              >
                <div className="font-space-mono text-[11px] uppercase tracking-[0.2em] text-[#84afe5]">
                  {proj.role} · {proj.status}
                </div>

                <h2
                  className="font-serif-ed text-5xl font-normal leading-[0.98] sm:text-7xl lg:text-[78px]"
                  style={{
                    background: 'linear-gradient(120deg, #ffffff 15%, #a3c4f1 85%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {proj.title}
                </h2>

                <p className="font-serif-ed text-xl italic text-[#84afe5] sm:text-2xl">
                  {HOOKS[projIdx]}
                </p>

                {/* 3 Story Beats */}
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-2">
                    {beats.map((b, i) => (
                      <button
                        key={b.label}
                        type="button"
                        onClick={() => setBeatIdx(i)}
                        aria-label={b.label}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          i === beatIdx ? 'w-8 bg-[#84afe5]' : 'w-2 bg-white/25 hover:bg-white/50'
                        }`}
                      />
                    ))}
                    <span className="font-space-mono ml-3 text-[10px] uppercase tracking-[0.2em] text-[#84afe5]">
                      {beats[beatIdx].label}
                    </span>
                  </div>

                  <p className="min-h-[84px] text-lg leading-relaxed text-[#f4f4f2]/90">
                    {beats[beatIdx].text}
                  </p>
                </div>

                {/* Mono Stack */}
                <div className="font-space-mono text-[11px] uppercase tracking-[0.16em] text-[#9a9ca3]">
                  {proj.tags.join('  ·  ')}
                </div>

                {/* White Pill CTA with round blue arrow */}
                {proj.github && (
                  <div className="pt-2">
                    <a
                      href={proj.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-3 rounded-full bg-white py-2 pl-5 pr-2 font-serif-ed text-base font-medium text-[#07080c] transition-transform hover:-translate-y-0.5"
                    >
                      <span>View on GitHub</span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#84afe5] font-sans text-sm text-[#07080c]">
                        ↗
                      </span>
                    </a>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Right: White Browser Window Mockup with Blue Underglow */}
            <div className="relative lg:col-span-6">
              <div
                className="pointer-events-none absolute -bottom-10 left-1/2 h-40 w-4/5 -translate-x-1/2 rounded-full bg-[#4f88d8]/35 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-2xl bg-white text-[#07080c] shadow-2xl">
                {/* Browser Chrome */}
                <div className="flex items-center justify-between border-b border-black/10 bg-[#f4f4f2] px-4 py-3">
                  <div className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-black/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-black/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-black/20" />
                  </div>
                  <div className="font-space-mono rounded-full bg-white px-4 py-1 text-[10px] text-[#07080c]/70 shadow-sm">
                    sudharshan.dev/{proj.id}
                  </div>
                  <span className="font-space-mono text-[10px] text-[#2f66b8]">
                    BEAT 0{beatIdx + 1}
                  </span>
                </div>

                {/* Live Interactive Mock Screen matching Beat & Project */}
                <div className="p-6">
                  <div className="aspect-video overflow-hidden rounded-xl border border-black/10 bg-[#07080c]">
                    <img
                      src={proj.image}
                      alt={proj.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    {proj.features.slice(0, 3).map((f, idx) => (
                      <div
                        key={f}
                        onClick={() => setBeatIdx(idx)}
                        className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                          idx === beatIdx
                            ? 'border-[#4f88d8] bg-[#84afe5]/20'
                            : 'border-black/10 bg-[#f4f4f2]'
                        }`}
                      >
                        <div className="font-space-mono text-[9px] font-bold text-[#2f66b8]">
                          0{idx + 1}
                        </div>
                        <div className="mt-1 line-clamp-2 text-[11px] font-medium text-[#07080c]">
                          {f}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Clickable Mono Project Tabs */}
          <div className="mt-16 flex flex-wrap items-center justify-center gap-6 border-t border-white/10 pt-8 md:gap-12">
            {top3.map((p, idx) => {
              const active = idx === projIdx;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectProject(idx)}
                  className={`font-space-mono flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] transition-colors ${
                    active ? 'text-white' : 'text-[#9a9ca3] hover:text-white'
                  }`}
                >
                  <span className={active ? 'text-[#84afe5]' : 'text-[#9a9ca3]/60'}>
                    0{idx + 1}
                  </span>
                  <span>{p.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

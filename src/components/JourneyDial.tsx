import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { INTERNSHIPS, LEADERSHIP } from '../data';
import { SectionLabel } from './SectionLabel';
import { CurvedRise } from './CurvedRise';

const MILESTONES = [
  {
    year: '2025',
    period: '2025 — 2029',
    title: 'B.E. Computer Science & Engineering',
    place: 'KPR Institute of Engineering and Technology, Tiruppur',
    desc: 'Maintaining a 9.43/10 CGPA alongside technical leadership in Sweet Talkerz, Speakers Corner, Quiz Club (Ignitrron), and Drama Club.',
    angle: 0,
  },
  {
    year: '2026',
    period: INTERNSHIPS[1].duration,
    title: `${INTERNSHIPS[1].role} — ${INTERNSHIPS[1].organization}`,
    place: 'Completed with certificate',
    desc: INTERNSHIPS[1].description,
    angle: 72,
  },
  {
    year: '2026',
    period: INTERNSHIPS[0].duration,
    title: `${INTERNSHIPS[0].role} — ${INTERNSHIPS[0].organization}`,
    place: INTERNSHIPS[0].highlight || 'Completed with certificate',
    desc: INTERNSHIPS[0].description,
    angle: 144,
  },
  {
    year: '2026',
    period: INTERNSHIPS[2].duration,
    title: `${INTERNSHIPS[2].role} — ${INTERNSHIPS[2].organization}`,
    place: 'Completed with certificate',
    desc: INTERNSHIPS[2].description,
    angle: 216,
  },
  {
    year: '2026',
    period: 'CAMPUS INNOVATION · LEADERSHIP',
    title: 'KPRIET WayFinder Seed Funding & Club Leadership',
    place: LEADERSHIP.map((l) => l.organization).join(' · '),
    desc: 'Awarded seed funding under Campus Innovation for KPRIET WayFinder; business plan submitted.',
    angle: 288,
  },
  {
    year: '2029',
    period: 'WHAT’S NEXT · GRADUATING 2029',
    title: 'Full-Stack, AI Systems & Engineering Internships',
    place: 'Open to Software & Analytics Roles',
    desc: 'Expanding Java, DSA, AI, ML, and scalable full-stack engineering architectures.',
    angle: 335,
  },
];

export function JourneyDial() {
  const [idx, setIdx] = useState(0);
  const active = MILESTONES[idx];
  const r = 132;
  const circ = 2 * Math.PI * r;
  const arcOffset = circ - (active.angle / 360) * circ;

  return (
    <>
      <CurvedRise fill="#84afe5" underBg="#ffffff" />

      {/* 6. JOURNEY DIAL (Blazer Blue #84afe5) */}
      <section
        id="journey"
        className="relative overflow-hidden bg-[#84afe5] px-6 py-24 text-[#07080c] md:px-10 md:py-32"
      >
        <div className="mx-auto max-w-[1360px]">
          <SectionLabel label="JOURNEY" darkText rightText={`0${idx + 1} / 0${MILESTONES.length}`} />

          <h2 className="font-serif-ed mt-10 text-4xl font-normal text-[#07080c] sm:text-6xl">
            Education and <em className="italic text-white">experience</em>
          </h2>

          <div className="mt-14 grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
            {/* Dial Ring */}
            <div className="flex flex-col items-center lg:col-span-5">
              <div className="relative flex h-[320px] w-[320px] items-center justify-center sm:h-[360px] sm:w-[360px]">
                <svg viewBox="0 0 320 320" className="h-full w-full -rotate-90">
                  {/* Outer Ring Track */}
                  <circle
                    cx="160"
                    cy="160"
                    r={r}
                    fill="none"
                    stroke="rgba(7,8,12,0.18)"
                    strokeWidth="2"
                  />
                  {/* White Progress Arc */}
                  <circle
                    cx="160"
                    cy="160"
                    r={r}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="3.5"
                    strokeDasharray={circ}
                    strokeDashoffset={arcOffset}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }}
                  />
                  {/* Quarter Ticks */}
                  {Array.from({ length: 24 }).map((_, t) => {
                    const ang = (t / 24) * 2 * Math.PI;
                    const x1 = 160 + Math.cos(ang) * (r - 10);
                    const y1 = 160 + Math.sin(ang) * (r - 10);
                    const x2 = 160 + Math.cos(ang) * r;
                    const y2 = 160 + Math.sin(ang) * r;
                    return (
                      <line
                        key={t}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="rgba(7,8,12,0.35)"
                        strokeWidth={t % 6 === 0 ? 2 : 1}
                      />
                    );
                  })}
                </svg>

                {/* Black Dial Hand */}
                <div
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[126px] w-[2px] -translate-x-1/2 origin-bottom bg-[#07080c] transition-transform duration-500"
                  style={{
                    transform: `translate(-50%, -100%) rotate(${active.angle}deg)`,
                    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <span className="absolute -left-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#07080c]" />
                </div>

                {/* Big Center Serif Year */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-space-mono text-[10px] uppercase tracking-[0.2em] text-[#07080c]/60">
                    YEAR
                  </span>
                  <span className="font-serif-ed text-6xl text-[#07080c]">
                    {active.year}
                  </span>
                </div>
              </div>

              {/* Year Ticks Selector */}
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {MILESTONES.map((m, i) => (
                  <button
                    key={m.title}
                    type="button"
                    onClick={() => setIdx(i)}
                    className={`rounded-full px-3.5 py-1.5 font-space-mono text-[10px] uppercase tracking-wider transition-colors ${
                      i === idx
                        ? 'bg-[#07080c] text-white'
                        : 'border border-[#07080c]/25 text-[#07080c] hover:bg-white/40'
                    }`}
                  >
                    0{i + 1} · {m.year}
                  </button>
                ))}
              </div>
            </div>

            {/* Milestone Detail Crossfade */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.title}
                  initial={{ y: 18, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -18, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-4 border-t border-[#07080c]/25 pt-8"
                >
                  <div className="font-space-mono text-[11px] uppercase tracking-[0.2em] text-[#07080c]/75">
                    {active.period}
                  </div>
                  <h3 className="font-serif-ed text-4xl leading-tight text-[#07080c] sm:text-5xl">
                    {active.title}
                  </h3>
                  <div className="font-space-mono text-xs font-bold uppercase tracking-wider text-white">
                    {active.place}
                  </div>
                  <p className="max-w-2xl text-base leading-relaxed text-[#07080c]/85">
                    {active.desc}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Leadership Chips Summary */}
              <div className="mt-10 border-t border-[#07080c]/20 pt-6">
                <div className="font-space-mono text-[10px] uppercase tracking-[0.2em] text-[#07080c]/70">
                  CAMPUS LEADERSHIP ROLES
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {LEADERSHIP.map((l) => (
                    <div
                      key={l.organization}
                      className="rounded-lg border border-[#07080c]/15 bg-white/30 px-4 py-3"
                    >
                      <div className="font-space-mono text-[10px] font-bold uppercase text-[#07080c]">
                        {l.role}
                      </div>
                      <div className="font-serif-ed text-lg text-[#07080c]">
                        {l.organization}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

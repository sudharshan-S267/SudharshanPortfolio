import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ACHIEVEMENTS, CERTIFICATIONS } from '../data';
import { SectionLabel } from './SectionLabel';
import { CurvedRise } from './CurvedRise';

const BIG_FIGURES = ['SEED', '1ST', '1ST', '1ST', '3RD', 'NAT', 'STATE'];

export function RecognitionSection() {
  const [achIdx, setAchIdx] = useState(0);
  const active = ACHIEVEMENTS[achIdx] || ACHIEVEMENTS[0];
  const progressPct = ((achIdx + 1) / ACHIEVEMENTS.length) * 100;

  return (
    <>
      <CurvedRise fill="#07080c" underBg="#84afe5" />

      {/* 7. RECOGNITION (Black #07080c) */}
      <section
        id="recognition"
        className="relative bg-[#07080c] px-6 py-24 text-[#f4f4f2] md:px-10 md:py-32"
      >
        <div className="mx-auto max-w-[1360px]">
          <SectionLabel label="RECOGNITION" rightText="ACHIEVEMENTS & CERTIFICATES" />

          <h2 className="font-serif-ed mt-10 text-4xl font-normal text-white sm:text-6xl">
            The numbers, and <em className="italic text-[#84afe5]">the paper</em>
          </h2>

          <div className="mt-14 grid grid-cols-1 gap-16 lg:grid-cols-12">
            {/* Left: Rolling Achievement Hero Figure */}
            <div className="flex flex-col justify-between space-y-8 lg:col-span-5">
              <div>
                <div className="font-space-mono text-[11px] uppercase tracking-[0.2em] text-[#84afe5]">
                  0{achIdx + 1} / 0{ACHIEVEMENTS.length} · ACHIEVEMENTS
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ y: 24, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -24, opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-6"
                  >
                    <div
                      className="font-serif-ed text-[18vh] font-normal leading-[0.88] tracking-tight"
                      style={{
                        background: 'linear-gradient(135deg, #ffffff 10%, #84afe5 90%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }}
                    >
                      {BIG_FIGURES[achIdx] || active.rank}
                    </div>
                    <h3 className="font-serif-ed mt-4 text-3xl text-white">
                      {active.title}
                    </h3>
                    <div className="font-space-mono mt-1 text-[11px] uppercase tracking-[0.18em] text-[#84afe5]">
                      {active.organization} · {active.rank}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#9a9ca3]">
                      {active.description}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="space-y-4">
                <div className="h-[2px] w-full bg-white/10">
                  <div
                    className="h-full bg-[#84afe5] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setAchIdx((i) => (i - 1 + ACHIEVEMENTS.length) % ACHIEVEMENTS.length)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white hover:border-[#84afe5] hover:text-[#84afe5]"
                    aria-label="Previous achievement"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => setAchIdx((i) => (i + 1) % ACHIEVEMENTS.length)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white hover:border-[#84afe5] hover:text-[#84afe5]"
                    aria-label="Next achievement"
                  >
                    →
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Line-by-line Certifications Register */}
            <div className="lg:col-span-7">
              <div className="mb-4 flex items-center justify-between font-space-mono text-[11px] uppercase tracking-[0.2em] text-[#9a9ca3]">
                <span>CERTIFICATIONS REGISTER</span>
                <span className="text-[#84afe5]">{CERTIFICATIONS.length} / {CERTIFICATIONS.length}</span>
              </div>

              <div className="divide-y divide-white/15 border-y border-white/15">
                {CERTIFICATIONS.map((cert, idx) => {
                  const isNewest = idx === 0;
                  return (
                    <div
                      key={cert.id}
                      className={`group flex flex-wrap items-center justify-between gap-4 py-3.5 transition-colors hover:bg-white/[0.03] md:px-2 ${
                        isNewest ? 'text-[#84afe5]' : 'text-[#f4f4f2]'
                      }`}
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-space-mono text-[11px] text-[#9a9ca3]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <div className="text-sm font-medium">{cert.title}</div>
                          <div className="font-space-mono text-[10px] uppercase tracking-wider text-[#9a9ca3]">
                            {cert.issuer}
                          </div>
                        </div>
                      </div>

                      {cert.pdfLink ? (
                        <a
                          href={cert.pdfLink}
                          target="_blank"
                          rel="noreferrer"
                          className="font-space-mono text-[10px] uppercase tracking-widest text-[#84afe5] hover:underline"
                        >
                          PDF ↗
                        </a>
                      ) : (
                        <span className="font-space-mono text-[10px] uppercase tracking-widest text-[#9a9ca3]">
                          Verified
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

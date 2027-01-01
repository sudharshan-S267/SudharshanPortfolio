import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CERTIFICATIONS, FAQS, PROFILE, PROJECTS, SKILL_GROUPS } from '../data';

export function NumbersAndFaq() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const totalSkills = SKILL_GROUPS.reduce((acc, g) => acc + g.items.length, 0);

  const metrics = [
    { val: String(PROFILE.cgpa), label: 'CGPA / 10', highlight: true },
    { val: String(PROJECTS.length), label: 'PROJECTS', highlight: false },
    { val: String(CERTIFICATIONS.length), label: 'CERTIFICATES', highlight: false },
    { val: String(totalSkills), label: 'SKILLS', highlight: false },
  ];

  return (
    <>
      {/* BY THE NUMBERS (sruthikshaileshr 1px bordered strip) */}
      <section id="numbers" className="relative z-10 border-t border-white/10 px-6 py-24 md:px-10 md:py-32">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-widest text-[#8a8183]">
            <span className="eyebrow-dot" />
            BY THE NUMBERS
          </div>
          <h2 className="font-display mt-3 text-4xl text-white sm:text-6xl">
            PROGRESS, MEASURED.
          </h2>

          <dl className="mt-10 grid grid-cols-2 divide-y divide-white/10 border-y border-white/10 md:grid-cols-4 md:divide-x md:divide-y-0">
            {metrics.map((m) => (
              <div
                key={m.label}
                className={`group px-4 py-8 transition-colors md:px-6 ${
                  m.highlight ? 'bg-[#ff241a]/10' : 'hover:bg-white/[0.02]'
                }`}
              >
                <dd
                  className={`font-display text-5xl tabular-nums transition-colors duration-200 sm:text-7xl ${
                    m.highlight ? 'text-[#ff241a]' : 'text-white group-hover:text-[#ff241a]'
                  }`}
                >
                  {m.val}
                </dd>
                <dt className="mt-3 font-mono-tech text-[11px] uppercase tracking-widest text-[#8a8183]">
                  {m.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* TECHNICAL STACK SUMMARY + FAQ (FUEL X typographic rows) */}
      <section id="faq" className="relative z-10 border-t border-white/10 px-6 py-24 md:px-10 md:py-32">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-widest text-[#8a8183]">
              <span className="eyebrow-dot" />
              STACK &amp; FAQ
            </div>
            <h2 className="font-display text-4xl text-white sm:text-5xl">
              CORE STACK &amp; DETAILS.
            </h2>
            <div className="space-y-4 pt-2">
              {SKILL_GROUPS.map((grp) => (
                <div key={grp.group} className="border-t border-white/10 pt-3">
                  <div className="font-mono-tech text-[10px] uppercase tracking-widest text-[#ff241a]">
                    {grp.group}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {grp.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-white/15 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#f5f2f2]/85"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="divide-y divide-white/10 border-y border-white/10 lg:col-span-7">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="font-sans text-lg font-medium text-white md:text-xl">
                      {item.q}
                    </span>
                    <span className="font-mono-tech text-xl text-[#ff241a]">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pt-3 text-sm leading-relaxed text-[#8a8183] md:text-base">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

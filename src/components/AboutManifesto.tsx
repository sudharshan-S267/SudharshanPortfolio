import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROFILE } from '../data';

gsap.registerPlugin(ScrollTrigger);

const PRINCIPLES = [
  { num: '01', title: 'Learn by building', desc: 'Shipping working prototypes from campus navigation to satellite fire telemetry.' },
  { num: '02', title: 'Question the conventional', desc: 'Replacing rigid templates with structured interfaces and real-time computer vision.' },
  { num: '03', title: 'Understand the problem first', desc: 'Translating raw multi-camera feeds and datasets into actionable clarity.' },
  { num: '04', title: 'Concept to execution', desc: 'Taking ideas from Figma wireframes and FastAPI backends to campus seed funding.' },
];

export function AboutManifesto() {
  const quoteWrapRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = quoteWrapRef.current;
    const fill = fillRef.current;
    if (!wrap || !fill) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fill.style.clipPath = 'inset(0% 0 0 0)';
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        fill,
        { clipPath: 'inset(100% 0 0 0)' },
        {
          clipPath: 'inset(0% 0 0 0)',
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 75%',
            end: 'bottom 45%',
            scrub: 0.6,
          },
        }
      );
    }, wrap);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" className="relative z-10 border-t border-white/10 px-6 py-24 md:px-10 md:py-36">
      <div className="mx-auto max-w-[1440px]">
        {/* Stage Header (02 / 05) */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 font-mono-tech text-[11px] uppercase tracking-widest">
          <span className="flex items-center gap-2.5 text-white">
            <span className="eyebrow-dot" />
            ABOUT
          </span>
          <span className="text-[#8a8183]">02 / 05</span>
        </div>

        {/* Clip-Wipe Illuminated Manifesto Statement */}
        <div ref={quoteWrapRef} className="relative my-16 max-w-6xl md:my-24">
          <div className="font-display text-4xl leading-[0.94] text-[#8a8183]/25 sm:text-6xl md:text-8xl">
            I BUILD IDEAS INTO WORKING SOLUTIONS.
          </div>
          <div
            ref={fillRef}
            aria-hidden="true"
            className="font-display pointer-events-none absolute inset-0 text-4xl leading-[0.94] text-[#f5f2f2] sm:text-6xl md:text-8xl"
            style={{ textShadow: '0 0 32px rgba(255, 36, 26, 0.28)' }}
          >
            I BUILD IDEAS INTO WORKING SOLUTIONS.
          </div>
        </div>

        {/* 12-Column Manifesto Body */}
        <div className="grid grid-cols-1 gap-14 border-t border-white/10 pt-14 lg:grid-cols-12">
          {/* Left Column: Portrait + Bio + Stack Focus */}
          <div className="space-y-8 lg:col-span-6">
            <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              <div className="relative overflow-hidden border border-white/15 bg-gradient-to-b from-[#ff241a]/25 to-[#0b090b] sm:col-span-5">
                <img
                  src={`${import.meta.env.BASE_URL}me.png`}
                  alt="Sudharshan S"
                  className="h-64 w-full object-cover object-[50%_20%]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#050507] to-transparent" />
              </div>

              <div className="space-y-4 sm:col-span-7">
                <h2 className="font-display text-3xl text-white md:text-4xl">
                  Ideas into reality.
                </h2>
                <p className="text-sm leading-relaxed text-[#f5f2f2]/80 md:text-base">
                  {PROFILE.aboutBio}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {PROFILE.languages.map((lang) => (
                <span
                  key={lang}
                  className="rounded-full border border-white/15 px-3.5 py-1 font-mono-tech text-[11px] text-[#f5f2f2]"
                >
                  {lang}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 border-t border-white/10 pt-6 sm:grid-cols-2">
              <div>
                <div className="font-mono-tech text-[10px] uppercase tracking-widest text-[#ff241a]">
                  CURRENTLY LEARNING
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {PROFILE.currentlyLearning.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/15 bg-[#0b090b] px-2.5 py-1 font-mono-tech text-[10px] text-[#f5f2f2]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="font-mono-tech text-[10px] uppercase tracking-widest text-[#ff241a]">
                  TOOLS OF INTEREST
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {PROFILE.toolsOfInterest.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full border border-[#ff241a]/35 bg-[#ff241a]/10 px-2.5 py-1 font-mono-tech text-[10px] text-white"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Numbered 01-04 Principles */}
          <div className="divide-y divide-white/10 border-y border-white/10 lg:col-span-6">
            {PRINCIPLES.map((p) => (
              <div key={p.num} className="group flex gap-6 py-6 transition-colors hover:bg-white/[0.02] md:px-3">
                <span className="font-mono-tech text-xs text-[#ff241a]">{p.num}</span>
                <div>
                  <h3 className="font-sans text-lg font-semibold text-white group-hover:text-[#ff241a] transition-colors">
                    {p.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#8a8183]">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

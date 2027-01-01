import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INTERNSHIPS, PROFILE, PROJECTS } from '../data';
import { SectionLabel } from './SectionLabel';
import { CurvedRise } from './CurvedRise';

gsap.registerPlugin(ScrollTrigger);

export function WhyDoorAndAbout() {
  const sectionRef = useRef<HTMLElement>(null);
  const archRef = useRef<HTMLDivElement>(null);
  const leftLeafRef = useRef<HTMLDivElement>(null);
  const rightLeafRef = useRef<HTMLDivElement>(null);
  const aboutInnerRef = useRef<HTMLDivElement>(null);
  const [counts, setCounts] = useState({ cgpa: 0, projects: 0, internships: 0, rank: 0 });
  const [doorOpenManual, setDoorOpenManual] = useState(false);

  // Scroll-scrubbed Arch + 3D Door Open + Count-Up Counters
  useEffect(() => {
    const sec = sectionRef.current;
    const arch = archRef.current;
    const left = leftLeafRef.current;
    const right = rightLeafRef.current;
    const inner = aboutInnerRef.current;
    if (!sec || !arch || !left || !right || !inner) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setCounts({ cgpa: PROFILE.cgpa, projects: PROJECTS.length, internships: INTERNSHIPS.length, rank: 15 });
      setDoorOpenManual(true);
      return;
    }

    const ctx = gsap.context(() => {
      // Count-up trigger
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 65%',
        once: true,
        onEnter: () => {
          const obj = { c: 0, p: 0, i: 0, r: 0 };
          gsap.to(obj, {
            c: PROFILE.cgpa,
            p: PROJECTS.length,
            i: INTERNSHIPS.length,
            r: 15,
            duration: 1.4,
            ease: 'power3.out',
            onUpdate: () =>
              setCounts({
                cgpa: Number(obj.c.toFixed(2)),
                projects: Math.round(obj.p),
                internships: Math.round(obj.i),
                rank: Math.round(obj.r),
              }),
          });
        },
      });

      // Pinned 3D door opening on scroll (desktop)
      if (window.innerWidth >= 900) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sec,
            start: 'top top',
            end: '+=1600',
            pin: true,
            scrub: 0.7,
          },
        });

        tl.to(left, { rotateY: -102, filter: 'brightness(0.45)', ease: 'none' }, 0.25)
          .to(right, { rotateY: 102, filter: 'brightness(0.45)', ease: 'none' }, 0.25)
          .to(arch, { scale: 1.04, ease: 'none' }, 0.45)
          .fromTo(inner, { opacity: 0.15, scale: 0.94 }, { opacity: 1, scale: 1, ease: 'none' }, 0.3);
      }
    }, sec);

    return () => ctx.revert();
  }, []);

  const cornerStats = [
    { label: 'ACADEMIC CGPA', value: `${counts.cgpa.toFixed(2)}`, sub: '/ 10 SCALE', pos: 'top-8 left-4 md:left-10' },
    { label: 'PROJECTS BUILT', value: `${counts.projects}+`, sub: 'WEB · AI · DATA', pos: 'top-8 right-4 md:right-10' },
    { label: 'INTERNSHIPS', value: `0${counts.internships}`, sub: 'COMPLETED', pos: 'bottom-8 left-4 md:left-10' },
    { label: 'INAMIGOS TOP', value: `#${counts.rank}`, sub: 'OF 170 INTERNS', pos: 'bottom-8 right-4 md:right-10' },
  ];

  const facts = [
    { k: 'BASED IN', v: PROFILE.location },
    { k: 'STUDYING', v: 'B.E. CSE · KPRIET' },
    { k: 'BATCH', v: 'Graduating 2029' },
    { k: 'CGPA', v: `${PROFILE.cgpa} / 10` },
    { k: 'INTERNED AT', v: 'InAmigos, ThirenX, Nxt Logic' },
    { k: 'FOCUS', v: 'Full-Stack, AI & Analytics' },
  ];

  return (
    <>
      <CurvedRise fill="#84afe5" underBg="#07080c" />

      {/* 2. WHY ME, THE DOOR & ABOUT INSIDE (Blazer Blue -> Light Surface) */}
      <section
        id="about"
        ref={sectionRef}
        className="relative overflow-hidden bg-[#84afe5] px-6 py-16 text-[#07080c] md:px-10 md:py-24"
      >
        {/* Faint 4-column grid */}
        <div
          className="pointer-events-none absolute inset-0 grid grid-cols-4 opacity-15"
          aria-hidden="true"
        >
          <div className="border-r border-[#07080c]" />
          <div className="border-r border-[#07080c]" />
          <div className="border-r border-[#07080c]" />
          <div />
        </div>

        {/* Outlined huge WHY watermark */}
        <div
          className="font-serif-ed pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none text-[28vw] font-normal leading-none tracking-tight text-transparent"
          style={{ WebkitTextStroke: '1px rgba(7,8,12,0.16)' }}
          aria-hidden="true"
        >
          WHY
        </div>

        <div className="relative z-10 mx-auto max-w-[1360px]">
          <SectionLabel label="WHY ME · THE DOOR" darkText rightText="02 / 08" />

          {/* Stage Area with 4 Corner Counters & Center Arch Door */}
          <div className="relative mt-10 flex min-h-[600px] items-center justify-center py-20 lg:py-8">
            {/* 4 Corner Counters */}
            {cornerStats.map((s) => (
              <div
                key={s.label}
                className={`hidden lg:block lg:absolute ${s.pos} z-20 max-w-[180px] border-t border-[#07080c]/30 pt-2`}
              >
                <div className="font-space-mono text-[10px] uppercase tracking-[0.2em] text-[#07080c]/75">
                  {s.label}
                </div>
                <div className="font-serif-ed mt-1 text-5xl font-normal leading-none text-[#07080c]">
                  {s.value}
                </div>
                <div className="font-space-mono mt-1 text-[10px] uppercase tracking-[0.18em] text-[#07080c]/70">
                  {s.sub}
                </div>
              </div>
            ))}

            {/* Central Arch Doorway */}
            <div
              ref={archRef}
              className="relative z-10 w-full max-w-[780px] overflow-hidden rounded-t-[390px] border border-[#07080c]/25 bg-[#f4f4f2] shadow-2xl"
              style={{ perspective: '1400px' }}
            >
              {/* Inside About Content revealed behind the 3D door leaves */}
              <div ref={aboutInnerRef} className="p-8 pt-20 sm:p-12 sm:pt-24">
                <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
                  {/* Arch Portrait Left */}
                  <div className="md:col-span-5">
                    <div className="overflow-hidden rounded-t-[160px] border border-[#07080c]/15 bg-[#84afe5]/30">
                      <img
                        src={`${import.meta.env.BASE_URL}me.png`}
                        alt="Sudharshan S"
                        className="h-72 w-full object-cover object-[50%_20%]"
                      />
                    </div>
                    <div className="font-space-mono mt-2 text-center text-[10px] uppercase tracking-[0.2em] text-[#07080c]/60">
                      SUDHARSHAN S · KPRIET
                    </div>
                  </div>

                  {/* About Copy + 6 Facts Right */}
                  <div className="space-y-5 md:col-span-7">
                    <div className="flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-[#4f88d8]" />
                      <span className="font-space-mono text-[11px] uppercase tracking-[0.2em] text-[#07080c]/70">
                        ABOUT ME
                      </span>
                    </div>

                    <h2 className="font-serif-ed text-3xl leading-[1.12] text-[#07080c] sm:text-4xl">
                      Software built with{' '}
                      <em className="italic text-[#2f66b8]">clarity and measurable impact.</em>
                    </h2>

                    <p className="text-sm leading-relaxed text-[#07080c]/75">
                      {PROFILE.aboutBio}
                    </p>

                    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#07080c]/15 pt-4">
                      {facts.map((f) => (
                        <div key={f.k}>
                          <dt className="font-space-mono text-[9px] uppercase tracking-[0.18em] text-[#07080c]/55">
                            {f.k}
                          </dt>
                          <dd className="text-xs font-medium text-[#07080c]">{f.v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>

              {/* 3D Left & Right Swinging Door Leaves */}
              <div
                ref={leftLeafRef}
                onClick={() => setDoorOpenManual(true)}
                className={`absolute bottom-0 left-0 top-0 z-20 flex w-1/2 cursor-pointer flex-col justify-end border-r border-[#07080c]/20 bg-[#8fbaf0] p-6 transition-transform duration-700 ${
                  doorOpenManual ? 'pointer-events-none -translate-x-full opacity-0' : ''
                }`}
                style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
              >
                <div className="text-right">
                  <div className="font-space-mono text-[10px] uppercase tracking-[0.2em] text-[#07080c]/70">
                    WHY ME
                  </div>
                  <div className="font-serif-ed mt-2 text-2xl text-[#07080c] sm:text-3xl">
                    Code that earns
                  </div>
                </div>
              </div>

              <div
                ref={rightLeafRef}
                onClick={() => setDoorOpenManual(true)}
                className={`absolute bottom-0 right-0 top-0 z-20 flex w-1/2 cursor-pointer flex-col justify-end bg-[#a3c4f1] p-6 transition-transform duration-700 ${
                  doorOpenManual ? 'pointer-events-none translate-x-full opacity-0' : ''
                }`}
                style={{ transformOrigin: 'right center', transformStyle: 'preserve-3d' }}
              >
                <div>
                  <div className="font-serif-ed text-2xl italic text-[#07080c] sm:text-3xl">
                    real results
                  </div>
                  <div className="font-script mt-3 text-3xl text-[#07080c]">
                    Sudharshan S
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-center gap-4">
            <span className="font-space-mono text-[11px] uppercase tracking-[0.2em] text-[#07080c]/70">
              Scroll to open the door
            </span>
            <button
              type="button"
              onClick={() => setDoorOpenManual((v) => !v)}
              className="rounded-full border border-[#07080c]/35 px-3 py-1 font-space-mono text-[10px] uppercase tracking-widest text-[#07080c] lg:hidden"
            >
              {doorOpenManual ? 'Close Door' : 'Open Door'}
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

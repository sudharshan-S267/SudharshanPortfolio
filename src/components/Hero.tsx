import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROFILE } from '../data';
import { LanyardBadge } from './LanyardBadge';

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const turbRef = useRef<SVGFETurbulenceElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);

  // Differential Scroll Parallax & Fade Out
  useEffect(() => {
    const sec = sectionRef.current;
    const bg = bgRef.current;
    const wordmark = wordmarkRef.current;
    if (!sec || !bg || !wordmark) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.to(bg, {
        y: -60,
        opacity: 0.3,
        ease: 'none',
        scrollTrigger: {
          trigger: sec,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
      gsap.to(wordmark, {
        y: 65,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: {
          trigger: sec,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sec);

    return () => ctx.revert();
  }, []);

  // Desktop pointer liquid distortion over the blue studio backdrop
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec || window.innerWidth < 1200) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let targetScale = 0;
    let currentScale = 0;
    let freqX = 0.012;
    let freqY = 0.015;
    let raf = 0;
    let lastX = 0;
    let lastY = 0;

    const onMove = (e: MouseEvent) => {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      const speed = Math.min(45, Math.hypot(dx, dy));
      targetScale = Math.min(20, speed * 0.7);
      freqX = 0.008 + (e.clientX / window.innerWidth) * 0.01;
      freqY = 0.01 + (e.clientY / window.innerHeight) * 0.012;
    };

    sec.addEventListener('mousemove', onMove, { passive: true });

    const tick = () => {
      currentScale += (targetScale - currentScale) * 0.09;
      targetScale *= 0.9;
      if (dispRef.current) dispRef.current.setAttribute('scale', currentScale.toFixed(2));
      if (turbRef.current) turbRef.current.setAttribute('baseFrequency', `${freqX.toFixed(4)} ${freqY.toFixed(4)}`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      sec.removeEventListener('mousemove', onMove);
    };
  }, []);

  const introLines = [
    `Based in ${PROFILE.location}, B.E. CSE at KPRIET.`,
    'Engineering full-stack applications, AI systems & data analytics',
    `backed by a strong ${PROFILE.cgpa}/10 academic CGPA.`,
  ];

  const rulerTicks = Array.from({ length: 36 });

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#050b18] px-6 pb-5 pt-24 text-white"
    >
      {/* Hidden SVG Liquid Displacement Filter */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id="hero-liquid-filter">
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.012 0.015"
              numOctaves="2"
              seed="3"
              result="noise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Blue Studio Backdrop */}
      <motion.div
        ref={bgRef}
        initial={{ scale: 1.2, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ filter: 'url(#hero-liquid-filter)' }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(62% 66% at 68% 42%, #2563eb 0%, #1e40af 36%, #0b1b3a 68%, #050b18 100%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-35"
          style={{
            background:
              'radial-gradient(35% 40% at 38% 35%, rgba(209, 225, 232, 0.35), transparent 70%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[38vh]"
          style={{
            background:
              'linear-gradient(to top, rgba(5,11,24,0.92) 0%, rgba(7,17,38,0.5) 55%, transparent 100%)',
          }}
        />
      </motion.div>

      {/* Registration Crosshairs */}
      <motion.div
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 0.45 }}
        transition={{ delay: 0.8, duration: 0.6 }}
        className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[1440px] justify-between font-mono-tech text-xs text-white"
      >
        <span>+</span>
        <span className="hidden sm:inline">+</span>
        <span>+</span>
      </motion.div>

      {/* Main Split: FUEL X Editorial Copy + LinkedIn/GitHub (Left) & Visible 3D Lanyard ID Badge (Right) */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 py-4 lg:grid-cols-12">
        {/* Left Column */}
        <div className="flex flex-col justify-between space-y-10 lg:col-span-7">
          <div className="max-w-md space-y-5">
            <div className="space-y-0.5 text-[13px] font-medium leading-[1.5] tracking-[-0.01em] text-white/95 md:text-sm">
              {introLines.map((line, i) => (
                <motion.p
                  key={line}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    delay: 0.4 + i * 0.2,
                    duration: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {line}
                </motion.p>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="flex flex-wrap items-center gap-5 pt-1"
            >
              <a
                href="#projects"
                className="group inline-flex items-center gap-2 border-b border-white/85 pb-1 text-xs font-medium tracking-wide text-white transition-opacity duration-200 hover:opacity-70"
              >
                <span>Explore Now</span>
                <span className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  ↗
                </span>
              </a>

              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-1.5 border-b border-white/40 pb-1 text-xs font-medium tracking-wide text-white/90 transition-all duration-200 hover:border-white hover:opacity-75"
              >
                <span>LinkedIn</span>
                <span className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  ↗
                </span>
              </a>

              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-1.5 border-b border-white/40 pb-1 text-xs font-medium tracking-wide text-white/90 transition-all duration-200 hover:border-white hover:opacity-75"
              >
                <span>GitHub</span>
                <span className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  ↗
                </span>
              </a>
            </motion.div>
          </div>

          {/* Lower Left Capabilities + Highlighted CGPA Callout */}
          <div className="flex flex-wrap items-end gap-10">
            <ul className="space-y-1 text-xs font-medium tracking-wide text-white/85">
              {PROFILE.capabilities.map((cap, idx) => (
                <motion.li
                  key={cap}
                  initial={{ y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.9 + idx * 0.2, duration: 0.45 }}
                >
                  {cap}
                </motion.li>
              ))}
            </ul>

            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1.0, duration: 0.5 }}
              className="border-l-2 border-[#60a5fa] bg-black/35 px-4 py-2 backdrop-blur-sm"
            >
              <div className="font-mono-tech text-[9px] uppercase tracking-widest text-[#60a5fa]">
                ACADEMIC STANDING
              </div>
              <div className="font-display text-3xl leading-none text-white md:text-4xl">
                {PROFILE.cgpa}
                <span className="text-xl text-[#60a5fa]">/10</span>{' '}
                <span className="font-mono-tech text-xs font-medium text-white/80">CGPA</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Right Column: Interactive 3D Hanging Lanyard ID Card Visible Directly on Homepage */}
        <div className="flex justify-center lg:col-span-5">
          <LanyardBadge />
        </div>
      </div>

      {/* Bottom Oversized White Wordmark + Ruler Details */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px]">
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 0.45 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mb-2 flex justify-between font-mono-tech text-xs text-white"
        >
          <span>+</span>
          <span className="hidden sm:inline">+</span>
          <span>+</span>
        </motion.div>

        <motion.div
          ref={wordmarkRef}
          initial={{ y: 170, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{
            type: 'spring',
            stiffness: 90,
            damping: 22,
            mass: 1,
            delay: 0.25,
          }}
          className="w-full"
        >
          <h1 className="font-display w-full text-[13.5vw] leading-[0.84] tracking-[-0.03em] text-white sm:text-[13vw] xl:text-[175px]">
            {PROFILE.name}
          </h1>
        </motion.div>

        <div className="mt-3 border-t border-white/20 pt-2">
          <div className="mb-2 flex items-center justify-between overflow-hidden opacity-45" aria-hidden="true">
            {rulerTicks.map((_, idx) => (
              <span
                key={idx}
                className={`w-[1px] bg-white ${idx % 5 === 0 ? 'h-2.5' : 'h-1.5'}`}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] uppercase tracking-widest text-white/60">
            <span>© 2026 {PROFILE.name}</span>
            <span>KPRIET · B.E. CSE · 2029</span>
            <span>{PROFILE.availability}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

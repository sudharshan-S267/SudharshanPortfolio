import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface CinematicIntroProps {
  onParticleGather: (progress: number) => void;
  onComplete: () => void;
}

const NAME_LETTERS = 'SUDHARSHAN'.split(''); // 10 chars
const TARGET_LETTERS = 'PORTFOLIO'.split(''); // 9 chars

export function CinematicIntro({ onParticleGather, onComplete }: CinematicIntroProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const wordWrapRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const onGatherRef = useRef(onParticleGather);
  const onCompleteRef = useRef(onComplete);
  onGatherRef.current = onParticleGather;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onGatherRef.current(1);
      onCompleteRef.current();
      return;
    }

    const root = rootRef.current;
    const dot = dotRef.current;
    const spot = spotlightRef.current;
    const wrap = wordWrapRef.current;
    const sub = subtitleRef.current;
    if (!root || !dot || !spot || !wrap || !sub) return;

    const nameChars = Array.from(wrap.querySelectorAll<HTMLSpanElement>('.name-char'));
    const portChars = Array.from(wrap.querySelectorAll<HTMLSpanElement>('.port-char'));

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          sessionStorage.setItem('sudharshan_intro_seen', '1');
          onCompleteRef.current();
        },
      });
      tlRef.current = tl;

      // Scene 1 (0.0s - 1.3s): Pure black, radial glow + glowing white dot
      tl.fromTo(spot, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: 'power2.out' }, 0)
        .fromTo(dot, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.65, ease: 'power3.out' }, 0.2)
        .to(dot, { scale: 2.2, opacity: 0, duration: 0.55, ease: 'power2.in' }, 1.0);

      // Scene 2 (1.2s - 3.6s): Individual 3D letters rotate & assemble into SUDHARSHAN
      tl.fromTo(
        nameChars,
        {
          opacity: 0,
          y: (i) => (i % 2 === 0 ? -70 : 70),
          x: (i) => (i - 4.5) * 28,
          rotateX: -75,
          rotateY: (i) => (i % 2 === 0 ? 45 : -45),
          scale: 0.55,
        },
        {
          opacity: 1,
          y: 0,
          x: 0,
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          duration: 1.65,
          stagger: 0.065,
          ease: 'power3.out',
        },
        1.25
      );

      // Scene 3 (3.7s - 5.7s): Continuous transformation SUDHARSHAN -> PORTFOLIO
      tl.to(
        nameChars,
        {
          y: (i) => (i % 2 === 0 ? 36 : -36),
          x: (i) => (4.5 - i) * 14,
          rotateX: 85,
          rotateY: (i) => (i % 2 === 0 ? -65 : 65),
          scale: 0.6,
          opacity: 0,
          duration: 0.95,
          stagger: 0.04,
          ease: 'power2.inOut',
        },
        3.75
      );

      tl.fromTo(
        portChars,
        {
          opacity: 0,
          y: (i) => (i % 2 === 0 ? -50 : 50),
          x: (i) => (i - 4) * 22,
          rotateX: -85,
          rotateY: (i) => (i % 2 === 0 ? 55 : -55),
          scale: 0.6,
        },
        {
          opacity: 1,
          y: 0,
          x: 0,
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          duration: 1.2,
          stagger: 0.045,
          ease: 'power3.out',
        },
        4.25
      );

      // Scene 4 (5.6s - 7.3s): Enormous PORTFOLIO glides to lower screen + subtitle reveals
      tl.to(
        wrap,
        {
          y: '24vh',
          scale: 1.12,
          duration: 1.4,
          ease: 'power3.inOut',
        },
        5.65
      );

      tl.fromTo(
        sub,
        { y: 18, opacity: 0, letterSpacing: '0.42em' },
        { y: 0, opacity: 1, letterSpacing: '0.28em', duration: 0.9, ease: 'power2.out' },
        6.25
      );

      // Scene 5 (5.8s - 8.6s): Trigger Three.js Particle Portrait Reconstruction
      tl.call(() => onGatherRef.current(1), undefined, 5.8);

      // Scene 6 (8.8s - 10.2s): Scatter particle portrait & dissolve into Main Webpage
      tl.call(() => onGatherRef.current(0), undefined, 8.8)
        .to(
          wrap,
          {
            opacity: 0,
            scale: 1.08,
            duration: 0.9,
            ease: 'power2.inOut',
          },
          8.9
        )
        .to(
          root,
          {
            opacity: 0,
            duration: 0.95,
            ease: 'power2.inOut',
          },
          9.15
        );
    }, root);

    return () => ctx.revert();
  }, []);

  const handleSkip = () => {
    tlRef.current?.kill();
    sessionStorage.setItem('sudharshan_intro_seen', '1');
    onParticleGather(1);
    onComplete();
  };

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-[#050b18]/85 px-4"
    >
      {/* Scene 1 Radial Center Light */}
      <div
        ref={spotlightRef}
        className="pointer-events-none absolute h-[480px] w-[480px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.14) 0%, rgba(59,130,246,0.10) 40%, transparent 72%)',
          filter: 'blur(36px)',
        }}
      />

      {/* Scene 1 Glowing White Dot */}
      <div
        ref={dotRef}
        className="pointer-events-none absolute h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_24px_#fff,0_0_48px_#60a5fa]"
      />

      {/* Scene 2 -> 3 -> 4 Typography Assembly Container */}
      <div
        ref={wordWrapRef}
        className="relative flex flex-col items-center justify-center"
        style={{ perspective: '1100px' }}
      >
        {/* SUDHARSHAN */}
        <div
          className="font-geo flex items-center justify-center text-[10vw] font-bold tracking-[0.06em] sm:text-7xl md:text-8xl"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {NAME_LETTERS.map((ch, idx) => (
            <span
              key={`n-${idx}`}
              className="name-char text-chrome inline-block will-change-transform"
            >
              {ch}
            </span>
          ))}
        </div>

        {/* PORTFOLIO (positioned overlapping for continuous morph) */}
        <div
          className="font-geo absolute inset-0 flex items-center justify-center text-[11vw] font-bold tracking-[0.08em] sm:text-7xl md:text-8xl lg:text-9xl"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {TARGET_LETTERS.map((ch, idx) => (
            <span
              key={`p-${idx}`}
              className="port-char text-chrome-extrude inline-block opacity-0 will-change-transform"
            >
              {ch}
            </span>
          ))}
        </div>

        {/* Subtitle */}
        <div
          ref={subtitleRef}
          className="font-mono-code mt-5 text-center text-[11px] uppercase tracking-[0.28em] text-[#60a5fa] opacity-0 sm:text-xs"
        >
          SOFTWARE DEVELOPER | AI ENTHUSIAST
        </div>
      </div>

      {/* Skip Intro Button */}
      <button
        type="button"
        onClick={handleSkip}
        className="font-mono-code fixed right-6 top-6 z-50 rounded-full border border-white/20 bg-black/50 px-4 py-2 text-[11px] uppercase tracking-widest text-zinc-300 backdrop-blur-md transition-colors hover:border-[#60a5fa] hover:text-white"
      >
        Skip Intro →
      </button>
    </div>
  );
}

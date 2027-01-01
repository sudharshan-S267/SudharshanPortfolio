import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PROFILE } from '../data';

export function Loader({ onComplete }: { onComplete: () => void }) {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(100);
      setDone(true);
      onComplete();
      return;
    }

    const duration = 550;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setCount(Math.floor(p * 100));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDone(true);
        onComplete();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          initial={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#050507] p-6 text-[#f5f2f2] md:p-10"
          aria-hidden="true"
        >
          <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-widest text-[#8a8183]">
            <span>PORTFOLIO // © 2026</span>
            <span>KPRIET · CSE</span>
          </div>

          <div className="flex items-end justify-between gap-4 border-t border-white/10 pt-6">
            <div className="font-display text-3xl tracking-tight md:text-5xl">
              {PROFILE.name}
            </div>
            <div className="font-display text-6xl tabular-nums leading-none md:text-8xl">
              {count}
              <span className="text-[#ff241a]">%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

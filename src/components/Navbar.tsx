import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PROFILE } from '../data';

const HERO_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Journey', href: '#journey' },
  { label: 'Contact', href: '#contact' },
];

interface NavbarProps {
  onOpenPass: () => void;
}

export function Navbar({ onOpenPass }: NavbarProps) {
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolledPastHero(y > window.innerHeight * 0.75);
      setHidden(y > window.innerHeight * 0.85 && y > lastY && !menuOpen);
      lastY = y;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <>
      {/* Overlaid Navigation directly on Hero (transparent at top, sleek dark tint once scrolled) */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: hidden ? -110 : 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed left-0 right-0 top-0 z-50 transition-colors duration-300 ${
          scrolledPastHero
            ? 'border-b border-white/10 bg-[#050507]/80 backdrop-blur-md'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-start justify-between px-6 py-5 md:px-6">
          {/* Top Left: Studio Mark */}
          <motion.a
            href="#top"
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.35, duration: 0.45 }}
            className="font-display text-2xl tracking-tight text-white md:text-3xl"
          >
            SS<span className="text-[#ff241a]">.</span>
          </motion.a>

          {/* Top Middle: Overlaid Links */}
          <nav aria-label="Primary" className="hidden items-center gap-7 pt-1 md:flex">
            {HERO_LINKS.map((l, idx) => (
              <motion.a
                key={l.href}
                href={l.href}
                initial={{ y: -12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 + idx * 0.1, duration: 0.45 }}
                className="text-xs font-medium tracking-wide text-white/75 transition-opacity duration-200 hover:text-white hover:opacity-100"
              >
                {l.label}
              </motion.a>
            ))}
          </nav>

          {/* Top Right: "Meet Sudharshan" Compact Portrait Card (scrolls to About) */}
          <div className="flex items-center gap-3">
            <motion.a
              href="#about"
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="group hidden items-center gap-3 rounded-[5px] border border-white/25 bg-black/35 p-1.5 pr-3 text-left backdrop-blur-sm transition-colors hover:border-white/50 sm:inline-flex"
              aria-label="Meet Sudharshan — About section"
            >
              <div className="h-10 w-10 overflow-hidden rounded-[3px] bg-gradient-to-b from-[#ff241a]/60 to-black">
                <img
                  src={`${import.meta.env.BASE_URL}me.png`}
                  alt="Sudharshan S"
                  className="h-full w-full scale-125 object-cover object-[50%_22%] transition-transform duration-300 group-hover:scale-[1.35] group-hover:opacity-85"
                />
              </div>
              <div className="leading-tight">
                <div className="text-[11px] font-medium text-white">Meet Sudharshan</div>
                <div className="font-mono-tech text-[9px] text-white/65">KPRIET · CSE</div>
              </div>
              <span className="ml-1 text-xs text-white/80 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                ↗
              </span>
            </motion.a>

            {/* Mobile Menu Toggle (< 768px) */}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="min-h-[40px] rounded-[5px] border border-white/30 bg-black/40 px-3.5 py-1.5 font-mono-tech text-[11px] uppercase tracking-widest text-white md:hidden"
              aria-expanded={menuOpen}
            >
              {menuOpen ? 'CLOSE' : 'MENU'}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#050507] px-6 pb-10 pt-24 md:hidden"
          >
            <div className="divide-y divide-white/10 border-y border-white/10">
              {[...HERO_LINKS, { label: 'Milestones', href: '#milestones' }, { label: 'Certificates', href: '#certificates' }].map(
                (l, idx) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-baseline justify-between py-4"
                  >
                    <span className="font-display text-3xl text-white">{l.label}</span>
                    <span className="font-mono-tech text-xs text-[#ff241a]">0{idx + 1}</span>
                  </a>
                )
              )}
            </div>
            <div className="flex items-center justify-between font-mono-tech text-xs text-[#8a8183]">
              <span>{PROFILE.email}</span>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenPass();
                }}
                className="border border-[#ff241a] px-3 py-1 text-white"
              >
                3D PASS ↗
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

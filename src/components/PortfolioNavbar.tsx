import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { PROFILE } from '../data';

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

interface PortfolioNavbarProps {
  visible: boolean;
  onReplayIntro: () => void;
}

export function PortfolioNavbar({ visible, onReplayIntro }: PortfolioNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <>
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed left-0 right-0 top-0 z-30 transition-all duration-300 ${
          scrolled
            ? 'border-b border-blue-300/10 bg-[#050b18]/85 backdrop-blur-xl'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <a href="#hero" className="font-geo text-lg font-bold tracking-tight text-white">
            SUDHARSHAN<span className="text-[#60a5fa]">.</span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onReplayIntro}
              className="font-mono-code hidden rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[10px] uppercase tracking-widest text-zinc-300 transition-colors hover:border-[#60a5fa] hover:text-white sm:inline-flex"
            >
              Replay Intro
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-lg border border-white/15 p-2 text-white md:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#050b18]/95 px-6 pb-10 pt-24 backdrop-blur-xl md:hidden"
          >
            <div className="divide-y divide-white/10 border-y border-white/10">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-geo block py-4 text-2xl font-semibold text-white"
                >
                  {l.label}
                </a>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <span className="font-mono-code text-xs text-zinc-400">{PROFILE.email}</span>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onReplayIntro();
                }}
                className="font-mono-code rounded-full border border-[#60a5fa]/50 px-3 py-1 text-[10px] uppercase text-[#60a5fa]"
              >
                Replay Intro
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

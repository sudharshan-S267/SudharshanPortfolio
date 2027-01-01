import { useEffect, useState } from 'react';
import { PROFILE } from '../data';
import { SectionLabel } from './SectionLabel';
import { CurvedRise } from './CurvedRise';

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [istTime, setIstTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      try {
        setIstTime(
          new Intl.DateTimeFormat('en-IN', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
          }).format(new Date())
        );
      } catch {
        setIstTime('');
      }
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <>
      <CurvedRise fill="#0a0b0f" underBg="#07080c" />

      {/* 8. CONTACT (Black #0a0b0f — NO phone number or private address per spec) */}
      <footer
        id="contact"
        className="relative bg-[#0a0b0f] px-6 pb-12 pt-24 text-center text-[#f4f4f2] md:px-10 md:pt-32"
      >
        <div className="mx-auto max-w-[1100px]">
          <SectionLabel label="CONTACT" />

          <div className="mt-16 space-y-8">
            <h2 className="font-serif-ed text-4xl font-normal leading-[1.08] text-white sm:text-6xl md:text-7xl">
              Have an idea?{' '}
              <em className="italic text-[#84afe5]">Let’s build it calmly.</em>
            </h2>

            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-3.5 font-space-mono text-xs font-bold text-[#07080c] transition-transform hover:-translate-y-0.5 sm:text-sm"
              >
                <span>{PROFILE.email}</span>
                <span className="text-[#2f66b8]">COPY</span>
              </button>

              {copied && (
                <span className="font-space-mono text-[11px] uppercase tracking-widest text-[#84afe5]">
                  ✓ Copied to clipboard
                </span>
              )}
            </div>

            <div className="font-space-mono flex flex-wrap items-center justify-center gap-8 pt-2 text-xs uppercase tracking-[0.2em] text-[#9a9ca3]">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#84afe5]"
              >
                GitHub ↗
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#84afe5]"
              >
                LinkedIn ↗
              </a>
              <a
                href={`mailto:${PROFILE.email}?subject=Resume%20Request%20%E2%80%94%20Sudharshan%20S`}
                className="hover:text-[#84afe5]"
              >
                Resume ↗
              </a>
            </div>

            <div className="font-script pt-4 text-5xl text-[#84afe5]">
              Sudharshan S
            </div>
          </div>

          <div className="font-space-mono mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8 text-[11px] uppercase tracking-[0.18em] text-[#9a9ca3]">
            <span>© 2026 SUDHARSHAN S</span>
            {istTime && <span>TIRUPPUR, IN · {istTime}</span>}
            <a href="#top" className="text-white hover:text-[#84afe5]">
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}

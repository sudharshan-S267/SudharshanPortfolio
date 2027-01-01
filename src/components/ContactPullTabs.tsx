import { useEffect, useState } from 'react';
import { PROFILE } from '../data';

export function ContactPullTabs() {
  const [atContact, setAtContact] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    const contact = document.getElementById('contact');
    if (!contact) return;
    const obs = new IntersectionObserver(
      ([entry]) => setAtContact(entry.isIntersecting),
      { threshold: 0.1 }
    );
    obs.observe(contact);
    return () => obs.disconnect();
  }, []);

  if (atContact) return null;

  const tabs = [
    { label: 'LinkedIn', href: PROFILE.linkedin, note: 'Professional Profile' },
    { label: 'GitHub', href: PROFILE.github, note: 'Code & Builds' },
    { label: 'Gmail', href: `mailto:${PROFILE.email}`, note: PROFILE.email },
  ];

  return (
    <>
      {/* Desktop Right-Edge Docked Frosted Pull Tabs (from sruthikshaileshr) */}
      <div className="fixed right-0 top-[35vh] z-40 hidden flex-col items-end gap-2 lg:flex">
        {tabs.map((t) => (
          <a
            key={t.label}
            href={t.href}
            target={t.label === 'Gmail' ? undefined : '_blank'}
            rel="noreferrer"
            className="glass-pull group flex h-28 w-10 items-center justify-center overflow-hidden rounded-l-xl transition-all duration-300 hover:h-40 hover:w-44 hover:justify-start hover:px-4"
            aria-label={t.label}
          >
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-white [writing-mode:vertical-rl] group-hover:hidden">
              {t.label}
            </span>
            <div className="hidden flex-col gap-1.5 group-hover:flex">
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#ff241a]">
                {t.label} ↗
              </span>
              <span className="text-xs font-medium text-white">{t.note}</span>
            </div>
          </a>
        ))}
      </div>

      {/* Mobile Bottom Connect Drawer Pill */}
      <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 lg:hidden">
        <button
          type="button"
          onClick={() => setSheetOpen((v) => !v)}
          className="glass-pull rounded-full px-5 py-2.5 font-mono-tech text-[11px] uppercase tracking-widest text-white"
        >
          {sheetOpen ? 'Close ×' : 'Connect ↑'}
        </button>
      </div>

      {sheetOpen && (
        <div
          onClick={() => setSheetOpen(false)}
          className="fixed inset-0 z-50 flex items-end bg-black/75 p-4 backdrop-blur-sm lg:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-pull w-full space-y-3 rounded-2xl p-6"
          >
            <div className="font-mono-tech text-[10px] uppercase tracking-widest text-[#ff241a]">
              CONNECT WITH SUDHARSHAN
            </div>
            {tabs.map((t) => (
              <a
                key={t.label}
                href={t.href}
                target={t.label === 'Gmail' ? undefined : '_blank'}
                rel="noreferrer"
                className="flex items-center justify-between border-b border-white/10 py-3 font-mono-tech text-xs text-white"
              >
                <span>{t.label}</span>
                <span className="text-[#ff241a]">↗</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

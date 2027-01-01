import { useState } from 'react';
import { ACHIEVEMENTS, INTERNSHIPS, LEADERSHIP } from '../data';

type MilestoneCategory = 'ALL' | 'INTERNSHIP' | 'HACKATHON' | 'ACHIEVEMENT' | 'LEADERSHIP';

interface MilestoneRow {
  id: string;
  date: string;
  category: Exclude<MilestoneCategory, 'ALL'>;
  title: string;
  org: string;
  desc: string;
}

const ALL_MILESTONES: MilestoneRow[] = [
  ...INTERNSHIPS.map((i) => ({
    id: `int-${i.id}`,
    date: i.duration,
    category: 'INTERNSHIP' as const,
    title: `${i.role} — ${i.organization}`,
    org: i.highlight || i.certificateNote,
    desc: i.description,
  })),
  ...ACHIEVEMENTS.map((a) => ({
    id: `ach-${a.id}`,
    date: a.rank,
    category: (a.title.toLowerCase().includes('hackathon') || a.id === 'hacknex' || a.id === 'adobe' || a.id === 'algoauction' || a.id === 'escape-room'
      ? 'HACKATHON'
      : 'ACHIEVEMENT') as Exclude<MilestoneCategory, 'ALL'>,
    title: a.title,
    org: a.organization,
    desc: a.description,
  })),
  ...LEADERSHIP.map((l) => ({
    id: `lead-${l.organization}`,
    date: 'KPRIET CAMPUS',
    category: 'LEADERSHIP' as const,
    title: `${l.role} — ${l.organization}`,
    org: 'Leadership Role',
    desc: l.description,
  })),
];

export function MilestonesBoard() {
  const [filter, setFilter] = useState<MilestoneCategory>('ALL');
  const [activeId, setActiveId] = useState<string>(ALL_MILESTONES[0].id);

  const filtered =
    filter === 'ALL'
      ? ALL_MILESTONES
      : ALL_MILESTONES.filter((m) => m.category === filter);

  return (
    <section id="milestones" className="relative z-10 border-t border-white/10 px-6 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-widest text-[#8a8183]">
              <span className="eyebrow-dot" />
              MILESTONES, INTERNSHIPS &amp; AWARDS
            </div>
            <h2 className="font-display mt-3 text-4xl text-white sm:text-6xl">
              THE JOURNEY SO FAR.
            </h2>
          </div>
          <span className="font-mono-tech text-xs text-[#8a8183]">05 / 05</span>
        </div>

        {/* Filter Pills */}
        <div className="mt-8 flex flex-wrap gap-2">
          {(['ALL', 'INTERNSHIP', 'HACKATHON', 'ACHIEVEMENT', 'LEADERSHIP'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              aria-pressed={filter === cat}
              className={`rounded-full border px-4 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider transition-colors ${
                filter === cat
                  ? 'border-[#ff241a] bg-[#ff241a]/15 text-[#ff241a]'
                  : 'border-white/15 text-[#8a8183] hover:border-white/40 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Dense 3-Column 1px Grid Board (sruthikshaileshr style) */}
        <div className="mt-8 grid grid-cols-1 gap-[1px] border border-white/10 bg-white/10 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const isActive = item.id === activeId;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setActiveId(item.id)}
                className="flex flex-col justify-between p-6 transition-colors duration-300"
                style={{
                  background: isActive
                    ? 'linear-gradient(180deg, rgba(255,36,26,0.14), rgba(5,5,7,0.95))'
                    : '#050507',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#ff241a]">
                      {item.date}
                    </span>
                    <span className="rounded-full border border-white/15 px-2.5 py-0.5 font-mono-tech text-[9px] uppercase tracking-wider text-[#8a8183]">
                      {item.category}
                    </span>
                  </div>
                  <h3
                    className={`mt-4 font-sans text-lg font-semibold transition-colors ${
                      isActive ? 'text-[#ff241a]' : 'text-white'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <div className="mt-1 font-mono-tech text-[11px] text-[#8a8183]">{item.org}</div>
                  <p className="mt-3 text-sm leading-relaxed text-[#f5f2f2]/75">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

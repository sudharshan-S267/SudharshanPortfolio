import { useState } from 'react';
import { PROJECTS } from '../data';

export function FeaturedBuilds() {
  const featured = PROJECTS.slice(0, 4);
  const [idx, setIdx] = useState(0);
  const active = featured[idx];

  return (
    <section className="relative z-10 border-t border-white/10 px-6 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 font-mono-tech text-[11px] uppercase tracking-widest">
          <span className="flex items-center gap-2.5 text-white">
            <span className="eyebrow-dot" />
            FEATURED BUILD · 0{idx + 1}
          </span>
          <div className="flex gap-2">
            {featured.map((f, i) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setIdx(i)}
                className={`border px-2.5 py-1 transition-colors ${
                  i === idx
                    ? 'border-[#ff241a] bg-[#ff241a] text-white'
                    : 'border-white/15 text-[#8a8183] hover:text-white'
                }`}
              >
                0{i + 1}
              </button>
            ))}
          </div>
          <span className="text-[#8a8183]">04 / 05</span>
        </div>

        <div className="mt-12 grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left Visual */}
          <div className="lg:col-span-6">
            <div className="group li-frame aspect-video w-full border border-white/15">
              <img src={active.image} alt={active.title} className="h-full w-full object-cover" />
              <div className="li-veil" />
              <div className="li-sweep" />
            </div>
            <div className="mt-3 flex justify-between font-mono-tech text-[11px] uppercase tracking-wider text-[#8a8183]">
              <span>{active.role}</span>
              <span className="text-[#ff241a]">{active.year} · {active.status}</span>
            </div>
          </div>

          {/* Right Breakdown */}
          <div className="space-y-6 lg:col-span-6">
            <h2 className="font-display text-4xl text-white sm:text-6xl">
              {active.title}
            </h2>
            <p className="text-base leading-relaxed text-[#f5f2f2]/80">
              {active.shortDesc}
            </p>

            {/* Numbered Workflow Breakdown Rows */}
            <div className="divide-y divide-white/10 border-y border-white/10">
              {active.features.map((feat, i) => (
                <div key={feat} className="flex items-baseline gap-5 py-3.5 font-mono-tech text-xs">
                  <span className="text-[#ff241a]">0{i + 1}</span>
                  <span className="font-sans text-sm text-[#f5f2f2]/90">{feat}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {active.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-white/15 px-3 py-1 font-mono-tech text-[10px] text-white"
                >
                  {t}
                </span>
              ))}
            </div>

            <blockquote className="border-l-2 border-[#ff241a] pl-4 text-sm text-[#8a8183]">
              {active.problemSolved}
            </blockquote>

            {active.github && (
              <div className="pt-2">
                <a
                  href={active.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border-b border-[#ff241a] pb-1 font-mono-tech text-xs uppercase tracking-widest text-white hover:text-[#ff241a]"
                >
                  EXPLORE REPOSITORY ↗
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

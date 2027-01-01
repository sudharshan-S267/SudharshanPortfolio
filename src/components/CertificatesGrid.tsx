import { useState } from 'react';
import { CERTIFICATIONS, CertificationItem } from '../data';

type CertFilter = 'ALL' | 'PDF VERIFIED' | 'COURSE';

export function CertificatesGrid() {
  const [filter, setFilter] = useState<CertFilter>('ALL');
  const [lightbox, setLightbox] = useState<CertificationItem | null>(null);

  const visible = CERTIFICATIONS.filter((c) => {
    if (filter === 'ALL') return true;
    if (filter === 'PDF VERIFIED') return Boolean(c.pdfLink);
    return !c.pdfLink;
  });

  return (
    <section id="certificates" className="relative z-10 border-t border-white/10 px-6 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-widest text-[#8a8183]">
              <span className="eyebrow-dot" />
              CERTIFICATES
            </div>
            <h2 className="font-display mt-3 text-4xl text-white sm:text-6xl">
              PROOF OF LEARNING.
            </h2>
          </div>
          <span className="font-mono-tech text-xs text-[#ff241a]">
            {CERTIFICATIONS.length} CREDENTIALS
          </span>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {(['ALL', 'PDF VERIFIED', 'COURSE'] as const).map((cat) => (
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

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((cert) => (
            <div
              key={cert.id}
              className="group flex flex-col justify-between border border-white/10 bg-[#0b090b] p-5 transition-colors hover:border-[#ff241a]"
            >
              <div>
                {/* 4:3 Certificate Thumbnail Plate */}
                <button
                  type="button"
                  onClick={() => setLightbox(cert)}
                  className="li-frame relative flex aspect-[4/3] w-full flex-col justify-between border border-white/10 bg-gradient-to-br from-[#1b090b] via-[#0b090b] to-[#050507] p-5 text-left"
                >
                  <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-widest text-[#ff241a]">
                    <span>{cert.issuer}</span>
                    <span>{cert.pdfLink ? 'PDF' : 'CREDENTIAL'}</span>
                  </div>
                  <div>
                    <div className="font-display text-2xl leading-tight text-white">
                      {cert.title}
                    </div>
                    <div className="mt-2 font-mono-tech text-[10px] text-[#8a8183]">
                      SUDHARSHAN S · KPRIET
                    </div>
                  </div>
                  <div className="li-veil" />
                  <div className="li-sweep" />
                </button>

                <h3 className="mt-4 font-sans text-lg font-semibold text-white group-hover:text-[#ff241a] transition-colors">
                  {cert.title}
                </h3>
                <div className="mt-1 font-mono-tech text-[11px] text-[#8a8183]">
                  {cert.issuer} · {cert.note}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 font-mono-tech text-[11px]">
                <button
                  type="button"
                  onClick={() => setLightbox(cert)}
                  className="text-[#8a8183] hover:text-white"
                >
                  INSPECT ↗
                </button>
                {cert.pdfLink ? (
                  <a
                    href={cert.pdfLink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#ff241a] hover:underline"
                  >
                    VERIFY PDF ↗
                  </a>
                ) : (
                  <span className="text-[#8a8183]">VERIFIED</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg border border-white/20 bg-[#0b090b] p-8 text-white"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4 font-mono-tech text-[11px] uppercase text-[#ff241a]">
              <span>{lightbox.issuer}</span>
              <button type="button" onClick={() => setLightbox(null)} className="text-white">
                CLOSE ×
              </button>
            </div>
            <h3 className="font-display mt-6 text-3xl">{lightbox.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#f5f2f2]/80">{lightbox.note}</p>
            {lightbox.pdfLink && (
              <a
                href={lightbox.pdfLink}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-block bg-[#ff241a] px-5 py-2.5 font-mono-tech text-xs uppercase tracking-widest text-white"
              >
                OPEN OFFICIAL PDF ↗
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

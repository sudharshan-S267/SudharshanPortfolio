import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Send,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  CONTACT_ENDPOINT,
  INTERNSHIPS,
  LEADERSHIP,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../data';

gsap.registerPlugin(ScrollTrigger);

function MagneticButton({
  children,
  className = '',
  href,
  target,
  onClick,
  type = 'button',
  disabled,
}: {
  children: React.ReactNode;
  className?: string;
  href?: string;
  target?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el || window.innerWidth < 1024) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };

  const onLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  if (href) {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        target={target}
        rel={target === '_blank' ? 'noreferrer' : undefined}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className={`transition-transform duration-200 ${className}`}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`transition-transform duration-200 ${className}`}
    >
      {children}
    </button>
  );
}

export function MainPortfolio({ showIntro = true }: { showIntro?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formState, setFormState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  // Prioritize CodeZy at top of Featured Projects as requested
  const prioritizedProjects = [
    ...PROJECTS.filter((p) => p.id === 'codezy'),
    ...PROJECTS.filter((p) => p.id !== 'codezy'),
  ];

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      root.querySelectorAll('.reveal-block').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 42, opacity: 0, rotateX: 3, transformPerspective: 1200 },
          {
            y: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });

      root.querySelectorAll('.motion-card').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 30, z: -40, opacity: 0, rotateX: 8, transformPerspective: 1000 },
          {
            y: 0,
            z: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });
    }, root);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) return;
    setFormState('sending');
    if (!CONTACT_ENDPOINT) {
      setFormState('error');
      return;
    }
    try {
      const body = new FormData();
      body.append('name', formData.name);
      body.append('email', formData.email);
      body.append('message', formData.message);
      await fetch(CONTACT_ENDPOINT, { method: 'POST', mode: 'no-cors', body });
      setFormState('sent');
      setFormData({ name: '', email: '', message: '' });
    } catch {
      setFormState('error');
    }
  };

  return (
    <div ref={containerRef} className="relative z-10">
      {/* HERO SECTION */}
      {showIntro && (
        <section
        id="hero"
        className="relative flex min-h-screen items-center bg-[#050b18] px-6 pb-16 pt-28"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 72% 42%, rgba(37,99,235,0.24), transparent 54%), radial-gradient(ellipse at 12% 84%, rgba(30,64,175,0.16), transparent 48%)',
        }}
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6 lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#60a5fa] shadow-[0_0_10px_#60a5fa]" />
              <span className="font-mono-code text-[11px] uppercase tracking-widest text-zinc-300">
                {PROFILE.degree} · CGPA {PROFILE.cgpa}/10
              </span>
            </div>

            <h1 className="font-geo text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl lg:text-[78px]">
              <span className="text-chrome">{PROFILE.name}</span>
            </h1>

            <p className="font-mono-code text-sm uppercase tracking-[0.22em] text-[#60a5fa]">
              Software Developer | AI Enthusiast
            </p>

            <p className="max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              Second-year B.E. Computer Science &amp; Engineering student at KPRIET, Tiruppur.
              Building scalable full-stack web applications, AI-powered software tools, and
              data analytics dashboards with precision engineering.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <MagneticButton
                href="#projects"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#050505] hover:bg-zinc-200"
              >
                <span>View Projects</span>
                <ArrowUpRight size={16} />
              </MagneticButton>

              <MagneticButton
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md hover:border-[#60a5fa]"
              >
                <span>Contact Me</span>
              </MagneticButton>

              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/15 bg-white/5 p-3 text-zinc-300 transition-colors hover:border-[#60a5fa] hover:text-white"
                aria-label="GitHub"
              >
                <Github size={18} />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/15 bg-white/5 p-3 text-zinc-300 transition-colors hover:border-[#60a5fa] hover:text-white"
                aria-label="LinkedIn"
              >
                <Linkedin size={18} />
              </a>
            </div>
          </motion.div>

          {/* Actual Photograph Card over Particle Portrait Space */}
          <motion.div
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="flex justify-center lg:col-span-5"
          >
            <div className="glass-panel relative w-full max-w-[360px] overflow-hidden rounded-3xl p-4">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-gradient-to-b from-[#3b82f6]/20 via-[#0a1730] to-[#050b18]">
                <img
                  src={`${import.meta.env.BASE_URL}me.png`}
                  alt="Sudharshan S"
                  className="h-full w-full scale-105 object-cover object-[50%_20%]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#050b18] to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                  <div>
                    <div className="font-geo text-sm font-bold text-white">{PROFILE.name}</div>
                    <div className="font-mono-code text-[10px] text-[#60a5fa]">
                      {PROFILE.location}
                    </div>
                  </div>
                  <span className="font-mono-code rounded-full border border-white/20 bg-black/60 px-2.5 py-1 text-[10px] text-zinc-200">
                    CGPA {PROFILE.cgpa}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
        </section>
      )}

      {/* ABOUT ME SECTION */}
      <section id="about" className="border-t border-blue-300/10 bg-[#071126]/80 px-6 py-24 backdrop-blur-sm">
        <div className="reveal-block mx-auto max-w-7xl">
          <div className="font-mono-code text-xs uppercase tracking-[0.22em] text-[#60a5fa]">
            01 // ABOUT ME
          </div>
          <h2 className="font-geo mt-3 text-3xl font-bold text-white sm:text-5xl">
            Engineering software with{' '}
            <span className="text-chrome">clarity and purpose.</span>
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 text-base leading-relaxed text-zinc-300 lg:col-span-7">
              <p>
                I am a second-year <strong>B.E. Computer Science and Engineering</strong> student at{' '}
                <strong>{PROFILE.institution}</strong> (Graduating 2029), maintaining a{' '}
                <strong className="text-white">9.43 / 10 CGPA</strong>.
              </p>
              <p>
                My focus spans <strong>software development</strong>,{' '}
                <strong>artificial intelligence</strong>, <strong>full-stack development</strong>,{' '}
                <strong>data analytics</strong>, and algorithmic <strong>problem-solving</strong>—translating
                ideas into functional products across web, mobile, and backend services.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {PROFILE.languages.map((lang) => (
                  <span
                    key={lang}
                    className="font-mono-code rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-zinc-300"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-5">
              <div className="glass-panel motion-card rounded-2xl p-6">
                <div className="font-mono-code text-[10px] uppercase tracking-widest text-[#60a5fa]">
                  CGPA
                </div>
                <div className="font-geo mt-3 text-4xl font-bold text-white">
                  {PROFILE.cgpa}
                  <span className="text-lg text-zinc-400">/10</span>
                </div>
                <div className="mt-1 text-xs text-zinc-400">KPRIET · Class of 2029</div>
              </div>
              <div className="glass-panel motion-card rounded-2xl p-6">
                <div className="font-mono-code text-[10px] uppercase tracking-widest text-[#60a5fa]">
                  EXPERIENCE
                </div>
                <div className="font-geo mt-3 text-4xl font-bold text-white">
                  0{INTERNSHIPS.length}
                </div>
                <div className="mt-1 text-xs text-zinc-400">Completed Internships</div>
              </div>
              <div className="glass-panel motion-card col-span-2 rounded-2xl p-5">
                <div className="font-mono-code text-[10px] uppercase tracking-widest text-zinc-400">
                  AI TOOLS &amp; WORKFLOW
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {PROFILE.toolsOfInterest.map((t) => (
                    <span
                      key={t}
                      className="font-mono-code rounded-lg border border-[#3b82f6]/30 bg-[#3b82f6]/10 px-2.5 py-1 text-xs text-[#93c5fd]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SKILLS SECTION */}
      <section id="skills" className="border-t border-white/10 px-6 py-24">
        <div className="reveal-block mx-auto max-w-7xl">
          <div className="font-mono-code text-xs uppercase tracking-[0.22em] text-[#60a5fa]">
            02 // TECHNICAL SKILLS
          </div>
          <h2 className="font-geo mt-3 text-3xl font-bold text-white sm:text-5xl">
            Core Technologies
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {SKILL_GROUPS.map((grp) => (
              <div key={grp.group} className="glass-panel motion-card rounded-2xl p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Code2 size={16} className="text-[#60a5fa]" />
                  <span>{grp.group}</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {grp.items.map((item) => (
                    <span
                      key={item}
                      className="font-mono-code rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-zinc-300"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS SECTION */}
      <section id="projects" className="border-t border-blue-300/10 bg-[#071126]/80 px-6 py-24 backdrop-blur-sm">
        <div className="reveal-block mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono-code text-xs uppercase tracking-[0.22em] text-[#60a5fa]">
                03 // FEATURED PROJECTS
              </div>
              <h2 className="font-geo mt-3 text-3xl font-bold text-white sm:text-5xl">
                Selected Builds
              </h2>
            </div>
            <span className="font-mono-code text-xs text-zinc-400">
              {prioritizedProjects.length} PROJECTS
            </span>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {prioritizedProjects.map((proj) => (
              <article
                key={proj.id}
                className="glass-panel project-card motion-card group flex flex-col justify-between overflow-hidden rounded-2xl"
              >
                <div>
                  <div className="project-card-visual relative aspect-video overflow-hidden border-b border-white/10 bg-[#050505]">
                    <img
                      src={proj.image}
                      alt={proj.title}
                      loading="lazy"
                      className="project-art-image h-full w-full object-cover"
                    />
                    <span className="font-mono-code absolute right-3 top-3 rounded-full border border-white/20 bg-black/70 px-2.5 py-0.5 text-[10px] text-[#93c5fd] backdrop-blur">
                      {proj.status}
                    </span>
                  </div>

                  <div className="space-y-3 p-6">
                    <div className="font-mono-code text-[10px] uppercase tracking-wider text-zinc-400">
                      {proj.role} · {proj.year}
                    </div>
                    <h3 className="font-geo text-xl font-bold text-white group-hover:text-[#60a5fa] transition-colors">
                      {proj.title}
                    </h3>

                    <div className="space-y-2 text-xs leading-relaxed text-zinc-400">
                      <p>
                        <strong className="text-zinc-200">Problem:</strong> {proj.problemSolved}
                      </p>
                      <p>
                        <strong className="text-zinc-200">Solution:</strong> {proj.shortDesc}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-white/10 px-6 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    {proj.tags.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="font-mono-code rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-zinc-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-4 text-xs font-medium">
                    {proj.github && (
                      <a
                        href={proj.github}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white"
                      >
                        <Github size={14} /> GitHub
                      </a>
                    )}
                    {proj.demo && (
                      <a
                        href={proj.demo}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#60a5fa] hover:underline"
                      >
                        <ExternalLink size={14} /> Live Demo
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* EXPERIENCE, ACHIEVEMENTS, CERTIFICATIONS & LEADERSHIP TIMELINE */}
      <section id="experience" className="border-t border-white/10 px-6 py-24">
        <div className="reveal-block mx-auto max-w-7xl">
          <div className="font-mono-code text-xs uppercase tracking-[0.22em] text-[#60a5fa]">
            04 // EXPERIENCE &amp; ACHIEVEMENTS
          </div>
          <h2 className="font-geo mt-3 text-3xl font-bold text-white sm:text-5xl">
            Internships, Honors &amp; Credentials
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Internships & Education Timeline */}
            <div className="space-y-6 lg:col-span-6">
              <h3 className="flex items-center gap-2 font-mono-code text-xs uppercase tracking-widest text-zinc-300">
                <Briefcase size={14} className="text-[#60a5fa]" /> Internships &amp; Education
              </h3>

              <div className="space-y-5 border-l border-white/15 pl-6">
                <div className="glass-panel motion-card relative rounded-2xl p-5">
                  <span className="absolute -left-[29px] top-6 h-2.5 w-2.5 rounded-full bg-[#60a5fa]" />
                  <div className="font-mono-code text-[10px] text-[#60a5fa]">
                    2025 — 2029 · EDUCATION
                  </div>
                  <div className="font-geo mt-1 flex items-center gap-2 text-lg font-bold text-white">
                    <GraduationCap size={18} className="text-[#60a5fa]" />
                    B.E. Computer Science &amp; Engineering
                  </div>
                  <p className="mt-1 text-sm text-zinc-400">
                    {PROFILE.institution} · CGPA {PROFILE.cgpa}/10
                  </p>
                </div>

                {INTERNSHIPS.map((exp) => (
                  <div key={exp.id} className="glass-panel motion-card relative rounded-2xl p-5">
                    <span className="absolute -left-[29px] top-6 h-2.5 w-2.5 rounded-full bg-white" />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-code text-[10px] text-[#60a5fa]">
                        {exp.duration}
                      </span>
                      <span className="font-mono-code text-[10px] text-zinc-400">
                        {exp.certificateNote}
                      </span>
                    </div>
                    <h4 className="font-geo mt-1 text-lg font-bold text-white">
                      {exp.role} — {exp.organization}
                    </h4>
                    {exp.highlight && (
                      <div className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[#3b82f6]/35 bg-[#3b82f6]/10 px-2.5 py-0.5 font-mono-code text-[10px] text-[#93c5fd]">
                        <Sparkles size={10} /> {exp.highlight}
                      </div>
                    )}
                    <p className="mt-2 text-sm text-zinc-400">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Achievements, Certifications & Leadership */}
            <div className="space-y-6 lg:col-span-6">
              <h3 className="flex items-center gap-2 font-mono-code text-xs uppercase tracking-widest text-zinc-300">
                <Award size={14} className="text-[#60a5fa]" /> Achievements &amp; Leadership
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ACHIEVEMENTS.map((ach) => (
                  <div key={ach.id} className="glass-panel motion-card rounded-xl p-4">
                    <div className="font-mono-code text-[10px] uppercase text-[#60a5fa]">
                      {ach.rank}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white">{ach.title}</div>
                    <div className="mt-0.5 text-xs text-zinc-400">{ach.organization}</div>
                  </div>
                ))}
              </div>

              <div className="glass-panel motion-card rounded-2xl p-5">
                <div className="mb-3 flex items-center gap-2 font-mono-code text-xs uppercase tracking-widest text-zinc-300">
                  <Terminal size={14} className="text-[#60a5fa]" /> Certifications ({CERTIFICATIONS.length})
                </div>
                <div className="divide-y divide-white/10">
                  {CERTIFICATIONS.map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                      <div>
                        <span className="font-medium text-white">{c.title}</span>
                        <span className="ml-2 text-zinc-400">· {c.issuer}</span>
                      </div>
                      {c.pdfLink ? (
                        <a
                          href={c.pdfLink}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono-code shrink-0 text-[10px] text-[#60a5fa] hover:underline"
                        >
                          PDF ↗
                        </a>
                      ) : (
                        <span className="font-mono-code shrink-0 text-[10px] text-zinc-500">
                          Verified
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {LEADERSHIP.map((l) => (
                  <div key={l.organization} className="glass-panel motion-card rounded-xl p-4">
                    <div className="font-mono-code text-[10px] uppercase text-[#60a5fa]">
                      {l.role}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white">{l.organization}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="border-t border-blue-300/10 bg-[#071126]/90 px-6 pb-16 pt-24 backdrop-blur-md">
        <div className="reveal-block mx-auto max-w-7xl">
          <div className="font-mono-code text-xs uppercase tracking-[0.22em] text-[#60a5fa]">
            05 // CONTACT
          </div>
          <h2 className="font-geo mt-3 text-4xl font-bold text-white sm:text-6xl">
            Let’s build something <span className="text-chrome">meaningful.</span>
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className="text-base text-zinc-400">
                Open to software development internships, AI engineering collaborations, and
                full-stack projects.
              </p>

              <a
                href={`mailto:${PROFILE.email}`}
                className="glass-panel flex items-center gap-4 rounded-2xl p-4 text-white hover:text-[#60a5fa]"
              >
                <Mail size={20} className="text-[#60a5fa]" />
                <div>
                  <div className="font-mono-code text-[10px] uppercase text-zinc-400">Email</div>
                  <div className="text-sm font-medium">{PROFILE.email}</div>
                </div>
              </a>

              <div className="flex gap-3 pt-2">
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-panel inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-white hover:border-[#60a5fa]"
                >
                  <Linkedin size={15} className="text-[#60a5fa]" /> LinkedIn
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-panel inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-white hover:border-[#60a5fa]"
                >
                  <Github size={15} className="text-[#60a5fa]" /> GitHub
                </a>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="glass-panel space-y-4 rounded-2xl p-6 sm:p-8 lg:col-span-7"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#050505] px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#60a5fa] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  placeholder="Your Email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#050505] px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#60a5fa] focus:outline-none"
                />
              </div>
              <textarea
                rows={4}
                required
                placeholder="Your Message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-[#050505] px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#60a5fa] focus:outline-none"
              />
              <div className="flex items-center gap-4">
                <MagneticButton
                  type="submit"
                  disabled={formState === 'sending'}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#050505] hover:bg-zinc-200 disabled:opacity-50"
                >
                  <Send size={15} />
                  <span>{formState === 'sending' ? 'Sending...' : 'Send Message'}</span>
                </MagneticButton>
                {formState === 'sent' && (
                  <span className="font-mono-code text-xs text-[#60a5fa]">Message sent.</span>
                )}
                {formState === 'error' && (
                  <span className="font-mono-code text-xs text-red-400">
                    Error sending. Please email directly.
                  </span>
                )}
              </div>
            </form>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono-code text-[11px] text-zinc-500">
            <span>© 2026 {PROFILE.name} · {PROFILE.location}</span>
            <a href="#hero" className="text-zinc-300 hover:text-white">
              Back to top ↑
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

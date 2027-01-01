import { FormEvent, useEffect, useRef, useState } from 'react';
import { Paint, Painting, Stroke, decodePicture } from './paint/paintEngine';
import { Brushes } from './paint/brushesEngine';
import { Crew, CrewTask, step as S } from './paint/crewEngine';
import { LETTERS } from './paint/letters';
import { sunsetPlan } from './paint/sunsetPlan';
import { Sound } from './paint/soundEngine';
import { PaintTrain } from './components/PaintTrain';
import {
  ACHIEVEMENTS,
  AchievementItem,
  CERTIFICATIONS,
  CONTACT_ENDPOINT,
  FAQS,
  INTERNSHIPS,
  InternshipItem,
  LEADERSHIP,
  PROFILE,
  PROJECTS,
  ProjectItem,
  SKILL_GROUPS,
} from './data';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

const C = {
  canvas: '#F1F2F0',
  blue: '#1C2FD0',
  blueLight: '#3E63FF',
  blueDeep: '#101A86',
  yellow: '#FFC20E',
  yellowLight: '#FFDE45',
  orange: '#FF8A12',
  red: '#E5391B',
  redLight: '#FF6A3C',
  redDeep: '#A81C10',
  green: '#0B7F5C',
  rose: '#D22B66',
  violet: '#6432C4',
  white: '#FBFBF7',
  graphite: '#3A3A42',
};

const TUBES: [string, string, string, string][] = [
  ['Blue', C.blue, C.blueLight, C.blueDeep],
  ['Yellow', C.yellow, C.yellowLight, C.orange],
  ['Red', C.red, C.redLight, C.redDeep],
  ['Green', C.green, '#2FB98A', '#064A37'],
  ['Rose', C.rose, '#FF6E9C', '#8F1540'],
  ['Brown', '#8A4B2A', '#B9723F', '#4F2713'],
  ['Black', '#191A24', '#363848', '#08080C'],
  ['White', '#FBFBF7', '#FFFFFF', '#E4E7F2'],
];

const FEATURED_WORK = [
  {
    id: 'wayfinder',
    title: 'KPRIET WayFinder',
    note: 'Seed Funded · 2026',
    projectId: 'wayfinder',
    text: 'Campus navigation app helping students and visitors find classrooms, laboratories, and blocks inside KPRIET.',
    image: `${BASE}/projects/wayfinder.png`,
  },
  {
    id: 'visiontrace',
    title: 'VisionTrace AI Pro-Defense',
    note: 'FastAPI · YOLO',
    projectId: 'visiontrace',
    text: 'Intelligent CCTV video analytics connecting detection, tracking, and OCR models to natural-language queries.',
    image: `${BASE}/projects/visiontrace.png`,
  },
  {
    id: 'fire-detection',
    title: 'AI Forest Fire Detection',
    note: 'NASA FIRMS',
    projectId: 'fire-detection',
    text: 'Early-warning forest fire detection system powered by NASA FIRMS satellite telemetry and map visualization.',
    image: `${BASE}/projects/fire-detection.png`,
  },
  {
    id: 'traffic-anpr',
    title: 'Traffic Analysis (ANPR)',
    note: 'Automated ANPR',
    projectId: 'traffic-anpr',
    text: 'Smart traffic analysis architecture for automated number plate recognition, vehicle tracking, and density analytics.',
    image: `${BASE}/projects/traffic-anpr.png`,
  },
  {
    id: 'optics',
    title: 'Optical Physics Suite',
    note: 'Live Demo · 2025',
    projectId: 'optics',
    text: 'Interactive educational site detailing optical physics principles with ray-optics diagrams and responsive layouts.',
    image: `${BASE}/projects/optics.png`,
  },
  {
    id: 'power-bi',
    title: 'Power BI Dashboards',
    note: 'DAX · KPI',
    projectId: 'power-bi',
    text: 'Executive dashboards analyzing complex datasets with DAX measures, dynamic slicers, and drill-through navigation.',
    image: `${BASE}/projects/power-bi.png`,
  },
];

const STUDIO_IMAGES = [
  { id: 'studio-internships', image: `${BASE}/projects/studio-internships.png` },
  { id: 'studio-arsenal', image: `${BASE}/projects/studio-arsenal.png` },
  { id: 'studio-trophies', image: `${BASE}/projects/studio-trophies.png` },
  { id: 'studio-certs', image: `${BASE}/projects/studio-certs.png` },
  { id: 'studio-leadership', image: `${BASE}/projects/studio-leadership.png` },
];

const MORE_PROJECTS = PROJECTS.filter((p) => !FEATURED_WORK.some((f) => f.projectId === p.id));

const NOTE_PALETTES = [
  { bg: '#FFF4B8', accent: '#1C2FD0', tilt: '-1.4deg' },
  { bg: '#E8F8F2', accent: '#0B7F5C', tilt: '1.1deg' },
  { bg: '#FFE8E2', accent: '#E5391B', tilt: '-0.8deg' },
  { bg: '#EEF0FF', accent: '#6432C4', tilt: '1.3deg' },
  { bg: '#FCE8F3', accent: '#D22B66', tilt: '-1.1deg' },
  { bg: '#FFF8E6', accent: '#D97706', tilt: '0.9deg' },
  { bg: '#FBFBF7', accent: '#1C2FD0', tilt: '-0.7deg' },
];

const STORY = [
  { year: '2024', title: 'Started B.E. CSE at KPRIET', text: 'Began Computer Science in Tiruppur, maintaining a 9.43/10 CGPA and building Python & C++ foundations.' },
  { year: '2025', title: 'Data Analytics & Core Systems', text: 'Built Power BI DAX dashboards, Optical Physics Suite, and earned Fortinet NSE & MathWorks credentials.' },
  { year: '2026', title: 'Three Industry Internships', text: 'Shipped full-stack & AI web work at InAmigos Foundation (Top 15/170), ThirenX, and Nxt Logic.' },
  { year: '2026', title: 'Campus Innovation Seed Funding', text: 'KPRIET WayFinder won seed funding; took 1st Place in AlgoAuction, Digital Escape Room & Fast and Curious.' },
  { year: 'Now', title: 'Intelligent AI & Full-Stack Builds', text: 'Engineering VisionTrace AI Pro-Defense, NASA FIRMS Fire Detection, BeamQR, and CodeZy.' },
];

const SPEEDS = [1, 2, 0.5];

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const paintCanvasRef = useRef<HTMLCanvasElement>(null);
  const brushesCanvasRef = useRef<HTMLCanvasElement>(null);

  const [paused, setPaused] = useState(false);
  const [speedVal, setSpeedVal] = useState(1);
  const [soundOn, setSoundOn] = useState(false);
  const [progress, setProgress] = useState<[number, number]>([0, 0]);
  const [activeTube, setActiveTube] = useState(0);
  const [brushSize, setBrushSize] = useState(42);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedInternship, setSelectedInternship] = useState<InternshipItem | null>(null);
  const [selectedAchievement, setSelectedAchievement] = useState<AchievementItem | null>(null);
  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const [tourActive, setTourActive] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'local-only'>('idle');
  const [savedMessages, setSavedMessages] = useState<Array<{
    id: string;
    name: string;
    email: string;
    message: string;
    createdAt: string;
  }>>([]);

  const activeTubeRef = useRef(0);
  const brushSizeRef = useRef(42);
  const actionsRef = useRef<{
    again: () => void;
    wipeEasel: () => void;
    saveEasel: () => void;
    pause: () => void;
    speed: () => void;
    sound: () => void;
    tour: () => void;
  } | null>(null);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('sudharshan_portfolio_messages') || '[]');
      if (Array.isArray(stored)) setSavedMessages(stored);
    } catch {
      setSavedMessages([]);
    }
  }, []);

  useEffect(() => {
    activeTubeRef.current = activeTube;
  }, [activeTube]);

  useEffect(() => {
    brushSizeRef.current = brushSize;
  }, [brushSize]);

  useEffect(() => {
    const paintEl = paintCanvasRef.current;
    const brushesEl = brushesCanvasRef.current;
    if (!paintEl || !brushesEl) return;

    const root = document.documentElement;
    const qs = new URLSearchParams(location.search);
    const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
    const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

    let ok = false;
    try {
      ok = !qs.has('flat') && Paint.init(paintEl) && Brushes.init(brushesEl);
    } catch (e) {
      console.error(e);
    }

    if (!ok) {
      root.classList.add('flat');
      $$<HTMLElement>('.piece').forEach((p) => {
        const item = FEATURED_WORK.find((w) => w.id === p.dataset.id);
        const shot = $('.shot', p);
        if (shot && item) shot.style.backgroundImage = `url(${item.image})`;
      });
      const portraitEl = $('.portrait');
      if (portraitEl) portraitEl.style.backgroundImage = `url(${BASE}/me-paint.png)`;
      return;
    }

    root.classList.add('painting');
    Crew.state.still = matchMedia('(prefers-reduced-motion: reduce)').matches && !qs.has('motion');
    if (qs.has('clean')) document.body.classList.add('clean');
    if (qs.has('speed')) {
      const sp = Math.max(0.25, Math.min(6, +(qs.get('speed') || 1)));
      Crew.state.speed = sp;
      setSpeedVal(sp);
    }

    let cancelled = false;
    let rafId = 0;

    const finished = new Set<string>();
    const pages: Record<string, Painting> = {};
    let easel: {
      pg: Painting;
      f: { x: number; y: number; w: number; h: number };
      b: { x: number; y: number; w: number; h: number };
      rect: [number, number, number, number];
      sketch: CrewTask[];
    } | null = null;
    let swarmed = false;

    const at = (pg: Painting, el: Element) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + scrollX - pg.x, y: r.top + scrollY - pg.y, w: r.width, h: r.height };
    };

    const job = (pg: Painting, key: string, y0: number, y1: number, o: Partial<CrewTask>) => {
      const t = Crew.add(Object.assign({ key, top: pg.y + y0, bottom: pg.y + y1 }, o));
      t.onDone = () => finished.add(key);
      if (finished.has(key)) t.redo = true;
      return t;
    };

    const scrub = (b: { x: number; y: number; w: number; h: number }, angle: number, width: number, gap: number, bow = 0.06, over = 0.5) => {
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      const L = Math.abs(b.w * c) + Math.abs(b.h * s) + width * over * 2;
      const D = Math.abs(b.w * s) + Math.abs(b.h * c);
      const n = Math.max(1, Math.ceil(D / (width * gap)));
      const out: [number, number][][] = [];
      for (let i = 0; i <= n; i++) {
        const d = -D / 2 + (D * i) / n;
        let t0 = 1e9;
        let t1 = -1e9;
        for (let k = 0; k <= 60; k++) {
          const t = -L / 2 + (L * k) / 60;
          const x = cx + c * t - s * d;
          const y = cy + s * t + c * d;
          if (x > b.x - width * 0.5 && x < b.x + b.w + width * 0.5 && y > b.y - width * 0.5 && y < b.y + b.h + width * 0.5) {
            t0 = Math.min(t0, t);
            t1 = Math.max(t1, t);
          }
        }
        if (t1 - t0 < width * 0.5) continue;
        const p: [number, number][] = [];
        for (let k = 0; k <= 4; k++) {
          const t = t0 + ((t1 - t0) * k) / 4;
          const w = d + Math.sin((k / 4) * Math.PI) * (t1 - t0) * bow;
          p.push([cx + c * t - s * w, cy + s * t + c * w]);
        }
        out.push(i % 2 ? p.reverse() : p);
      }
      return out;
    };

    const split = <T,>(a: T[], n: number): T[][] => {
      const out: T[][] = Array.from({ length: Math.min(n, a.length) }, () => []);
      a.forEach((v, i) => out[Math.min(out.length - 1, Math.floor((i / a.length) * out.length))].push(v));
      return out;
    };

    function headings(
      pg: Painting,
      list: { el: HTMLElement; colors: string[] | ((i: number, len: number) => string[]); order?: number; needs?: CrewTask[] | ((i: number) => CrewTask[]); rule?: string }[]
    ) {
      const m = document.createElement('canvas').getContext('2d', { willReadFrequently: false })!;
      const boxes = list.map((h) => at(pg, h.el));
      const x0 = Math.min(...boxes.map((b) => b.x)) - 20;
      const y0 = Math.min(...boxes.map((b) => b.y)) - 20;
      const x1 = Math.max(...boxes.map((b) => b.x + b.w)) + 20;
      const y1 = Math.max(...boxes.map((b) => b.y + b.h)) + 20;
      const k = Math.min(2, 4000 / Math.max(1, x1 - x0));
      m.canvas.width = Math.max(1, (x1 - x0) * k);
      m.canvas.height = Math.max(1, (y1 - y0) * k);
      m.scale(k, k);
      m.translate(-x0, -y0);
      m.fillStyle = '#fff';
      pg.maskRect = [x0, y0, x1 - x0, y1 - y0];
      const tasksOut: CrewTask[] = [];
      list.forEach((h, hi) => {
        const cs = getComputedStyle(h.el);
        const node = h.el.firstChild as Text;
        const text = node.data;
        const size = parseFloat(cs.fontSize);
        m.font = `${size}px "Dela Gothic One"`;
        m.textBaseline = 'alphabetic';
        const fm = m.measureText('H');
        const cap = fm.actualBoundingBoxAscent;
        const first = document.createRange();
        let gy0 = 1e9;
        let gy1 = 0;
        let charCount = 0;
        [...text].forEach((ch, i) => {
          if (ch === ' ') return;
          charCount++;
          const need = (typeof h.needs === 'function' ? h.needs(i) : h.needs) || [];
          first.setStart(node, i);
          first.setEnd(node, i + 1);
          const r = first.getBoundingClientRect();
          const x = r.left + scrollX - pg.x;
          const base = r.top + scrollY - pg.y + (r.height - fm.fontBoundingBoxAscent - fm.fontBoundingBoxDescent) / 2 + fm.fontBoundingBoxAscent;
          m.fillText(ch, x, base);
          const g = m.measureText(ch);
          const gx = x - g.actualBoundingBoxLeft;
          const gw = g.actualBoundingBoxLeft + g.actualBoundingBoxRight;
          const gy = base - g.actualBoundingBoxAscent;
          const gh = g.actualBoundingBoxAscent + g.actualBoundingBoxDescent;
          gy0 = Math.min(gy0, gy);
          gy1 = Math.max(gy1, gy + gh);
          const cols = typeof h.colors === 'function' ? h.colors(i, text.length) : h.colors;
          const w = cap * 0.47;
          const letterStrokes = LETTERS[ch] || LETTERS['I'];
          tasksOut.push(
            job(pg, `${pg.el.id}-h${hi}-${i}`, gy, gy + gh, {
              x: pg.x + gx,
              order: h.order ?? 1,
              needs: need,
              steps: letterStrokes.map((st) =>
                S.stroke(
                  pg,
                  st.pts.map(([a, b]) => [gx + a * gw, gy + b * gh]),
                  { width: w, c: cols, smooth: st.smooth, masked: true, body: 1.15, dry: 0.06, rag: 0.05 },
                  cap * 6.6 + 480
                )
              ),
            })
          );
        });
        const b = boxes[hi];
        const ln = (y: number): [number, number][] => [
          [b.x - 26, y + 1],
          [b.x + b.w * 0.5, y - 1],
          [b.x + b.w + 30, y],
        ];
        const rule = job(pg, `${pg.el.id}-r${hi}`, gy0, gy1, {
          kind: 'pencil',
          order: 0,
          needs: (typeof h.needs === 'function' ? [] : h.needs) || [],
          x: pg.x + b.x,
          steps: [ln(gy0), ln(gy1).reverse()].map((p) =>
            S.stroke(pg, p, { width: 2.4, c: [h.rule || C.graphite], body: 0.02, dry: 0.5, rag: 0.2, alpha: h.rule ? 0.5 : 0.55 }, 3600)
          ),
        });
        tasksOut.slice(-charCount).forEach((t) => (t.needs = [...t.needs, rule]));
      });
      pg.mask = Paint.maskFrom(m.canvas);
      return tasksOut;
    }

    const washes = (pg: Painting, els: HTMLElement[], color: string, o: Partial<CrewTask> & { tag?: string } = {}) =>
      els
        .map((el, i) => {
          if (el.classList.contains('washed')) return null;
          const b = at(pg, el);
          return job(
            pg,
            `${pg.el.id}-w-${o.tag || ''}${i}`,
            b.y,
            b.y + b.h,
            Object.assign({ order: 3, x: pg.x + b.x, steps: [S.wash(el, color)] }, o)
          );
        })
        .filter((x): x is CrewTask => Boolean(x));

    function framed(pg: Painting, id: string, el: Element, frame: Element, needs: CrewTask[], tag: string) {
      const f = at(pg, frame);
      const b = at(pg, el);
      const rect: [number, number, number, number] = [b.x, b.y, b.w, b.h];
      const y0 = f.y;
      const y1 = f.y + f.h;
      const o = { x: pg.x + f.x, order: 2 };
      const shade = job(pg, tag + '-shadow', y0, y1, {
        needs,
        time: 0.5,
        run: (_n, d) => {
          if (d > 0) Paint.shadow(pg, f.x + 4, f.y + 14, f.w, f.h, 30, 1 - Math.pow(1 - 0.5, d));
        },
      });
      const prime = split(scrub(f, 0, Math.min(120, f.h / 4), 0.62, 0, 0.2), 2).map((p, i) =>
        job(pg, `${tag}-prime${i}`, y0, y1, {
          ...o,
          order: 1,
          needs: [shade],
          steps: p.map((q) =>
            S.stroke(
              pg,
              q,
              { width: Math.min(120, f.h / 4), c: [C.white, '#FFFFFF', '#EEF0F6'], clip: [f.x, f.y, f.w, f.h], body: 0.2, dry: 0, rag: 0.1 },
              3600
            )
          ),
        })
      );
      const sketch = split(scrub(b, 0.5, 90, 0.62), 2).map((p, i) =>
        job(pg, `${tag}-pencil${i}`, y0, y1, {
          ...o,
          kind: 'pencil',
          needs: prime,
          steps: p.map((q) =>
            S.stroke(pg, q, { mode: 2, src: [id, 'pencil'], rect, width: 110, c: [C.graphite], alpha: 0.85, clip: rect }, 3400)
          ),
        })
      );
      return { f, b, rect, sketch, prime, o, y0, y1 };
    }

    function picture(pg: Painting, id: string, el: Element, frame: Element, needs: CrewTask[]) {
      const { b, rect, sketch, o, y0, y1 } = framed(pg, id, el, frame, needs, id);
      const W = Math.max(46, b.w / 8);
      const rough = split(scrub(b, -0.42, W, 0.6), 3).map((p, i) =>
        job(pg, `${id}-rough${i}`, y0, y1, {
          ...o,
          needs: sketch,
          steps: p.map((q) =>
            S.stroke(
              pg,
              q,
              { mode: 1, src: [id, 'paint'], rect, lod: 4.6, width: W, clip: rect, clipRag: 9, body: 1, dry: 0.3, rag: 0.2, c: ['#8890B8'] },
              3300
            )
          ),
        })
      );
      return split(scrub(b, 0.16, W * 0.62, 0.56, 0.03), 3).map((p, i) =>
        job(pg, `${id}-fine${i}`, y0, y1, {
          ...o,
          needs: rough,
          steps: p.map((q) =>
            S.stroke(
              pg,
              q,
              { mode: 1, src: [id, 'paint'], rect, lod: 0.2, width: W * 0.62, clip: rect, clipRag: 9, body: 0.3, dry: 0, rag: 0.12, c: ['#F4F0E0'] },
              3600
            )
          ),
        })
      );
    }

    function flood(pg: Painting, c: string[], o: { toEdge?: boolean } = {}) {
      const W = Math.max(150, Math.min(270, pg.w * 0.19));
      const n = Math.ceil((pg.h - W * 0.3) / (W * 0.72));
      const rows: [number, number][][] = [];
      let prev: CrewTask[] = [];
      for (let i = 0; i <= n; i++) {
        const y = Math.min(pg.h - (o.toEdge ? 0 : W * 0.6), W * 0.62 + i * W * 0.72);
        const a: [number, number][] = [
          [-W * 0.5, y],
          [pg.w * 0.3, y + W * 0.05],
          [pg.w * 0.7, y - W * 0.05],
          [pg.w + W * 0.5, y],
        ];
        rows.push(i % 2 ? a.reverse() : a);
      }
      const out: CrewTask[] = [];
      split(rows, Math.ceil(rows.length / 2)).forEach((p, i) => {
        const y0 = p[0][0][1] - W;
        const t = job(pg, `${pg.el.id}-flood${i}`, Math.max(0, y0), p[p.length - 1][0][1], {
          kind: 'wide',
          order: 0,
          needs: prev,
          steps: p.map((q) => S.stroke(pg, q, { width: W, c, body: 0.5, dry: 0.08, rag: 0.13 }, pg.w * 2.5 + 900)),
        });
        prev = [t];
        out.push(t);
      });
      return (y: number) => {
        const k = out.findIndex((t) => t.bottom - pg.y > y + 40);
        return [out[k < 0 ? out.length - 1 : k]];
      };
    }

    function hero() {
      const el = $('#home')!;
      const pg = (pages.home = new Painting(el, C.canvas));
      const s = at(pg, $('.sun', el)!);
      const cx = s.x + s.w / 2;
      const cy = s.y + s.h / 2;
      const R = s.w / 2;
      const W = R * 0.27;
      const spiral: [number, number][] = [];
      const turns = (R - W * 0.45) / (W * 0.66);
      for (let i = 0; i <= turns * 26; i++) {
        const a = (i / 26) * 6.283 - 1.9;
        const r = (i / 26) * W * 0.66;
        spiral.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      for (let i = 1; i <= 20; i++) {
        const a = turns * 6.283 - 1.9 + (i / 26) * 6.283;
        spiral.push([cx + Math.cos(a) * (R - W * 0.45), cy + Math.sin(a) * (R - W * 0.45)]);
      }
      const sun = job(pg, 'sun', s.y, s.y + s.h, {
        x: cx,
        order: 0,
        steps: [S.stroke(pg, spiral, { width: W, c: [C.yellow, C.yellowLight, C.orange], body: 1.5, dry: 0.03, rag: 0.14 }, R * 17)],
      });
      const rays: [number, number][][] = [];
      const N = 26;
      const pb = at(pg, $('.portrait', el)!);
      for (let i = 0; i < N; i++) {
        const a = (i / N) * 6.283 - 1.6;
        const r0 = R * 1.08;
        const r1 = R * (i % 2 ? 1.24 : 1.4);
        const xm = cx + Math.cos(a) * R * 1.24;
        const ym = cy + Math.sin(a) * R * 1.24;
        if (
          $$('h1 .paint', el).some((q) => {
            const l = at(pg, q);
            return xm > l.x - 20 && xm < l.x + l.w + 20 && ym > l.y - 4 && ym < l.y + l.h * 1.04;
          })
        )
          continue;
        if (ym > pb.y + pb.h * 0.6 && xm > pb.x && xm < pb.x + pb.w) continue;
        rays.push([
          [cx + Math.cos(a) * r0, cy + Math.sin(a) * r0],
          [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1],
        ]);
      }
      const beams = split(rays, 3).map((p, i) =>
        job(pg, `rays${i}`, s.y, s.y + s.h, {
          x: cx,
          needs: [sun],
          order: 2,
          steps: p.map((q, j) =>
            S.stroke(pg, q, { width: R * 0.072, c: j % 3 ? [C.yellow, C.yellowLight, C.orange] : [C.orange, C.yellow, C.redLight], body: 1.5, dry: 0.3, rag: 0.3 }, 900)
          ),
        })
      );
      const [hLeft, hRight] = $$<HTMLElement>('.paint', el);
      const blue = [C.blue, C.blueLight, C.blueDeep];
      const letters = headings(pg, [
        { el: hLeft, colors: blue, order: 0, needs: (i) => (i > 2 ? [sun] : []) },
        { el: hRight, colors: blue, order: 0, needs: (i) => (i === 0 ? [sun] : []) },
      ]);
      const b = pb;
      const rect: [number, number, number, number] = [b.x, b.y, b.w, b.h];
      const fade: [number, number] = [b.y + b.h * 0.72, b.y + b.h * 0.99];
      const clip: [number, number, number, number] = [b.x - 20, b.y - 20, b.w + 40, b.h + 40];
      const y0 = b.y;
      const y1 = b.y + b.h;
      const base = { src: ['me', 'paint'] as [string, 'paint'], rect, mode: 1, clip, clipRag: 44 };
      const P = (key: string, paths: [number, number][][], o: Record<string, unknown>, speed: number, needs: CrewTask[], order = 1, n = 3) =>
        split(paths, n).map((p, i) =>
          job(pg, key + i, y0, y1, {
            x: b.x,
            needs,
            order,
            kind: o.mode === 2 ? 'pencil' : 'brush',
            steps: p.map((q) => S.stroke(pg, q, { ...base, ...o }, speed)),
          })
        );
      const line = P('p-line', scrub(b, 0.55, 120, 0.6), { mode: 2, src: ['me', 'pencil'], width: 150, c: ['#22222A'], alpha: 0.92, fade }, 9000, [sun, ...beams, ...letters.slice(0, 3)], 0, 3);
      const block = P('p-block', scrub(b, -0.7, 96, 0.55), { width: 96, lod: 5, body: 1.1, dry: 0.22, rag: 0.22, fade, c: ['#8A5236'] }, 5200, line, 0, 5);
      const form = P('p-form', scrub(b, 0.35, 50, 0.56), { width: 50, lod: 2.4, body: 0.8, dry: 0.22, rag: 0.18, fade: [fade[0] - b.h * 0.03, fade[1] - b.h * 0.06], c: ['#B0714A'] }, 4700, block, 0, 6);
      P('p-fine', scrub({ ...b, h: b.h * 0.9 }, -0.5, 34, 0.54), { width: 34, lod: 0, body: 0.24, dry: 0, rag: 0.1, fade: [fade[0] - b.h * 0.05, fade[1] - b.h * 0.09], c: ['#C98A5E'] }, 4800, form, 0, 9);
      washes(pg, $$<HTMLElement>('.wash', el), C.blue, { order: 1, needs: [sun] });
    }

    function work() {
      const el = $('#work')!;
      const pg = (pages.work = new Painting(el, C.canvas));
      const wet = flood(pg, [C.blue, '#2A44EE', '#1424A8'], { toEdge: true });
      const hs = $$<HTMLElement>('.paint', el);
      headings(
        pg,
        hs.map((h) => ({ el: h, colors: [C.white, '#FFFFFF', '#FFE489'], needs: wet(at(pg, h).y + at(pg, h).h), rule: '#A9B6FF' }))
      );
      $$<HTMLElement>('.piece', el).forEach((p) => {
        const b = at(pg, p);
        const fine = picture(pg, p.dataset.id!, $('.shot', p)!, p, wet(b.y + b.h * 0.7));
        washes(pg, [$<HTMLElement>('.cap', p)!], C.blue, { tag: p.dataset.id, needs: fine.slice(0, 1) });
      });
      washes(pg, $$<HTMLElement>('.work-top .wash', el), C.yellow, { tag: 'top', needs: wet(at(pg, $('.work-top', el)!).y + 200) });
      $$<HTMLElement>('.more-builds .wash', el).forEach((a, i) => {
        const b = at(pg, a);
        washes(pg, [a], C.yellow, { tag: 'mb' + i, needs: wet(b.y + b.h) });
      });
    }

    function paintedBand(id: string, floodColors: string[], headColors: string[], ruleColor: string, splashPal: string[]) {
      const el = $(`#${id}`)!;
      const pg = (pages[id] = new Painting(el, C.canvas));
      const wet = flood(pg, floodColors, { toEdge: true });
      const hs = $$<HTMLElement>('.paint', el);
      headings(
        pg,
        hs.map((h) => ({ el: h, colors: headColors, needs: wet(at(pg, h).y + at(pg, h).h), rule: ruleColor }))
      );
      $$<HTMLElement>('.studio-frame', el).forEach((f) => {
        const b = at(pg, f);
        picture(pg, f.dataset.id!, $('.shot', f)!, f, wet(b.y + b.h * 0.7));
      });
      // Paint extra accent splashes in the band
      const topSplash = at(pg, el);
      job(pg, `${id}-accent`, 20, 160, {
        order: 1,
        needs: wet(140),
        x: pg.x + topSplash.w * 0.75,
        steps: [
          S.stroke(
            pg,
            [
              [pg.w * 0.58, 70],
              [pg.w * 0.76, 48],
              [pg.w * 0.94, 82],
            ],
            { width: 46, c: splashPal, body: 1.5, dry: 0.16, rag: 0.25, alpha: 0.9 },
            2100
          ),
        ],
      });
      $$<HTMLElement>('.wash', el).forEach((w, i) => {
        const b = at(pg, w);
        washes(pg, [w], C.yellow, { tag: `${id}-${i}`, needs: wet(b.y + b.h) });
      });
    }

    function story() {
      const el = $('#story')!;
      const pg = (pages.story = new Painting(el, C.canvas));
      const hs = $$<HTMLElement>('.paint', el);
      headings(pg, hs.map((h) => ({ el: h, colors: [C.red, C.redLight, C.redDeep] })));
      const rows = $$('.year', el).map((y) => at(pg, y));
      const H = rows[0].h;
      const w = pg.w;
      const gap = rows.length > 1 ? rows[1].y - rows[0].y : 240;
      const pts: [number, number][] = [];
      const R = gap / 2;
      const far = Math.max(R * 0.55, w * 0.04);
      rows.forEach((r, i) => {
        const y = r.y + H / 2;
        const dir = i % 2 ? -1 : 1;
        const a = dir > 0 ? far + R * 0.4 : w - far - R * 0.4;
        const b = w - a;
        const n = Math.max(6, Math.min(24, Math.round(Math.abs(b - a) / 26)));
        const gapX = Math.abs(b - a) / n;
        if (!i) for (let x = -H; x < a - gapX * 0.5; x += gapX) pts.push([x, y]);
        for (let k = 0; k <= n; k++) {
          const q = k / n;
          pts.push([a + (b - a) * q, y + Math.sin(q * 10 + i) * H * 0.035 * Math.sin(q * Math.PI)]);
        }
        if (i < rows.length - 1) {
          for (let k = 1; k < 16; k++) {
            const t = (k / 16) * Math.PI;
            pts.push([b + dir * Math.sin(t) * R * 0.62, y + R * (1 - Math.cos(t))]);
          }
        } else {
          for (let x = gapX; x < far + R + H + gapX; x += gapX) pts.push([b + dir * x, y]);
        }
      });
      let line: Stroke | null = null;
      const make = () =>
        (line =
          line ||
          new Stroke(pg, pts, {
            mode: 3,
            width: H * 1.02,
            body: 1.25,
            dry: 0,
            rag: 0.1,
            pal: [C.blue, C.green, C.red, C.rose, C.violet, C.blue],
            c: [C.blue],
          }));
      const L = make().len;
      const per = rows.map((r, i) => (i === rows.length - 1 ? 1 : (((r.y - rows[0].y) / gap) * (w - 2 * far + R * 1.6) + w - far * 0.5) / L));
      let prev: CrewTask[] = [];
      const cols = [C.blue, C.green, C.red, C.rose, C.violet];
      const splashPals: [string, string, string][] = [
        [C.yellow, C.yellowLight, C.orange],
        [C.rose, '#FF6E9C', '#8F1540'],
        [C.green, '#2FB98A', '#064A37'],
        [C.blue, C.blueLight, C.blueDeep],
        [C.violet, '#8C5CE6', '#461C94'],
      ];
      rows.forEach((r, i) => {
        const t = job(pg, `story-band${i}`, i ? rows[i - 1].y : r.y, r.y + H, {
          order: 0,
          needs: prev,
          x: i % 2 ? pg.w : 0,
          steps: [S.part(pg, make, Math.min(1, per[i]), 2300, cols[i], H * 1.02)],
        });
        prev = [t];
        const li = $$('li', el)[i];
        washes(pg, $$<HTMLElement>('.wash', li), i ? cols[i] : C.blue, { tag: 'y' + i, order: 1, needs: [t] });
        // Paint colorful corner dabs on the open opposite side of each milestone so there is no empty white space
        const openX = i % 2 ? pg.w * 0.16 : pg.w * 0.82;
        const openY = r.y + H * 1.25;
        job(pg, `story-dab-${i}`, openY - 40, openY + 40, {
          order: 1,
          needs: [t],
          x: pg.x + openX,
          steps: [
            S.stroke(
              pg,
              [
                [openX - 55, openY - 12],
                [openX, openY + 14],
                [openX + 55, openY - 8],
              ],
              { width: 48, c: splashPals[i % splashPals.length], body: 1.4, dry: 0.22, rag: 0.28, alpha: 0.72 },
              1700
            ),
          ],
        });
      });
    }

    function play() {
      const el = $('#paint-me')!;
      const pg = (pages.play = new Painting(el, C.canvas));
      const wet = flood(pg, [C.yellow, '#FFD02E', '#FFAE12'], { toEdge: true });
      const hs = $$<HTMLElement>('.paint', el);
      const all = wet(1e9);
      headings(
        pg,
        hs.map((h) => ({ el: h, colors: [C.blue, C.blueLight, C.blueDeep], needs: wet(at(pg, h).y + at(pg, h).h) }))
      );
      washes(pg, $$<HTMLElement>('.wash', el), C.blue, { needs: all });
      const box = $('.easel', el)!;
      const f = framed(pg, 'me', box, box, all, 'easel');
      $$('.tubes button', el).forEach((b, i) => {
        const r = at(pg, b);
        const cx = r.x + r.w / 2;
        const cy = r.y + r.h / 2;
        const q = r.w / 62;
        const p: [number, number][] = [];
        for (let k = 0; k < 34; k++) p.push([cx + Math.cos(k * 0.42) * k * 0.52 * q, cy + Math.sin(k * 0.42) * k * 0.52 * q]);
        job(pg, `tube${i}`, r.y, r.y + r.h, {
          x: r.x + pg.x,
          order: 2,
          needs: all,
          steps: [S.stroke(pg, p, { width: 23 * q, c: TUBES[i].slice(1), body: 2.1, dry: 0, rag: 0.16 }, 420)],
        });
      });
      easel = { pg, ...f };
    }

    function hello() {
      const el = $('#hello')!;
      const pg = (pages.hello = new Painting(el, C.yellow));
      const plan = sunsetPlan(pg.w, pg.h);
      const keep = [...$$('.paint', el), ...$$('.wash', el)].map((e) => at(pg, e));
      const size = (n: number) => Math.ceil(n / (innerWidth < 760 ? 14 : 11));
      const lay = (name: string, list: typeof plan.mid, n: number, speed: number, needs: CrewTask[]) =>
        split(list, n).map((p, i) => {
          const ys = p.map((q) => q.pts[0][1]);
          return job(pg, `sunset-${name}${i}`, Math.min(...ys), Math.max(...ys) + 20, {
            needs,
            order: 0,
            x: pg.x + p[0].pts[0][0],
            swarm: true,
            steps: p.map((q) => S.stroke(pg, q.pts, q.o, speed)),
          });
        });
      plan.top = plan.top.filter(
        (q) => !q.pts.some(([x, y]) => keep.some((b) => x > b.x - 26 && x < b.x + b.w + 26 && y > b.y - 14 && y < b.y + b.h + 14))
      );
      const under = lay('under', plan.base[0], size(plan.base[0].length * 6), 4200, []);
      const base = lay('base', plan.base[1], size(plan.base[1].length * 6), 4200, under);
      const mid = lay('mid', plan.mid, size(plan.mid.length), 2700, base);
      lay('top', plan.top, size(plan.top.length), 1100, mid);
      const under2 = (e: Element) => {
        const b = at(pg, e);
        return mid.filter((t) => t.top - pg.y < b.y + b.h + 20 && t.bottom - pg.y > b.y - 20);
      };
      headings(
        pg,
        $$<HTMLElement>('.paint', el).map((h) => ({ el: h, colors: [C.white, '#FFFFFF', '#FFE489'], needs: under2(h), order: 1, rule: '#FFFFFF' }))
      );
      $$<HTMLElement>('.wash', el).forEach((w, i) => washes(pg, [w], C.yellow, { needs: under2(w), order: 1, tag: 'h' + i }));
    }

    let width = 0;
    const count = () => setProgress(Crew.progress());
    Crew.changed = count;

    function build() {
      width = root.clientWidth;
      Paint.clear();
      Crew.reset();
      easel = null;
      Paint.resize();
      Brushes.resize();
      hero();
      work();
      paintedBand('experience', [C.green, '#0E9F74', '#065A42'], [C.white, '#FFFFFF', '#FFE489'], '#A6F2D6', [C.yellow, C.yellowLight, C.orange]);
      story();
      paintedBand('achievements', [C.rose, '#E33C7A', '#9A1747'], [C.white, '#FFFFFF', '#FFE489'], '#FFC4DA', [C.yellow, C.yellowLight, C.orange]);
      paintedBand('certs', [C.violet, '#7946D9', '#441B94'], [C.white, '#FFFFFF', '#FFE489'], '#D6C2FF', [C.green, '#2FB98A', '#064A37']);
      paintedBand('leadership', [C.red, '#F05336', '#A81C10'], [C.white, '#FFFFFF', '#FFE489'], '#FFD0C2', [C.yellow, C.yellowLight, C.orange]);
      play();
      hello();
      Crew.hire('wide', 1);
      Crew.hire('pencil', 3);
      Crew.hire('brush', 11);
      swarmed = false;
      Crew.tasks.filter((t) => t.redo).forEach((t) => Crew.instant(t));
      count();
    }

    const again = () => {
      finished.clear();
      $$('.washed').forEach((e) => {
        e.classList.remove('washed');
        e.classList.add('wash');
        (e as HTMLElement).style.removeProperty('--w');
      });
      $$('.wash').forEach((e) => (e as HTMLElement).style.removeProperty('--w'));
      root.classList.add('touring');
      scrollTo(0, 0);
      build();
      requestAnimationFrame(() => root.classList.remove('touring'));
    };

    const mine = new Crew.Agent('brush');
    Object.assign(mine, { kind: 'flat', handle: '#B3201A', tip: '#17161A', on: false, z: 26 });
    let live: Stroke | null = null;
    let trail: [number, number][] = [];
    const easelBox = $<HTMLElement>('.easel')!;
    const local = (e: PointerEvent): [number, number] => [e.pageX - easel!.pg.x, e.pageY - easel!.pg.y];
    const brushW = () => brushSizeRef.current * Math.min(1, innerWidth / 900 + 0.3);

    const onEnter = (e: PointerEvent) => {
      mine.on = true;
      mine.x = e.pageX;
      mine.y = e.pageY;
    };
    const onLeave = () => {
      if (!live) mine.on = false;
    };
    const onDown = (e: PointerEvent) => {
      if (!easel || !easel.sketch.every((t) => t.done)) return;
      easelBox.setPointerCapture(e.pointerId);
      mine.on = true;
      trail = [local(e)];
      mine.tx = e.pageX;
      mine.ty = e.pageY;
      live = new Stroke(easel.pg, [trail[0], [trail[0][0] + 0.5, trail[0][1]]], {
        width: brushW(),
        c: TUBES[activeTubeRef.current].slice(1),
        body: 1.35,
        dry: 0,
        rag: 0.16,
        clip: easel.rect,
        live: true,
      });
    };
    const onMove = (e: PointerEvent) => {
      mine.tx = e.pageX;
      mine.ty = e.pageY;
      if (!live || !easel) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const q of evs) {
        const p = local(q);
        const l = trail[trail.length - 1];
        if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 5) {
          trail.push([l[0] + (p[0] - l[0]) * 0.75, l[1] + (p[1] - l[1]) * 0.75]);
        }
      }
    };
    const lift = (e: PointerEvent) => {
      live = null;
      if (e.pointerType === 'touch') mine.on = false;
    };
    easelBox.addEventListener('pointerenter', onEnter);
    easelBox.addEventListener('pointerleave', onLeave);
    easelBox.addEventListener('pointerdown', onDown);
    easelBox.addEventListener('pointermove', onMove);
    easelBox.addEventListener('pointerup', lift);
    easelBox.addEventListener('pointercancel', lift);

    function minePaint(dt: number) {
      if (!mine.on) return;
      const px = mine.x;
      const py = mine.y;
      const k = 1 - Math.exp(-dt * 26);
      if (live && trail.length > 2) {
        const u = live.u;
        live.setPath(trail.length > 3 ? Paint.curve(trail) : trail);
        live.u = Math.min(u, live.len);
        live.paintTo(live.len - live.o.width * 0.12);
      }
      mine.x += ((mine.tx ?? mine.x) - mine.x) * k;
      mine.y += ((mine.ty ?? mine.y) - mine.y) * k;
      mine.z += ((live ? 0 : 26) - mine.z) * k;
      mine.size += (Math.max(9, brushW() * 0.84) - mine.size) * k;
      mine.len = mine.length(mine.size);
      mine.paint = TUBES[activeTubeRef.current][1];
      mine.load = 0.72;
      const vx = (mine.x - px) / dt;
      const vy = (mine.y - py) / dt;
      mine.vx += (vx - mine.vx) * 0.3;
      mine.vy += (vy - mine.vy) * 0.3;
      const v = Math.hypot(mine.vx, mine.vy);
      const B = live ? mine.len * 0.16 * Math.min(1, v / 500) : 0;
      mine.bx += ((v > 5 ? (mine.vx / v) * B : 0) - mine.bx) * 0.3;
      mine.by += ((v > 5 ? (mine.vy / v) * B : 0) - mine.by) * 0.3;
      if (v > 60) {
        const r = Math.atan2(mine.vy, mine.vx);
        const d = ((((r - mine.roll) % Math.PI) + Math.PI * 1.5) % Math.PI) - Math.PI / 2;
        mine.roll += d * 0.25;
      }
      if (live) Crew.state.press += Math.min(2, v / 400);
    }

    const wipeEasel = () => {
      for (const t of Crew.tasks) {
        if (/^easel-(prime|pencil)/.test(t.key)) {
          t.done = false;
          t.busy = false;
          t.steps.forEach((s) => (s.live = null));
          Crew.agents.forEach((a) => a.task === t && a.drop());
          finished.delete(t.key);
        }
      }
      count();
    };
    const saveEasel = () => {
      if (!easel) return;
      const [x, y, w, h] = easel.rect;
      const cv = Paint.snapshot(easel.pg, x, y, w, h, 1400 / w);
      const a = document.createElement('a');
      a.download = 'sudharshan-painted-by-me.png';
      a.href = cv.toDataURL('image/png');
      a.click();
    };

    let tour = qs.has('tour');
    setTourActive(tour);
    const togglePause = () => {
      Crew.state.paused = !Crew.state.paused;
      setPaused(Crew.state.paused);
    };
    const cycleSpeed = () => {
      const next = SPEEDS[(SPEEDS.indexOf(Crew.state.speed) + 1) % 3];
      Crew.state.speed = next;
      setSpeedVal(next);
    };
    const toggleSound = () => {
      const on = Sound.toggle();
      setSoundOn(on);
    };
    const toggleTour = () => {
      tour = !tour;
      setTourActive(tour);
    };
    actionsRef.current = { again, wipeEasel, saveEasel, pause: togglePause, speed: cycleSpeed, sound: toggleSound, tour: toggleTour };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement)?.matches?.('input, textarea')) return;
      const k = e.key.toLowerCase();
      if (k === ' ' && e.target === document.body) {
        e.preventDefault();
        togglePause();
      } else if (k === 's') cycleSpeed();
      else if (k === 'm') toggleSound();
      else if (k === 'r') again();
      else if (k === 'h') document.body.classList.toggle('clean');
      else if (k === 't') toggleTour();
      else if (k === 'f') document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen();
      else if (k === 'escape') {
        setSelectedProject(null);
        setSelectedInternship(null);
        setSelectedAchievement(null);
        setContactOpen(false);
      }
    };
    const stopTour = () => {
      if (tour) {
        tour = false;
        setTourActive(false);
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      Paint.lamp.tx = e.clientX / innerWidth;
      Paint.lamp.ty = (e.clientY / innerHeight) * 0.8 - 0.1;
    };
    addEventListener('keydown', onKeyDown);
    for (const n of ['wheel', 'touchstart', 'pointerdown']) addEventListener(n, stopTour, { passive: true });
    addEventListener('pointermove', onPointerMove, { passive: true });

    let resizeTimer: number;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (root.clientWidth !== width || innerWidth > 820) build();
      }, 220);
    };
    addEventListener('resize', onResize);

    const onLost = (e: Event) => e.preventDefault();
    const onRestored = () => {
      Paint.setup();
      build();
    };
    paintEl.addEventListener('webglcontextlost', onLost);
    paintEl.addEventListener('webglcontextrestored', onRestored);

    let ty = 0;
    let tv = 0;
    function drive(dt: number) {
      if (!tour) {
        ty = scrollY;
        tv = 0;
        root.classList.remove('touring');
        return;
      }
      root.classList.add('touring');
      const max = root.scrollHeight - innerHeight;
      if (Math.abs(ty - scrollY) > 4) ty = scrollY;
      const want = Crew.waiting() ? 0 : innerHeight * 0.62;
      tv += (want - tv) * (1 - Math.exp(-dt * 3));
      ty = Math.min(max, ty + tv * dt);
      scrollTo(0, ty);
      if (ty >= max - 1 && !Crew.waiting()) {
        tour = false;
        setTourActive(false);
      }
    }

    const bar = $('.bar')!;
    const secs = $$<HTMLElement>('main section');
    const links = $$<HTMLAnchorElement>('.bar nav a');
    let lastY = 0;
    function header() {
      const y = scrollY;
      let cur = secs[0];
      for (const s of secs) if (s.offsetTop <= y + 60) cur = s;
      bar.classList.toggle('light', cur.dataset.ink === 'light');
      bar.classList.toggle('moved', y > 60);
      if (Math.abs(y - lastY) > 6) {
        bar.classList.toggle('away', y > lastY && y > innerHeight * 0.4);
        lastY = y;
      }
      links.forEach((a) => (a.hash === '#' + cur.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    }

    (async () => {
      await Promise.all([
        document.fonts.load('80px "Dela Gothic One"', 'SUDHARSHAN'),
        document.fonts.load('18px "Instrument Sans"'),
        decodePicture('me', `${BASE}/me-paint.png`, { isPortrait: true, radius: 4, tone: 0.28 }),
        ...FEATURED_WORK.map((w) => decodePicture(w.id, w.image, { isPortrait: false, radius: 2, tone: 0.14 })),
        ...STUDIO_IMAGES.map((s) => decodePicture(s.id, s.image, { isPortrait: false, radius: 2, tone: 0.14 })),
      ]);
      if (cancelled) return;

      build();
      let last = performance.now();
      const frame = (t: number) => {
        if (cancelled) return;
        const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000));
        last = t;
        drive(dt);
        Crew.update(dt);
        minePaint(dt);
        if (!swarmed && !Crew.state.still && Crew.tasks.some((j) => j.swarm && !j.done && j.top < scrollY + innerHeight * 0.9)) {
          swarmed = true;
          Crew.hire('brush', innerWidth < 760 ? 12 : 42, { temp: true });
        }
        Paint.render();
        const list = Crew.agents.filter((a) => a.seen).map((a) => ({ ...a, y: a.y - scrollY }));
        if (mine.on) list.push({ ...mine, y: mine.y - scrollY });
        list.sort((a, b) => a.y - b.y);
        Brushes.draw(list);
        Sound.update(Crew.state.activity, t / 1000);
        header();
        rafId = requestAnimationFrame(frame);
      };
      rafId = requestAnimationFrame(frame);
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      easelBox.removeEventListener('pointerenter', onEnter);
      easelBox.removeEventListener('pointerleave', onLeave);
      easelBox.removeEventListener('pointerdown', onDown);
      easelBox.removeEventListener('pointermove', onMove);
      easelBox.removeEventListener('pointerup', lift);
      easelBox.removeEventListener('pointercancel', lift);
      removeEventListener('keydown', onKeyDown);
      for (const n of ['wheel', 'touchstart', 'pointerdown']) removeEventListener(n, stopTour);
      removeEventListener('pointermove', onPointerMove);
      removeEventListener('resize', onResize);
      paintEl.removeEventListener('webglcontextlost', onLost);
      paintEl.removeEventListener('webglcontextrestored', onRestored);
      Sound.reset();
      Paint.clear();
      Crew.reset();
    };
  }, []);

  const openProject = (projectId: string) => {
    const found = PROJECTS.find((p) => p.id === projectId);
    if (found) setSelectedProject(found);
  };

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) return;
    setFormStatus('sending');
    const saved = {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
      name: formState.name.trim(),
      email: formState.email.trim(),
      message: formState.message.trim(),
      createdAt: new Date().toISOString(),
    };
    const next = [saved, ...savedMessages].slice(0, 500);
    try {
      localStorage.setItem('sudharshan_portfolio_messages', JSON.stringify(next));
      setSavedMessages(next);
    } catch {
      setFormStatus('error');
      return;
    }
    if (!CONTACT_ENDPOINT) {
      setFormStatus('local-only');
      return;
    }
    try {
      const body = new FormData();
      body.append('name', saved.name);
      body.append('email', saved.email);
      body.append('message', saved.message);
      await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        mode: 'no-cors',
        body,
      });
      setFormStatus('sent');
      setFormState({ name: '', email: '', message: '' });
    } catch {
      setFormStatus('error');
    }
  };

  return (
    <div ref={rootRef}>
      <a className="skip" href="#work">
        Skip to the work
      </a>
      <div className="surface" aria-hidden="true">
        <canvas ref={paintCanvasRef} id="paint" />
      </div>

      <header className="bar">
        <a className="name" href="#home">
          {PROFILE.name}
        </a>
        <nav id="section-nav" className={mobileNavOpen ? 'mobile-open' : ''} aria-label="Sections">
          <a href="#work" onClick={() => setMobileNavOpen(false)}>Work</a>
          <a href="#experience" onClick={() => setMobileNavOpen(false)}>Experience</a>
          <a href="#story" onClick={() => setMobileNavOpen(false)}>Story</a>
          <a href="#paint-me" onClick={() => setMobileNavOpen(false)}>Paint me</a>
          <a href="#hello" onClick={() => setMobileNavOpen(false)}>Contact</a>
        </nav>
        <button
          type="button"
          className="nav-toggle"
          aria-controls="section-nav"
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen((open) => !open)}
        >
          {mobileNavOpen ? 'Close' : 'Menu'}
        </button>
      </header>

      <main>
        <section id="home" className="hero" data-ink="dark">
          <h1 aria-label={PROFILE.name}>
            <span className="paint">SUDHAR</span>
            <span className="paint">SHAN</span>
          </h1>
          <div className="sun" />
          <div className="portrait" role="img" aria-label="Painted portrait of Sudharshan S in front of a yellow sun" />
          <div className="hero-left">
            <p className="lead wash">{PROFILE.aboutStatement}</p>
            <p className="acts wash">
              <a className="button" href="#work">
                See the work
              </a>
              <a className="link" href={PROFILE.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              <a className="link" href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </p>
          </div>
          <div className="hero-right">
            <p className="wash">
              B.E. CSE (2nd Year) at <a href="#story">KPRIET</a> · {PROFILE.cgpa}/10 CGPA. Twelve brushes are painting this portfolio live.
            </p>
            <p className="wash">
              {PROFILE.availability} · {PROFILE.location} · Tamil, English &amp; German.
            </p>
          </div>
        </section>

        <section id="work" className="work" data-ink="light">
          <div className="work-top">
            <h2 aria-label="Things I built">
              <span className="paint">THINGS</span>
              <span className="paint">I BUILT</span>
            </h2>
            <p className="wash">Each one starts as a pencil sketch. Hover to preview or click any build to inspect.</p>
          </div>
          <div className="wall">
            {FEATURED_WORK.map((w) => (
              <button
                key={w.id}
                type="button"
                className="piece"
                data-id={w.id}
                onClick={() => openProject(w.projectId)}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') {
                    const done = Crew.tasks.filter((t) => t.key.startsWith(w.id + '-')).every((t) => t.done);
                    if (done && !Crew.state.still) e.currentTarget.classList.add('playing');
                  }
                }}
                onPointerLeave={(e) => e.currentTarget.classList.remove('playing')}
                onFocus={(e) => {
                  const done = Crew.tasks.filter((t) => t.key.startsWith(w.id + '-')).every((t) => t.done);
                  if (done && !Crew.state.still) e.currentTarget.classList.add('playing');
                }}
                onBlur={(e) => e.currentTarget.classList.remove('playing')}
              >
                <div className="shot">
                  <img src={w.image} alt={w.title} loading="lazy" />
                </div>
                <div className="cap wash">
                  <div>
                    <h3>{w.title}</h3>
                    {w.note && <span>{w.note}</span>}
                  </div>
                  <p>{w.text}</p>
                </div>
              </button>
            ))}
          </div>

          <PaintTrain projects={MORE_PROJECTS} onSelectProject={(p) => setSelectedProject(p)} />
        </section>

        <section id="experience" className="painted-band" data-ink="light">
          <h2 aria-label="Experience">
            <span className="paint">EXPERIENCE</span>
          </h2>
          <div className="apps">
            <div className="studio-left">
              <h3 className="wash">Internships &amp; industry experience</h3>
              <div className="studio-frame" data-id="studio-internships">
                <div className="shot">
                  <img src={`${BASE}/projects/studio-internships.png`} alt="Studio desk illustration" loading="lazy" />
                </div>
              </div>
            </div>
            <div className="sticky-grid">
              {INTERNSHIPS.map((intern, i) => {
                const pal = NOTE_PALETTES[i % NOTE_PALETTES.length];
                return (
                  <button
                    key={intern.id}
                    type="button"
                    className="sticky-note wash"
                    style={
                      {
                        '--note-bg': pal.bg,
                        '--note-accent': pal.accent,
                        '--tilt': pal.tilt,
                        '--sway-delay': `${(i * 0.4).toFixed(2)}s`,
                      } as React.CSSProperties
                    }
                    onClick={() => setSelectedInternship(intern)}
                  >
                    <span className="note-badge">{intern.duration}</span>
                    <b>
                      {intern.organization} — {intern.role}
                    </b>
                    <p>{intern.description}</p>
                    <span className="note-foot">
                      {intern.highlight ? `★ ${intern.highlight}` : 'Click to inspect details →'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="apps">
            <div className="studio-left">
              <h3 className="wash">Technical arsenal &amp; AI tools</h3>
              <div className="studio-frame" data-id="studio-arsenal">
                <div className="shot">
                  <img src={`${BASE}/projects/studio-arsenal.png`} alt="Technical arsenal studio illustration" loading="lazy" />
                </div>
              </div>
            </div>
            <div className="punch-grid">
              {SKILL_GROUPS.map((grp, idx) => (
                <div key={grp.group} className="punch-card wash">
                  <div className="punch-holes" aria-hidden="true">
                    {Array.from({ length: 10 }).map((_, h) => (
                      <span key={h} />
                    ))}
                  </div>
                  <div className="punch-serial">CARD-0{idx + 1} // STACK</div>
                  <b>{grp.group}</b>
                  <div className="punch-chips">
                    {grp.items.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className={`punch-chip${activeSkill === item ? ' active' : ''}`}
                        onClick={() => setActiveSkill(activeSkill === item ? null : item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <div className="punch-card wash">
                <div className="punch-holes" aria-hidden="true">
                  {Array.from({ length: 10 }).map((_, h) => (
                    <span key={h} />
                  ))}
                </div>
                <div className="punch-serial">CARD-07 // GROWTH</div>
                <b>Currently Learning</b>
                <div className="punch-chips">
                  {PROFILE.currentlyLearning.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`punch-chip${activeSkill === item ? ' active' : ''}`}
                      onClick={() => setActiveSkill(activeSkill === item ? null : item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="story" className="story" data-ink="dark">
          <h2 aria-label="How I got here">
            <span className="paint">HOW I</span>
            <span className="paint">GOT HERE</span>
          </h2>
          <ol>
            {STORY.map((s, idx) => (
              <li key={idx}>
                <div className="year wash">{s.year}</div>
                <div className="tale wash">
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="achievements" className="painted-band" data-ink="light">
          <h2 aria-label="Honors and wins">
            <span className="paint">HONORS</span>
            <span className="paint">AND WINS</span>
          </h2>
          <div className="apps">
            <div className="studio-left">
              <h3 className="wash">Achievements &amp; hackathons</h3>
              <div className="studio-frame" data-id="studio-trophies">
                <div className="shot">
                  <img src={`${BASE}/projects/studio-trophies.png`} alt="Hackathon trophies illustration" loading="lazy" />
                </div>
              </div>
            </div>
            <div className="sticky-grid">
              {ACHIEVEMENTS.map((a, i) => {
                const pal = NOTE_PALETTES[i % NOTE_PALETTES.length];
                return (
                  <button
                    key={a.id}
                    type="button"
                    className="sticky-note wash"
                    style={
                      {
                        '--note-bg': pal.bg,
                        '--note-accent': pal.accent,
                        '--tilt': pal.tilt,
                        '--sway-delay': `${(i * 0.35).toFixed(2)}s`,
                      } as React.CSSProperties
                    }
                    onClick={() => setSelectedAchievement(a)}
                  >
                    <span className="note-badge">{a.rank}</span>
                    <b>{a.title}</b>
                    <p>{a.description}</p>
                    <span className="note-foot">{a.organization}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section id="certs" className="painted-band" data-ink="light">
          <h2 aria-label="Verified credentials">
            <span className="paint">CERTS</span>
          </h2>
          <div className="apps">
            <div className="studio-left">
              <h3 className="wash">Verified certifications</h3>
              <div className="studio-frame" data-id="studio-certs">
                <div className="shot">
                  <img src={`${BASE}/projects/studio-certs.png`} alt="Verified certifications illustration" loading="lazy" />
                </div>
              </div>
            </div>
            <div className="punch-grid">
              {CERTIFICATIONS.map((c, idx) => (
                <div key={c.id} className="punch-card wash">
                  <div className="punch-holes" aria-hidden="true">
                    {Array.from({ length: 10 }).map((_, h) => (
                      <span key={h} />
                    ))}
                  </div>
                  <div className="punch-serial">
                    CERT-{String(idx + 1).padStart(2, '0')} // {c.issuer.toUpperCase()}
                  </div>
                  <b>{c.title}</b>
                  <p style={{ fontSize: 15, color: 'var(--soft)' }}>{c.note}</p>
                  {c.pdfLink ? (
                    <a className="cert-link" href={c.pdfLink} target="_blank" rel="noopener noreferrer">
                      View PDF Credential ↗
                    </a>
                  ) : (
                    <span className="cert-pill">Verified Credential</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="leadership" className="painted-band" data-ink="light">
          <h2 aria-label="Campus and FAQ">
            <span className="paint">CAMPUS</span>
            <span className="paint">AND FAQ</span>
          </h2>
          <div className="apps">
            <div className="studio-left">
              <h3 className="wash">Leadership &amp; FAQ</h3>
              <div className="studio-frame" data-id="studio-leadership">
                <div className="shot">
                  <img src={`${BASE}/projects/studio-leadership.png`} alt="Campus leadership and stage illustration" loading="lazy" />
                </div>
              </div>
            </div>
            <div className="sticky-grid">
              {LEADERSHIP.map((l, i) => {
                const pal = NOTE_PALETTES[(i + 1) % NOTE_PALETTES.length];
                return (
                  <div
                    key={l.organization}
                    className="sticky-note wash"
                    style={
                      {
                        '--note-bg': pal.bg,
                        '--note-accent': pal.accent,
                        '--tilt': pal.tilt,
                        '--sway-delay': `${(i * 0.4).toFixed(2)}s`,
                      } as React.CSSProperties
                    }
                  >
                    <span className="note-badge">{l.role}</span>
                    <b>{l.organization}</b>
                    <p>{l.description}</p>
                  </div>
                );
              })}
              {FAQS.map((f, i) => {
                const pal = NOTE_PALETTES[(i + 4) % NOTE_PALETTES.length];
                return (
                  <div
                    key={f.q}
                    className="sticky-note wash"
                    style={
                      {
                        '--note-bg': pal.bg,
                        '--note-accent': pal.accent,
                        '--tilt': pal.tilt,
                        '--sway-delay': `${((i + 4) * 0.35).toFixed(2)}s`,
                      } as React.CSSProperties
                    }
                  >
                    <span className="note-badge">FAQ</span>
                    <b>{f.q}</b>
                    <p>{f.a}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="paint-me" className="play" data-ink="dark">
          <div className="play-side">
            <h2 aria-label="Your turn">
              <span className="paint">YOUR</span>
              <span className="paint">TURN</span>
            </h2>
            <p className="wash">That’s me in pencil. Pick a colour and paint me however you like, then keep the picture.</p>
            <div className="tubes" role="group" aria-label="Paint colour">
              {TUBES.map(([name], i) => (
                <button
                  key={name}
                  type="button"
                  aria-label={name}
                  aria-pressed={activeTube === i}
                  onClick={() => setActiveTube(i)}
                />
              ))}
            </div>
            <div className="play-acts wash">
              <label>
                Brush size{' '}
                <input
                  id="size"
                  type="range"
                  min={10}
                  max={110}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                />
              </label>
              <button type="button" className="button" id="save" onClick={() => actionsRef.current?.saveEasel()}>
                Save the picture
              </button>
              <button type="button" className="link" id="wipe" onClick={() => actionsRef.current?.wipeEasel()}>
                Start again
              </button>
            </div>
          </div>
          <div className="easel" aria-label="A canvas you can paint on" role="img" />
        </section>

        <section id="hello" className="hello" data-ink="light">
          <h2 aria-label="Say hello">
            <span className="paint">SAY</span>
            <span className="paint">HELLO</span>
          </h2>
          <div className="hello-foot">
            <p className="lead wash">
              {PROFILE.availability} — full-stack engineering, intelligent AI software systems, and data analytics. Based in {PROFILE.location}.
            </p>
            <p className="acts wash">
              <button
                type="button"
                className="button sunny"
                onClick={() => {
                  setFormStatus('idle');
                  setContactOpen(true);
                }}
              >
                Send a message
              </button>
              <button
                type="button"
                className="link inbox-link"
                onClick={() => {
                  setInboxOpen(true);
                  if (CONTACT_ENDPOINT) {
                    fetch(`${CONTACT_ENDPOINT}?action=list`)
                      .then((r) => (r.ok ? r.json() : null))
                      .then((data) => {
                        if (data && Array.isArray(data.messages) && data.messages.length > 0) {
                          setSavedMessages((prev) => {
                            const seen = new Set(prev.map((m) => `${m.email}|${m.message}`));
                            const merged = [...prev];
                            for (const m of data.messages) {
                              if (!seen.has(`${m.email}|${m.message}`)) {
                                merged.push(m);
                              }
                            }
                            return merged;
                          });
                        }
                      })
                      .catch(() => {});
                  }
                }}
              >
                View Responses ({savedMessages.length})
              </button>
              <a className="link" href={`mailto:${PROFILE.email}`}>
                {PROFILE.email}
              </a>
              <a className="link" href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a className="link" href={PROFILE.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </p>
          </div>
        </section>
      </main>

      <canvas ref={brushesCanvasRef} id="brushes" aria-hidden="true" />

      <div className="tray" role="group" aria-label="Painting controls">
        <span className="tray-count">
          <b id="done">{progress[0]}</b> of <b id="total">{progress[1]}</b> painted
        </span>
        <button type="button" id="pause" onClick={() => actionsRef.current?.pause()}>
          {paused ? 'Resume' : 'Pause'}
        </button>
        <button type="button" id="speed" aria-label="Painting speed" onClick={() => actionsRef.current?.speed()}>
          {`${speedVal}×`.replace('0.5', '½')}
        </button>
        <button type="button" id="sound" aria-pressed={soundOn} onClick={() => actionsRef.current?.sound()}>
          {soundOn ? 'Sound on' : 'Sound off'}
        </button>
        <button type="button" id="tour" aria-pressed={tourActive} onClick={() => actionsRef.current?.tour()}>
          {tourActive ? 'Stop tour' : 'Tour'}
        </button>
        <button type="button" id="again" onClick={() => actionsRef.current?.again()}>
          Start over
        </button>
      </div>

      {selectedProject && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
          onClick={() => setSelectedProject(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <div className="modal-meta">
                  {selectedProject.role} · {selectedProject.status} · {selectedProject.year}
                </div>
                <h3>{selectedProject.title}</h3>
              </div>
              <button type="button" className="modal-close" aria-label="Close" onClick={() => setSelectedProject(null)}>
                ×
              </button>
            </div>
            <img className="modal-img" src={selectedProject.image} alt={selectedProject.title} />
            <p>{selectedProject.shortDesc}</p>
            <p style={{ color: 'var(--soft)', fontSize: 16 }}>
              <strong>Problem solved:</strong> {selectedProject.problemSolved}
            </p>
            <ul className="modal-features">
              {selectedProject.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <div className="modal-tags">
              {selectedProject.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <div className="acts" style={{ marginTop: 6 }}>
              {selectedProject.github && (
                <a className="button" href={selectedProject.github} target="_blank" rel="noopener noreferrer">
                  View on GitHub
                </a>
              )}
              {selectedProject.demo && (
                <a className="button sunny" href={selectedProject.demo} target="_blank" rel="noopener noreferrer">
                  Live Demo
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {selectedInternship && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedInternship.organization}
          onClick={() => setSelectedInternship(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <div className="modal-meta">
                  {selectedInternship.duration} · {selectedInternship.certificateNote}
                </div>
                <h3>
                  {selectedInternship.organization} — {selectedInternship.role}
                </h3>
              </div>
              <button type="button" className="modal-close" aria-label="Close" onClick={() => setSelectedInternship(null)}>
                ×
              </button>
            </div>
            {selectedInternship.highlight && (
              <p style={{ color: 'var(--blue)', fontWeight: 600 }}>{selectedInternship.highlight}</p>
            )}
            <p>{selectedInternship.description}</p>
            <ul className="modal-features">
              {selectedInternship.responsibilities.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <div className="modal-tags">
              {selectedInternship.technologies.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedAchievement && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedAchievement.title}
          onClick={() => setSelectedAchievement(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <div className="modal-meta">
                  {selectedAchievement.rank} · {selectedAchievement.organization}
                </div>
                <h3>{selectedAchievement.title}</h3>
              </div>
              <button type="button" className="modal-close" aria-label="Close" onClick={() => setSelectedAchievement(null)}>
                ×
              </button>
            </div>
            <div className="modal-award-banner">
              <img src={`${BASE}/projects/studio-trophies.png`} alt={selectedAchievement.title} />
              <div>
                <p style={{ fontWeight: 600, fontSize: 17, color: 'var(--ink)' }}>{selectedAchievement.description}</p>
                <p style={{ fontSize: 14, color: 'var(--soft)', marginTop: 6 }}>
                  Awarded by <strong>{selectedAchievement.organization}</strong> · Recognition: <strong>{selectedAchievement.rank}</strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {inboxOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Saved portfolio messages"
          onClick={() => setInboxOpen(false)}
        >
          <div className="modal-card inbox-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
              <div>
                <div className="modal-meta">Stored locally + Google Sheet sync</div>
                <h3>Message Responses ({savedMessages.length})</h3>
              </div>
              <button type="button" className="modal-close" aria-label="Close" onClick={() => setInboxOpen(false)}>
                ×
              </button>
            </div>
            {savedMessages.length === 0 ? (
              <p className="inbox-empty">No locally saved messages in this browser yet. This is not the shared contact inbox.</p>
            ) : (
              <>
                <div className="inbox-actions">
                  <button
                    type="button"
                    className="button"
                    onClick={() => {
                      const blob = new Blob([JSON.stringify(savedMessages, null, 2)], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const link = document.createElement('a');
                      link.href = url;
                      link.download = 'sudharshan-portfolio-messages.json';
                      link.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    Export JSON
                  </button>
                  <button
                    type="button"
                    className="button sunny"
                    onClick={() => {
                      const escCsv = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
                      const rows = [
                        ['Timestamp', 'Name', 'Email', 'Message'].join(','),
                        ...savedMessages.map((m) =>
                          [escCsv(m.createdAt), escCsv(m.name), escCsv(m.email), escCsv(m.message)].join(',')
                        ),
                      ];
                      const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
                      const url = URL.createObjectURL(blob);
                      const link = document.createElement('a');
                      link.href = url;
                      link.download = 'sudharshan-portfolio-responses.csv';
                      link.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    Export CSV
                  </button>
                  <button
                    type="button"
                    className="link"
                    onClick={() => {
                      setSavedMessages([]);
                      localStorage.removeItem('sudharshan_portfolio_messages');
                    }}
                  >
                    Clear inbox
                  </button>
                </div>
                <div className="inbox-list">
                  {savedMessages.map((item) => (
                    <article className="inbox-item" key={item.id}>
                      <div className="inbox-item-head">
                        <strong>{item.name}</strong>
                        <time dateTime={item.createdAt}>
                          {new Date(item.createdAt).toLocaleString()}
                        </time>
                      </div>
                      <a href={`mailto:${item.email}`}>{item.email}</a>
                      <p>{item.message}</p>
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {contactOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Send a message"
          onClick={() => setContactOpen(false)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <div className="modal-meta">{PROFILE.availability}</div>
                <h3>Say hello to {PROFILE.name}</h3>
              </div>
              <div className="contact-head-right">
                <div className="contact-avatar">
                  <img src={`${BASE}/me-paint.png`} alt={PROFILE.name} />
                </div>
                <button type="button" className="modal-close" aria-label="Close" onClick={() => setContactOpen(false)}>
                  ×
                </button>
              </div>
            </div>
            <form className="contact-form" onSubmit={handleContactSubmit}>
              <label>
                Your name
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="Jane Doe"
                />
              </label>
              <label>
                Email address
                <input
                  type="email"
                  required
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  placeholder="you@example.com"
                />
              </label>
              <label>
                Message
                <textarea
                  rows={4}
                  required
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  placeholder="Tell me about the role, project, or internship..."
                />
              </label>
              <div className="acts">
                <button type="submit" className="button" disabled={formStatus === 'sending'}>
                  {formStatus === 'sending' ? 'Sending...' : 'Send message'}
                </button>
                {formStatus === 'sent' && <span style={{ color: C.green, fontWeight: 600 }}>Message sent!</span>}
                {formStatus === 'error' && <span style={{ color: C.red, fontWeight: 600 }}>Could not send. Try email directly.</span>}
                {formStatus === 'local-only' && (
                  <span role="status" style={{ color: C.red, fontWeight: 600 }}>
                    Saved on this device only. The message inbox is not connected yet.
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

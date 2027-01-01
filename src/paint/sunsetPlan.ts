export interface SunsetStrokePlan {
  pts: [number, number][];
  o: {
    width: number;
    c: number[][];
    body: number;
    dry: number;
    rag: number;
  };
}

export interface SunsetPlanResult {
  base: [SunsetStrokePlan[], SunsetStrokePlan[]];
  mid: SunsetStrokePlan[];
  top: SunsetStrokePlan[];
  sun: { x: number; y: number; r: number };
}

export function sunsetPlan(W: number, H: number): SunsetPlanResult {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
  const sm = (a: number, b: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  const SKY: [number, number[]][] = [
    [0, '#17218F'],
    [0.2, '#3D33B4'],
    [0.4, '#A33A9C'],
    [0.58, '#EE4F6A'],
    [0.76, '#FF7F35'],
    [0.92, '#FFB52B'],
    [1, '#FFD751'],
  ].map(([t, c]) => [t as number, hex(c as string)]);

  const hz = H * 0.56;
  const sun = { x: W * (W < 760 ? 0.7 : 0.73), y: hz - H * 0.05, r: Math.min(W * 0.16, H * 0.135) };

  const hills = [
    { y: (x: number) => hz - H * 0.035 * Math.sin((x / W) * 5 + 0.4) + H * 0.012, c: ['#9A2F86', '#C43D77'] },
    { y: (x: number) => hz + H * 0.075 + H * 0.035 * Math.sin((x / W) * 6.3 + 2.4), c: ['#5A2690', '#7C2C8E'] },
    { y: (x: number) => hz + H * 0.165 + H * 0.03 * Math.sin((x / W) * 4.2 + 5), c: ['#262078', '#33269A'] },
  ];

  const layer = (x: number, y: number) => {
    let k = -1;
    hills.forEach((h, i) => {
      if (y > h.y(x)) k = i;
    });
    return k;
  };

  const color = (x: number, y: number) => {
    const k = layer(x, y);
    if (k >= 0) {
      const h = hills[k];
      const d = (y - h.y(x)) / H;
      let c = mix(hex(h.c[1]), hex(h.c[0]), sm(0, 0.05, d));
      if (k === 2) c = mix(c, hex('#0E1048'), sm(0.03, 0.16, d));
      return mix(c, hex('#FF8A3C'), 0.5 * sm(0.02, 0, d) * sm(W * 0.5, 0, Math.abs(x - sun.x)));
    }
    const d = Math.hypot(x - sun.x, y - sun.y);
    if (d < sun.r) return mix(hex('#FFF3B0'), hex('#FFCB1F'), sm(0.1, 0.95, d / sun.r));
    const t = Math.max(0, Math.min(1, y / hz + 0.02 * Math.sin(x / 90)));
    let c = SKY[SKY.length - 1][1];
    for (let i = 0; i < SKY.length - 1; i++) {
      if (t >= SKY[i][0] && t < SKY[i + 1][0]) {
        c = mix(SKY[i][1], SKY[i + 1][1], (t - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]));
      }
    }
    return mix(c, hex('#FF9428'), 0.8 * Math.exp(-(d - sun.r) / (sun.r * 0.9)));
  };

  const angle = (x: number, y: number) => {
    const k = layer(x, y);
    if (k >= 0) {
      const f = hills[k].y;
      return Math.atan2(f(x + 6) - f(x - 6), 12);
    }
    const dx = x - sun.x;
    const dy = y - sun.y;
    const d = Math.hypot(dx, dy);
    const ring = Math.atan2(dx, -dy);
    const wave = 0.34 * Math.sin((x / W) * 7 + (y / H) * 9);
    const m = Math.exp(-Math.max(0, d - sun.r) / (sun.r * 1.5));
    return Math.atan2(
      Math.sin(ring) * m + Math.sin(wave) * (1 - m),
      Math.cos(ring) * m + Math.cos(wave) * (1 - m) * (Math.cos(ring) < 0 ? -1 : 1)
    );
  };

  const shade = (c: number[], a: number) =>
    c.map((v, i) => Math.max(0, Math.min(1, v * (1 + a) + (i === 0 ? 0.02 : 0) * a)));

  const one = (
    x: number,
    y: number,
    len: number,
    w: number,
    o: { level?: boolean; c?: number[]; body?: number; dry?: number } = {}
  ): SunsetStrokePlan => {
    const k = layer(x, y);
    const pts: [number, number][] = [[x, y]];
    let px = x;
    let py = y;
    let was: number | null = null;
    for (let i = 0; i < 4; i++) {
      const a = o.level ? 0.13 * Math.sin((px / W) * 6 + (py / H) * 7) : angle(px, py);
      const f: number = was !== null && Math.cos(a - was) < 0 ? a + Math.PI : a;
      was = f;
      px += (Math.cos(f) * len) / 4;
      py += (Math.sin(f) * len) / 4;
      if (w < 60 && layer(px, py) !== k) break;
      pts.push([px, py]);
    }
    if (pts.length < 3) pts.push([px + 2, py + 0.5], [px + 5, py + 1]);
    const c = o.c || color(x + (px - x) / 2, y + (py - y) / 2);
    const j = (rnd() - 0.5) * 0.16;
    return {
      pts,
      o: {
        width: w,
        c: [shade(c, j), shade(c, j + 0.13), shade(c, j - 0.16)],
        body: o.body ?? 0.9,
        dry: o.dry ?? 0.3,
        rag: 0.24,
      },
    };
  };

  const scatter = (gx: number, gy: number, f: (x: number, y: number) => SunsetStrokePlan) => {
    const out: SunsetStrokePlan[] = [];
    for (let y = gy * 0.3; y < H + gy * 0.5; y += gy) {
      for (let x = -gx * 0.3; x < W + gx * 0.4; x += gx) {
        out.push(f(x + (rnd() - 0.5) * gx * 0.8, y + (rnd() - 0.5) * gy * 0.8));
      }
    }
    return out;
  };

  const k = Math.max(0.62, Math.min(1.25, Math.sqrt(W * H) / 1140));
  const base: [SunsetStrokePlan[], SunsetStrokePlan[]] = [[], []];
  for (let r = 0, y = 80 * k; y < H + 60 * k; r++, y += 62 * k) {
    for (let x = -60 - rnd() * 260 * k; x < W; ) {
      const l = (330 + rnd() * 260) * k;
      base[r % 2].push(one(x, y + rnd() * 8, l + 80, 124 * k, { body: 0.5, dry: 0.02, level: true }));
      x += l;
    }
  }

  const mid = scatter(82 * k, 27 * k, (x, y) =>
    one(x - 50 * k, y, (110 + rnd() * 60) * k, (25 + rnd() * 15) * k)
  ).filter((q) => q.pts.every((p) => p[1] > 34 * k));

  const top: SunsetStrokePlan[] = [];
  for (let r = sun.r * 0.12; r < sun.r * 1.02; r += sun.r * 0.15) {
    const n = Math.max(3, Math.round(r / 11));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + r;
      top.push(
        one(sun.x + Math.cos(a) * r, sun.y + Math.sin(a) * r, r * 1.1 + 14, sun.r * 0.19, {
          body: 1.5,
          dry: 0.1,
        })
      );
    }
  }
  const ringColors = ['#FFB01F', '#FFC93A', '#FF8F2A', '#FFA85A', '#F8709A'];
  for (let q = 0; q < 5; q++) {
    const r = sun.r * (1.22 + q * 0.27);
    const n = Math.round(11 + q * 5);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + q * 0.3;
      const x = sun.x + Math.cos(a) * r;
      const y = sun.y + Math.sin(a) * r;
      if (layer(x, y) < 0) {
        top.push(one(x, y, r * 0.42, (13 - q) * k, { c: hex(ringColors[q]), body: 1.35, dry: 0.35 }));
      }
    }
  }
  const marigoldColors = ['#FFC20E', '#FF8A12', '#FFDE45', '#FF6A3C'];
  for (let i = 0; i < 130 * k * Math.min(1, W / 900); i++) {
    const x = rnd() * W;
    const y = hills[2].y(x) + H * (0.004 + rnd() * rnd() * 0.075);
    const s = (8 + ((y - hills[2].y(x)) / H) * 230) * k;
    top.push({
      pts: [
        [x, y],
        [x + s * 0.5, y - s * 0.35],
        [x + s, y + 1],
      ],
      o: {
        width: s * 0.95,
        c: [hex(marigoldColors[i % 4]), hex('#FFDE45'), hex('#FF8A12')],
        body: 1.6,
        dry: 0.1,
        rag: 0.3,
      },
    });
  }

  const near = (a: SunsetStrokePlan[]) =>
    a.sort((p, q) => Math.round(p.pts[0][1] / (H / 7)) - Math.round(q.pts[0][1] / (H / 7)) || p.pts[0][0] - q.pts[0][0]);

  return { base, mid: near(mid), top, sun };
}

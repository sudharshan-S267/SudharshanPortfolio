import { useEffect, useRef } from 'react';

interface IntroCanvasProps {
  onFinish: () => void;
}

interface Droplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

function drawBrush(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  size: number,
  paintColor: string,
  handleColor: string,
  bend: number,
  dpr: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Soft cast shadow underneath brush
  ctx.save();
  ctx.translate(8 * dpr, 12 * dpr);
  ctx.fillStyle = 'rgba(16, 20, 80, 0.22)';
  ctx.beginPath();
  ctx.ellipse(size * 1.4, 0, size * 1.6, size * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Wooden handle
  const hLen = size * 2.5;
  const hGrad = ctx.createLinearGradient(size * 0.7, -size * 0.16, size * 0.7, size * 0.16);
  hGrad.addColorStop(0, handleColor);
  hGrad.addColorStop(0.5, '#FFFFFF44');
  hGrad.addColorStop(1, '#00000055');
  ctx.fillStyle = handleColor;
  ctx.beginPath();
  ctx.moveTo(size * 0.68, -size * 0.17);
  ctx.quadraticCurveTo(size * 1.6, -size * 0.21, size * 0.68 + hLen, -size * 0.07);
  ctx.lineTo(size * 0.68 + hLen, size * 0.07);
  ctx.quadraticCurveTo(size * 1.6, size * 0.21, size * 0.68, size * 0.17);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = hGrad;
  ctx.fill();

  // Tip accent cap
  ctx.fillStyle = '#FFC20E';
  ctx.beginPath();
  ctx.ellipse(size * 0.68 + hLen, 0, size * 0.14, size * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();

  // Metallic silver ferrule
  const fGrad = ctx.createLinearGradient(size * 0.36, -size * 0.22, size * 0.36, size * 0.22);
  fGrad.addColorStop(0, '#D4D7E2');
  fGrad.addColorStop(0.4, '#FFFFFF');
  fGrad.addColorStop(1, '#84899E');
  ctx.fillStyle = fGrad;
  ctx.fillRect(size * 0.36, -size * 0.21, size * 0.34, size * 0.42);
  ctx.strokeStyle = 'rgba(21,22,31,0.35)';
  ctx.lineWidth = 1.2 * dpr;
  ctx.strokeRect(size * 0.36, -size * 0.21, size * 0.34, size * 0.42);

  // Bending bristles dipped in paint
  ctx.fillStyle = '#C99A60';
  ctx.beginPath();
  ctx.moveTo(size * 0.36, -size * 0.21);
  ctx.quadraticCurveTo(size * 0.12, -size * 0.25 + bend * 0.6, 0, -size * 0.14 + bend);
  ctx.lineTo(0, size * 0.14 + bend);
  ctx.quadraticCurveTo(size * 0.12, size * 0.25 + bend * 0.6, size * 0.36, size * 0.21);
  ctx.closePath();
  ctx.fill();

  // Glossy wet paint load on tip
  ctx.fillStyle = paintColor;
  ctx.beginPath();
  ctx.moveTo(size * 0.22, -size * 0.21 + bend * 0.35);
  ctx.quadraticCurveTo(size * 0.06, -size * 0.22 + bend * 0.85, -size * 0.03, bend);
  ctx.quadraticCurveTo(size * 0.06, size * 0.22 + bend * 0.85, size * 0.22, size * 0.21 + bend * 0.35);
  ctx.closePath();
  ctx.fill();

  // Wet specular shine on bristles
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.beginPath();
  ctx.ellipse(size * 0.08, -size * 0.06 + bend * 0.7, size * 0.08, size * 0.03, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawImpastoRibbon(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  width: number,
  cBase: string,
  cHigh: string,
  cDeep: string,
  progress: number
) {
  const count = Math.floor(pts.length * Math.max(0, Math.min(1, progress)));
  if (count < 2) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Depth shadow ridge
  ctx.strokeStyle = cDeep;
  ctx.lineWidth = width * 1.06;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    if (i === 0) ctx.moveTo(pts[i][0] + 2, pts[i][1] + 4);
    else ctx.lineTo(pts[i][0] + 2, pts[i][1] + 4);
  }
  ctx.stroke();

  // Main body pigment
  ctx.strokeStyle = cBase;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
    else ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.stroke();

  // Bristle highlight streaks
  ctx.strokeStyle = cHigh;
  ctx.lineWidth = width * 0.34;
  ctx.globalAlpha = 0.65;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    if (i === 0) ctx.moveTo(pts[i][0] - width * 0.14, pts[i][1] - width * 0.14);
    else ctx.lineTo(pts[i][0] - width * 0.14, pts[i][1] - width * 0.14);
  }
  ctx.stroke();

  // Fine glossy specular filament
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = Math.max(2, width * 0.1);
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    if (i === 0) ctx.moveTo(pts[i][0] - width * 0.22, pts[i][1] - width * 0.22);
    else ctx.lineTo(pts[i][0] - width * 0.22, pts[i][1] - width * 0.22);
  }
  ctx.stroke();

  ctx.restore();
}

export function IntroCanvas({ onFinish }: IntroCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = (cv.width = window.innerWidth * dpr);
    let h = (cv.height = window.innerHeight * dpr);

    const lamp = { x: w * 0.35, y: h * 0.25, tx: w * 0.35, ty: h * 0.25 };
    const droplets: Droplet[] = [];
    const colors = ['#FFC20E', '#E5391B', '#1C2FD0', '#0B7F5C', '#D22B66'];

    const spawnBurst = (x: number, y: number, n: number, color?: string) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = (140 + Math.random() * 440) * dpr;
        droplets.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 90 * dpr,
          r: (3 + Math.random() * 7.5) * dpr,
          color: color || colors[(Math.random() * colors.length) | 0],
          life: 0,
          maxLife: 0.7 + Math.random() * 0.8,
        });
      }
    };

    const onPointer = (e: PointerEvent) => {
      lamp.tx = e.clientX * dpr;
      lamp.ty = e.clientY * dpr;
      if (Math.random() < 0.35) {
        spawnBurst(e.clientX * dpr, e.clientY * dpr, 2);
      }
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const onResize = () => {
      w = cv.width = window.innerWidth * dpr;
      h = cv.height = window.innerHeight * dpr;
    };
    window.addEventListener('resize', onResize);

    // Build spiral sun points
    const buildPaths = () => {
      const cx = w / 2;
      const cy = h * 0.45;
      const sunR = Math.min(w, h) * 0.19;
      const sunPts: [number, number][] = [];
      for (let i = 0; i <= 110; i++) {
        const f = i / 110;
        const a = f * Math.PI * 7.5 - 1.5;
        const r = f * sunR;
        sunPts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }

      // Hero sweeping ribbons
      const ribbon1: [number, number][] = [];
      const ribbon2: [number, number][] = [];
      const ribbon3: [number, number][] = [];
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        ribbon1.push([w * (-0.08 + t * 1.16), h * 0.25 + Math.sin(t * Math.PI * 2.1) * h * 0.08]);
        ribbon2.push([w * (1.08 - t * 1.16), h * 0.68 + Math.cos(t * Math.PI * 1.8) * h * 0.07]);
        ribbon3.push([w * (-0.06 + t * 1.12), h * 0.48 - Math.sin(t * Math.PI * 1.4) * h * 0.11]);
      }
      return { cx, cy, sunR, sunPts, ribbon1, ribbon2, ribbon3 };
    };

    let paths = buildPaths();
    let burst1 = false;
    let burst2 = false;
    let burst3 = false;

    const start = performance.now();
    let last = start;
    const duration = 4000;
    let raf = 0;
    let done = false;

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const elapsed = now - start;
      const sec = elapsed / 1000;
      const t = Math.min(1, elapsed / duration);

      lamp.x += (lamp.tx - lamp.x) * 0.08;
      lamp.y += (lamp.ty - lamp.y) * 0.08;

      if (Math.abs(paths.cx - w / 2) > 4) paths = buildPaths();
      const { cx, cy, sunR, sunPts, ribbon1, ribbon2, ribbon3 } = paths;

      // 1. Textured canvas background with dynamic warm studio vignette & lamp
      ctx.fillStyle = '#F1F2F0';
      ctx.fillRect(0, 0, w, h);

      const spot = ctx.createRadialGradient(lamp.x, lamp.y, 10, lamp.x, lamp.y, Math.max(w, h) * 0.78);
      spot.addColorStop(0, 'rgba(255, 252, 240, 0.9)');
      spot.addColorStop(0.55, 'rgba(241, 242, 240, 0.0)');
      spot.addColorStop(1, 'rgba(28, 47, 208, 0.07)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, w, h);

      // Subtle canvas cross-weave
      ctx.strokeStyle = 'rgba(21, 22, 31, 0.028)';
      ctx.lineWidth = 1;
      for (let y = 0; y < h; y += 12 * dpr) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // 2. Act 1 (0.0s - 1.3s): Yellow Sun Spiral + Radiating Beams + Brush
      const sunProg = Math.min(1, sec / 1.15);
      if (!burst1 && sec > 0.25) {
        burst1 = true;
        spawnBurst(cx, cy, 26, '#FFC20E');
      }
      drawImpastoRibbon(ctx, sunPts, sunR * 0.42, '#FFC20E', '#FFDE45', '#D97706', sunProg);

      // Sun rays snapping out after spiral
      const rayProg = Math.max(0, Math.min(1, (sec - 0.55) / 0.7));
      if (rayProg > 0) {
        const rays = 20;
        for (let i = 0; i < rays; i++) {
          const a = (i / rays) * Math.PI * 2 + sec * 0.22;
          const r0 = sunR * 1.14;
          const r1 = sunR * (i % 2 ? 1.48 : 1.72) * (0.3 + 0.7 * rayProg);
          ctx.strokeStyle = i % 3 === 0 ? '#E5391B' : '#FFC20E';
          ctx.lineWidth = (7 + (i % 2) * 3) * dpr;
          ctx.lineCap = 'round';
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
          ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // 3. Act 2 (0.6s - 2.3s): Sweeping Colored Ribbons with 3 Flying Brushes
      const r1P = Math.max(0, Math.min(1, (sec - 0.5) / 1.0));
      const r2P = Math.max(0, Math.min(1, (sec - 0.85) / 1.0));
      const r3P = Math.max(0, Math.min(1, (sec - 1.15) / 1.0));

      if (!burst2 && sec > 1.05) {
        burst2 = true;
        spawnBurst(cx - w * 0.18, cy, 22, '#1C2FD0');
        spawnBurst(cx + w * 0.18, cy, 22, '#E5391B');
      }

      drawImpastoRibbon(ctx, ribbon1, 26 * dpr, '#0B7F5C', '#2FB98A', '#064A37', r1P);
      drawImpastoRibbon(ctx, ribbon2, 28 * dpr, '#E5391B', '#FF6A3C', '#A81C10', r2P);
      drawImpastoRibbon(ctx, ribbon3, 34 * dpr, '#1C2FD0', '#3E63FF', '#101A86', r3P);

      // 4. Bold Sign-Painted Kinetic Title ("SUDHARSHAN S")
      const titleP = Math.max(0, Math.min(1, (sec - 1.15) / 1.05));
      if (titleP > 0) {
        const text = 'SUDHARSHAN S';
        const fontSize = Math.min(w * 0.088, 96 * dpr);
        ctx.font = `400 ${fontSize}px "Dela Gothic One", "Arial Black", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const totalW = ctx.measureText(text).width;
        let curX = cx - totalW / 2;
        [...text].forEach((ch, idx) => {
          const cw = ctx.measureText(ch).width;
          const charCenter = curX + cw / 2;
          curX += cw;
          const lp = Math.max(0, Math.min(1, (titleP * text.length - idx * 0.65) * 1.4));
          if (lp <= 0) return;

          const ease = 1 - Math.pow(1 - lp, 3);
          const popScale = 0.72 + 0.28 * ease + Math.sin(ease * Math.PI) * 0.08;
          const dy = (1 - ease) * 38 * dpr;

          ctx.save();
          ctx.translate(charCenter, cy + dy);
          ctx.scale(popScale, popScale);
          // Impasto dark ink shadow + cobalt body + highlight edge
          ctx.fillStyle = '#15161F';
          ctx.fillText(ch, 4 * dpr, 5 * dpr);
          ctx.fillStyle = '#1C2FD0';
          ctx.fillText(ch, 0, 0);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
          ctx.fillText(ch, -1.5 * dpr, -1.5 * dpr);
          ctx.restore();
        });
      }

      // Studio pill tagline
      const subP = Math.max(0, Math.min(1, (sec - 1.9) / 0.5));
      if (subP > 0) {
        ctx.save();
        ctx.globalAlpha = subP;
        ctx.fillStyle = '#15161F';
        ctx.font = `700 ${15 * dpr}px "Instrument Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.letterSpacing = `${2 * dpr}px`;
        ctx.fillText('FULL-STACK · AI SYSTEMS · DATA ANALYTICS · KPRIET', cx, cy + 72 * dpr);
        ctx.restore();
      }

      // 5. Update & draw flying paint droplets
      for (let i = droplets.length - 1; i >= 0; i--) {
        const d = droplets[i];
        d.life += dt;
        if (d.life >= d.maxLife) {
          droplets.splice(i, 1);
          continue;
        }
        d.vy += 680 * dpr * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const a = 1 - d.life / d.maxLife;
        ctx.fillStyle = d.color;
        ctx.globalAlpha = a * 0.92;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * (0.4 + 0.6 * a), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 6. Draw animated flying paintbrushes riding the active strokes!
      if (sunProg > 0 && sunProg < 1) {
        const idx = Math.min(sunPts.length - 2, Math.floor(sunProg * (sunPts.length - 1)));
        const p = sunPts[idx];
        const q = sunPts[idx + 1];
        const ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
        drawBrush(ctx, p[0], p[1], ang - 0.6, 48 * dpr, '#FFC20E', '#1C2FD0', 8 * dpr, dpr);
      }
      if (r1P > 0 && r1P < 1) {
        const idx = Math.min(ribbon1.length - 2, Math.floor(r1P * (ribbon1.length - 1)));
        const p = ribbon1[idx];
        drawBrush(ctx, p[0], p[1], -0.4, 38 * dpr, '#0B7F5C', '#B3201A', 7 * dpr, dpr);
      }
      if (r2P > 0 && r2P < 1) {
        const idx = Math.min(ribbon2.length - 2, Math.floor(r2P * (ribbon2.length - 1)));
        const p = ribbon2[idx];
        drawBrush(ctx, p[0], p[1], -2.6, 40 * dpr, '#E5391B', '#15161F', -7 * dpr, dpr);
      }
      if (r3P > 0 && r3P < 1) {
        const idx = Math.min(ribbon3.length - 2, Math.floor(r3P * (ribbon3.length - 1)));
        const p = ribbon3[idx];
        drawBrush(ctx, p[0], p[1], -0.55, 44 * dpr, '#1C2FD0', '#FFC20E', 9 * dpr, dpr);
      }

      // 7. Act 3 (3.3s - 4.0s): Giant Wide Hake Brush Finale Wipe!
      const wipeP = Math.max(0, Math.min(1, (sec - 3.32) / 0.68));
      if (wipeP > 0) {
        if (!burst3) {
          burst3 = true;
          spawnBurst(w * 0.25, h * 0.5, 30);
        }
        const we = wipeP < 0.5 ? 2 * wipeP * wipeP : 1 - Math.pow(-2 * wipeP + 2, 2) / 2;
        const wipeX = we * (w + 180 * dpr);

        // Soft feathered edge revealing the warm canvas underneath
        ctx.save();
        const grad = ctx.createLinearGradient(wipeX - 180 * dpr, 0, wipeX, 0);
        grad.addColorStop(0, 'rgba(241, 242, 240, 0.96)');
        grad.addColorStop(0.65, 'rgba(28, 47, 208, 0.85)');
        grad.addColorStop(1, 'rgba(255, 194, 14, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, wipeX, h);
        ctx.restore();

        // Giant hake brush sweeping across
        drawBrush(ctx, wipeX - 20 * dpr, h * 0.5, -0.15, 110 * dpr, '#FFC20E', '#D9A668', 18 * dpr, dpr);
      }

      // Minimal bottom progress pill
      const bw = Math.min(260 * dpr, w * 0.65);
      const bx = (w - bw) / 2;
      const by = h - 98 * dpr;
      ctx.fillStyle = 'rgba(21, 22, 31, 0.12)';
      ctx.fillRect(bx, by, bw, 6 * dpr);
      ctx.fillStyle = '#1C2FD0';
      ctx.fillRect(bx, by, bw * t, 6 * dpr);

      if (elapsed >= duration && !done) {
        done = true;
        onFinish();
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
    };
  }, [onFinish]);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      aria-hidden="true"
    />
  );
}

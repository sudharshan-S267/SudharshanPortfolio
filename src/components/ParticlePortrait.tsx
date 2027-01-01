import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ParticlePortraitProps {
  /** 0 = scattered starfield, 1 = fully formed recognizable portrait */
  gatherProgress: number;
  className?: string;
}

export function ParticlePortrait({ gatherProgress, className = '' }: ParticlePortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(gatherProgress);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    progressRef.current = gatherProgress;
  }, [gatherProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setWebglFailed(true);
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    let raf = 0;
    let disposed = false;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        50,
        window.innerWidth / window.innerHeight,
        0.1,
        100
      );
      camera.position.set(0, 0, 14);

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
      });
      const isMobile = window.innerWidth < 768;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight);

      // Soft circular glowing particle sprite
      const spriteCanvas = document.createElement('canvas');
      spriteCanvas.width = 32;
      spriteCanvas.height = 32;
      const sctx = spriteCanvas.getContext('2d');
      if (sctx) {
        const grad = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.4, 'rgba(220,235,255,0.75)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        sctx.fillStyle = grad;
        sctx.fillRect(0, 0, 32, 32);
      }
      const spriteTex = new THREE.CanvasTexture(spriteCanvas);

      // Background ambient starfield (1000 particles)
      const starCount = isMobile ? 450 : 950;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        starPos[i * 3] = (Math.random() - 0.5) * 32;
        starPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
        starPos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 4;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      const stars = new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({
          size: 0.08,
          map: spriteTex,
          color: 0xa1a1aa,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      scene.add(stars);

      // Sample real pixels from public/me.png to preserve actual facial identity
      let portraitPoints: THREE.Points | null = null;
      let startPositions: Float32Array | null = null;
      let targetPositions: Float32Array | null = null;
      let currentPositions: Float32Array | null = null;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = `${import.meta.env.BASE_URL}me.png`;
      img.onload = () => {
        if (disposed) return;

        const sampleW = isMobile ? 96 : 138;
        const sampleH = Math.round(sampleW * (img.height / img.width));
        const off = document.createElement('canvas');
        off.width = sampleW;
        off.height = sampleH;
        const ctx = off.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0, sampleW, sampleH);
        const data = ctx.getImageData(0, 0, sampleW, sampleH).data;

        const targets: number[] = [];
        const starts: number[] = [];
        const colors: number[] = [];

        const step = isMobile ? 2 : 1;
        for (let y = 0; y < sampleH; y += step) {
          for (let x = 0; x < sampleW; x += step) {
            const idx = (y * sampleW + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const a = data[idx + 3];
            if (a < 40) continue;

            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            // Keep facial highlights, hair edges, and suit contours dense & crisp
            if (lum < 0.08 && Math.random() > 0.35) continue;

            const px = ((x / sampleW) - 0.5) * 6.4;
            const py = (0.5 - (y / sampleH)) * 8.4 + 0.2;
            const pz = lum * 1.1;

            targets.push(px, py, pz);
            starts.push(
              (Math.random() - 0.5) * 22,
              (Math.random() - 0.5) * 16,
              (Math.random() - 0.5) * 14 - 2
            );

            // White, silver, and subtle electric blue particles preserving facial luminance
            if (lum > 0.62) {
              colors.push(0.96, 0.98, 1.0);
            } else if (lum > 0.25) {
              colors.push(0.75, 0.82, 0.92);
            } else {
              colors.push(0.37, 0.64, 0.98);
            }
          }
        }

        targetPositions = new Float32Array(targets);
        startPositions = new Float32Array(starts);
        currentPositions = new Float32Array(starts);

        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute('position', new THREE.BufferAttribute(currentPositions, 3));
        pGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colors), 3));

        const pMat = new THREE.PointsMaterial({
          size: isMobile ? 0.11 : 0.085,
          map: spriteTex,
          vertexColors: true,
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });

        portraitPoints = new THREE.Points(pGeo, pMat);
        scene.add(portraitPoints);
      };

      let mx = 0;
      let my = 0;
      const onMove = (e: MouseEvent) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener('mousemove', onMove, { passive: true });

      const onResize = () => {
        if (!renderer) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('resize', onResize);

      let smoothGather = 0;
      let time = 0;

      const animate = () => {
        raf = requestAnimationFrame(animate);
        if (document.hidden) return;

        time += 0.015;
        smoothGather += (progressRef.current - smoothGather) * 0.055;

        stars.rotation.y += 0.0005;
        stars.rotation.x = my * 0.04;

        if (portraitPoints && startPositions && targetPositions && currentPositions) {
          const posAttr = portraitPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
          const len = targetPositions.length;
          for (let i = 0; i < len; i += 3) {
            const sx = startPositions[i];
            const sy = startPositions[i + 1];
            const sz = startPositions[i + 2];

            const tx = targetPositions[i];
            const ty = targetPositions[i + 1];
            const tz = targetPositions[i + 2];

            const drift = (1 - smoothGather) * 0.35 + 0.018;
            currentPositions[i] = sx + (tx - sx) * smoothGather + Math.sin(time + i * 0.01) * drift;
            currentPositions[i + 1] = sy + (ty - sy) * smoothGather + Math.cos(time + i * 0.01) * drift;
            currentPositions[i + 2] = sz + (tz - sz) * smoothGather;
          }
          posAttr.needsUpdate = true;
          portraitPoints.rotation.y = mx * 0.12;
          portraitPoints.rotation.x = -my * 0.08;
        }

        renderer?.render(scene, camera);
      };

      animate();

      return () => {
        disposed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('resize', onResize);
        renderer?.dispose();
      };
    } catch {
      setWebglFailed(true);
      return undefined;
    }
  }, []);

  if (webglFailed) {
    return (
      <div className={`pointer-events-none flex items-center justify-center ${className}`}>
        <img
          src={`${import.meta.env.BASE_URL}me.png`}
          alt="Sudharshan S Portrait"
          className="h-[70vh] w-auto object-contain opacity-45"
        />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}

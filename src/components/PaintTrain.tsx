import { useEffect, useRef, useState } from 'react';
import { ProjectItem } from '../data';

interface PaintTrainProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}

const CAR_THEMES = [
  { roof: '#FFC20E', body: '#FFF6D1', badge: '#1C2FD0', trim: '#FF8A12' },
  { roof: '#0B7F5C', body: '#E8F8F2', badge: '#0B7F5C', trim: '#2FB98A' },
  { roof: '#E5391B', body: '#FFEAE4', badge: '#E5391B', trim: '#FFC20E' },
  { roof: '#6432C4', body: '#F0EBFF', badge: '#6432C4', trim: '#FF6E9C' },
  { roof: '#D22B66', body: '#FCEAF2', badge: '#D22B66', trim: '#FFC20E' },
  { roof: '#1C2FD0', body: '#E9EEFF', badge: '#1C2FD0', trim: '#FFDE45' },
];

interface SteamParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  color: string;
}

export function PaintTrain({ projects, onSelectProject }: PaintTrainProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const consistRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);
  const steamCanvasRef = useRef<HTMLCanvasElement>(null);
  const pistonRodRef = useRef<SVGLineElement>(null);
  const crankArmRef = useRef<SVGLineElement>(null);
  const crankPinRef = useRef<SVGCircleElement>(null);

  const hoveredRef = useRef(false);
  const [speedMode, setSpeedMode] = useState<'cruise' | 'turbo' | 'paused'>('cruise');
  const speedModeRef = useRef<'cruise' | 'turbo' | 'paused'>('cruise');

  useEffect(() => {
    speedModeRef.current = speedMode;
  }, [speedMode]);

  useEffect(() => {
    const stage = stageRef.current;
    const consist = consistRef.current;
    const firstSet = setRef.current;
    const steamCv = steamCanvasRef.current;
    if (!stage || !consist || !firstSet || !steamCv) return;

    const ctx = steamCv.getContext('2d');
    const particles: SteamParticle[] = [];
    const steamColors = ['#FBFBF7', '#FFF4B8', '#DCE4FF', '#FFE2D8'];

    const resizeSteam = () => {
      steamCv.width = stage.clientWidth;
      steamCv.height = stage.clientHeight;
    };
    resizeSteam();
    window.addEventListener('resize', resizeSteam);

    let offset = 0;
    let vel = 86;
    let last = performance.now();
    let emitAcc = 0;
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const setW = firstSet.offsetWidth || 2200;
      const targetVel =
        hoveredRef.current || speedModeRef.current === 'paused'
          ? 0
          : speedModeRef.current === 'turbo'
            ? 175
            : 88;
      vel += (targetVel - vel) * (1 - Math.exp(-dt * 4.5));
      offset = (offset + vel * dt) % setW;

      const chugY = vel > 4 ? Math.sin(offset * 0.11) * 1.8 : 0;
      consist.style.transform = `translate3d(${-offset.toFixed(2)}px, ${chugY.toFixed(2)}px, 0)`;

      // Exact wheel rotation synced to linear travel
      const deg = -(offset * 2.25) % 360;
      const rad = (deg * Math.PI) / 180;
      stage.style.setProperty('--wheel-rot', `${deg.toFixed(1)}deg`);

      // Animate locomotive driving crank pin & connecting rod
      const cx = 148;
      const cy = 178;
      const r = 13;
      const px = cx + Math.cos(rad) * r;
      const py = cy + Math.sin(rad) * r;
      if (crankPinRef.current) {
        crankPinRef.current.setAttribute('cx', px.toFixed(1));
        crankPinRef.current.setAttribute('cy', py.toFixed(1));
      }
      if (crankArmRef.current) {
        crankArmRef.current.setAttribute('x2', px.toFixed(1));
        crankArmRef.current.setAttribute('y2', py.toFixed(1));
      }
      if (pistonRodRef.current) {
        const crossheadX = 62 + Math.cos(rad) * 11;
        pistonRodRef.current.setAttribute('x1', crossheadX.toFixed(1));
        pistonRodRef.current.setAttribute('y1', '175');
        pistonRodRef.current.setAttribute('x2', px.toFixed(1));
        pistonRodRef.current.setAttribute('y2', py.toFixed(1));
      }

      // Emit billowing watercolor steam puffs from both train engines
      if (ctx) {
        ctx.clearRect(0, 0, steamCv.width, steamCv.height);
        emitAcc += dt * (vel > 12 ? 18 : 6);
        while (emitAcc >= 1) {
          emitAcc -= 1;
          for (const copyIdx of [0, 1]) {
            const stackX = copyIdx * setW - offset + 76;
            const stackY = stage.clientHeight - 236;
            if (stackX > -80 && stackX < steamCv.width + 80) {
              particles.push({
                x: stackX + (Math.random() - 0.5) * 8,
                y: stackY,
                vx: 38 + vel * 0.45 + Math.random() * 24,
                vy: -42 - Math.random() * 32,
                r: 9 + Math.random() * 10,
                alpha: 0.78,
                color: steamColors[(Math.random() * steamColors.length) | 0],
              });
            }
          }
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.r += 20 * dt;
          p.alpha -= 0.55 * dt;
          if (p.alpha <= 0.02) {
            particles.splice(i, 1);
            continue;
          }
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(tick);
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 0) {
        const setW = firstSet.offsetWidth || 2200;
        offset = (offset + e.deltaY * 0.55 + setW) % setW;
      }
    };

    stage.addEventListener('wheel', onWheel, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resizeSteam);
      stage.removeEventListener('wheel', onWheel);
    };
  }, []);

  return (
    <div className="more-builds">
      <div className="more-head">
        <h3 className="wash">More builds &amp; shipped prototypes</h3>
        <div className="train-controls wash">
          <button
            type="button"
            className={`train-pill${speedMode === 'cruise' ? ' active' : ''}`}
            onClick={() => setSpeedMode('cruise')}
          >
            Cruise
          </button>
          <button
            type="button"
            className={`train-pill${speedMode === 'turbo' ? ' active' : ''}`}
            onClick={() => setSpeedMode('turbo')}
          >
            Express 2×
          </button>
          <button
            type="button"
            className={`train-pill${speedMode === 'paused' ? ' active' : ''}`}
            onClick={() => setSpeedMode(speedMode === 'paused' ? 'cruise' : 'paused')}
          >
            {speedMode === 'paused' ? 'Resume' : 'Brake'}
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        className="train-stage"
        onMouseEnter={() => {
          hoveredRef.current = true;
        }}
        onMouseLeave={() => {
          hoveredRef.current = false;
        }}
      >
        <canvas ref={steamCanvasRef} className="train-steam-canvas" aria-hidden="true" />
        <div className="train-railway">
          <div ref={consistRef} className="train-consist">
            {[0, 1].map((dup) => (
              <div key={dup} ref={dup === 0 ? setRef : undefined} className="train-set" aria-hidden={dup === 1}>
                {/* Detailed SVG Painterly Steam Locomotive */}
                <div className="train-locomotive" aria-hidden="true">
                  <svg viewBox="0 0 300 215" className="loco-svg">
                    <defs>
                      <linearGradient id={`beam-${dup}`} x1="1" y1="0.5" x2="0" y2="0.5">
                        <stop offset="0%" stopColor="#FFDE45" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#FFDE45" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {/* Headlight Volumetric Beam */}
                    <polygon points="32,88 -50,55 -50,130" fill={`url(#beam-${dup})`} />

                    {/* Pilot / Cowcatcher */}
                    <polygon points="10,178 46,142 46,178" fill="#1C2FD0" stroke="#FBFBF7" strokeWidth="3.5" strokeLinejoin="round" />
                    <line x1="20" y1="178" x2="46" y2="152" stroke="#FFC20E" strokeWidth="3" />
                    <line x1="32" y1="178" x2="46" y2="164" stroke="#FFC20E" strokeWidth="3" />

                    {/* Smokestack & Steam Dome */}
                    <path d="M56 78 L50 28 L88 28 L82 78 Z" fill="#15161F" stroke="#FBFBF7" strokeWidth="3.5" strokeLinejoin="round" />
                    <rect x="46" y="22" width="46" height="10" rx="4" fill="#FFC20E" stroke="#15161F" strokeWidth="2.5" />
                    <path d="M116 78 C116 52, 152 52, 152 78 Z" fill="#FFC20E" stroke="#FBFBF7" strokeWidth="3.5" />

                    {/* Crimson Painted Boiler with Gold Brass Bands */}
                    <rect x="42" y="76" width="144" height="72" rx="18" fill="#E5391B" stroke="#FBFBF7" strokeWidth="4" />
                    <rect x="42" y="122" width="144" height="24" rx="4" fill="#A81C10" />
                    <line x1="92" y1="78" x2="92" y2="146" stroke="#FFC20E" strokeWidth="5" />
                    <line x1="138" y1="78" x2="138" y2="146" stroke="#FFC20E" strokeWidth="5" />

                    {/* Headlight Lantern */}
                    <rect x="26" y="74" width="18" height="28" rx="6" fill="#FFDE45" stroke="#15161F" strokeWidth="3" />

                    {/* Yellow & Cobalt Engineer Cab */}
                    <path d="M174 36 L278 36 L278 152 L174 152 Z" fill="#FFC20E" stroke="#FBFBF7" strokeWidth="4" strokeLinejoin="round" />
                    <path d="M164 36 C164 20, 288 20, 288 36 Z" fill="#1C2FD0" stroke="#FBFBF7" strokeWidth="3.5" />
                    <rect x="196" y="54" width="58" height="46" rx="8" fill="#1C2FD0" stroke="#15161F" strokeWidth="3.5" />
                    <rect x="204" y="62" width="18" height="30" rx="3" fill="#FFDE45" opacity="0.45" />
                    <rect x="184" y="114" width="84" height="14" rx="4" fill="#E5391B" />

                    {/* Chassis & Steam Cylinder */}
                    <rect x="34" y="148" width="252" height="20" rx="6" fill="#15161F" stroke="#FBFBF7" strokeWidth="3" />
                    <rect x="46" y="160" width="42" height="28" rx="6" fill="#1C2FD0" stroke="#FBFBF7" strokeWidth="3" />

                    {/* Three Spoked Driving Wheels */}
                    {[108, 152, 224].map((wx, wi) => (
                      <g key={wi} transform={`translate(${wx}, 178)`}>
                        <g className="svg-wheel">
                          <circle r="24" fill="#15161F" stroke="#FFC20E" strokeWidth="5" />
                          <circle r="15" fill="none" stroke="#FBFBF7" strokeWidth="2.5" strokeDasharray="5 4" />
                          <circle r="6" fill="#E5391B" stroke="#FBFBF7" strokeWidth="2" />
                        </g>
                      </g>
                    ))}

                    {/* Animated Connecting Piston Rod (only refs on copy 0 or styled via CSS) */}
                    {dup === 0 ? (
                      <>
                        <line ref={crankArmRef} x1="148" y1="178" x2="161" y2="178" stroke="#FFC20E" strokeWidth="5" strokeLinecap="round" />
                        <line ref={pistonRodRef} x1="66" y1="175" x2="161" y2="178" stroke="#FBFBF7" strokeWidth="5" strokeLinecap="round" />
                        <circle ref={crankPinRef} cx="161" cy="178" r="5" fill="#E5391B" stroke="#FBFBF7" strokeWidth="2" />
                      </>
                    ) : (
                      <line x1="66" y1="175" x2="160" y2="178" stroke="#FBFBF7" strokeWidth="5" strokeLinecap="round" />
                    )}
                  </svg>
                </div>

                {/* 6 Ornate Painted Project Carriages */}
                {projects.map((p, i) => {
                  const theme = CAR_THEMES[i % CAR_THEMES.length];
                  return (
                    <div key={`${dup}-${p.id}`} className="train-unit">
                      <div className="train-coupler" aria-hidden="true">
                        <span />
                      </div>
                      <button
                        type="button"
                        className="train-carriage"
                        tabIndex={dup === 1 ? -1 : 0}
                        style={
                          {
                            '--car-roof': theme.roof,
                            '--car-body': theme.body,
                            '--car-badge': theme.badge,
                            '--car-trim': theme.trim,
                          } as React.CSSProperties
                        }
                        onClick={() => onSelectProject(p)}
                      >
                        <div className="carriage-roof">
                          <span className="carriage-lantern" />
                          <span className="carriage-number">NO. 0{i + 1}</span>
                          <span className="carriage-lantern" />
                        </div>
                        <div className="carriage-frame">
                          <div className="carriage-top">
                            <span className="note-badge">
                              {p.status} · {p.year}
                            </span>
                            <span className="inspect-tag">Inspect ↗</span>
                          </div>
                          <div className="carriage-window">
                            <img src={p.image} alt={p.title} loading="lazy" />
                          </div>
                          <b>{p.title}</b>
                          <p>{p.shortDesc}</p>
                        </div>
                        <div className="carriage-bogie" aria-hidden="true">
                          <div className="carriage-beam" />
                          <div className="bogie-wheels">
                            <div className="bogie-pair">
                              <div className="wheel-synced" />
                              <div className="wheel-synced" />
                            </div>
                            <div className="bogie-pair">
                              <div className="wheel-synced" />
                              <div className="wheel-synced" />
                            </div>
                          </div>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

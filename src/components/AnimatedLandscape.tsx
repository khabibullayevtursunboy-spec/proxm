import React, { useEffect, useMemo, useState } from 'react';

export type LandscapeScene = 'desert' | 'snow' | 'forest' | 'sunset';

interface AnimatedLandscapeProps {
  scene?: LandscapeScene;
  autoRotate?: boolean;
  onSceneChange?: (newScene: LandscapeScene) => void;
}

const sceneConfig = {
  desert: {
    accent: '#d9a441',
    glow: 'rgba(217,164,65,.16)',
    atmosphere: 'rgba(120,72,25,.18)',
    water: 'rgba(217,164,65,.20)',
  },
  snow: {
    accent: '#8bb8d8',
    glow: 'rgba(139,184,216,.14)',
    atmosphere: 'rgba(40,80,110,.16)',
    water: 'rgba(139,184,216,.22)',
  },
  forest: {
    accent: '#6fa889',
    glow: 'rgba(111,168,137,.13)',
    atmosphere: 'rgba(20,70,48,.18)',
    water: 'rgba(111,168,137,.20)',
  },
  sunset: {
    accent: '#f28c38',
    glow: 'rgba(242,140,56,.22)',
    atmosphere: 'rgba(140,55,25,.25)',
    water: 'rgba(255,140,70,.28)',
  },
};

export const AnimatedLandscape: React.FC<AnimatedLandscapeProps> = ({
  scene = 'sunset',
  autoRotate = true,
  onSceneChange,
}) => {
  const [activeScene, setActiveScene] = useState<LandscapeScene>(scene);
  const [autoRotateEnabled, setAutoRotateEnabled] = useState(autoRotate);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setActiveScene(scene);
  }, [scene]);

  useEffect(() => {
    setAutoRotateEnabled(autoRotate);
  }, [autoRotate]);

  useEffect(() => {
    if (!autoRotateEnabled) return;
    const scenes: LandscapeScene[] = ['sunset', 'forest', 'snow', 'desert'];
    const timer = setInterval(() => {
      setActiveScene((current) => {
        const index = scenes.indexOf(current);
        const next = scenes[(index + 1) % scenes.length];
        onSceneChange?.(next);
        return next;
      });
    }, 16000);
    return () => clearInterval(timer);
  }, [autoRotateEnabled, onSceneChange]);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const x = (event.clientX / window.innerWidth - 0.5) * 2;
      const y = (event.clientY / window.innerHeight - 0.5) * 2;
      setMouse({ x, y });
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const particles = useMemo(() => {
    return Array.from({ length: 18 }).map((_, index) => ({
      id: index,
      left: `${(index * 17.3) % 100}%`,
      top: `${(index * 11.7) % 75 + 8}%`,
      size: `${1 + (index % 2)}px`,
      delay: `${(index * 0.7) % 6}s`,
      duration: `${8 + (index % 5)}s`,
    }));
  }, []);

  // Archa (qarag'ay) daraxtlari qatori - tog' etagida tartibli joylashadi
  const pineTrees = useMemo(() => {
    return Array.from({ length: 14 }).map((_, index) => {
      const seed = index * 37.13 % 100;
      return {
        id: index,
        left: `${4 + index * 7.1 + (seed % 3)}%`,
        height: 26 + (index % 4) * 8,
        width: 14 + (index % 3) * 4,
        depth: index % 3, // 0 = orqa qator, 2 = old qator
        delay: `${(index * 0.4) % 4}s`,
      };
    });
  }, []);

  const clouds = useMemo(() => {
    return [
      { top: '9%', left: '6%', w: '30vw', h: '10vh', hue: 'rgba(255,190,140,.42)', speed: 46, dir: -1 },
      { top: '15%', left: '55%', w: '26vw', h: '9vh', hue: 'rgba(255,150,190,.32)', speed: 60, dir: 1 },
      { top: '24%', left: '30%', w: '22vw', h: '8vh', hue: 'rgba(200,150,255,.24)', speed: 38, dir: -1 },
      { top: '6%', left: '70%', w: '18vw', h: '7vh', hue: 'rgba(255,210,140,.30)', speed: 52, dir: 1 },
    ];
  }, []);

  const config = sceneConfig[activeScene];

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none select-none z-0 bg-[#07090b]">
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); opacity: .2; }
          50% { transform: translateY(-18px); opacity: .55; }
        }
        @keyframes driftLeft {
          0% { transform: translateX(0); }
          100% { transform: translateX(-6%); }
        }
        @keyframes driftRight {
          0% { transform: translateX(0); }
          100% { transform: translateX(6%); }
        }
        @keyframes waveMove {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes birdFly {
          0% { transform: translateX(0) translateY(0); }
          50% { transform: translateX(40vw) translateY(-14px); }
          100% { transform: translateX(80vw) translateY(0); }
        }
        @keyframes twinklePine {
          0%, 100% { filter: brightness(1); }
          50% { filter: brightness(1.15); }
        }
        @keyframes webSway {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(1.2deg); }
        }
      `}</style>

      {/* Asosiy fon */}
      <div className="absolute inset-0 bg-[#07090b]" />

      {/* Kinematik yorug'lik */}
      <div
        className="absolute inset-0 transition-all duration-[1800ms]"
        style={{
          background: `radial-gradient(ellipse 70% 55% at 65% 28%, ${config.glow}, transparent 68%)`,
        }}
      />

      {/* Rang-barang bulutlar - barcha scenelarda */}
      <div className="absolute inset-0 overflow-hidden opacity-90">
        {clouds.map((cloud, i) => (
          <div
            key={i}
            className="absolute rounded-full blur-3xl"
            style={{
              top: cloud.top,
              left: cloud.left,
              width: cloud.w,
              height: cloud.h,
              background: `radial-gradient(ellipse, ${cloud.hue}, transparent 70%)`,
              animation: `${cloud.dir > 0 ? 'driftRight' : 'driftLeft'} ${cloud.speed}s ease-in-out infinite alternate`,
              transform: `translate3d(${mouse.x * (cloud.dir * 10)}px, ${mouse.y * 4}px, 0)`,
              transition: 'transform 0.4s ease-out',
            }}
          />
        ))}
      </div>

      {/* QUYOSH */}
      <div
        className="absolute top-[16%] right-[22%] w-48 h-48 rounded-full blur-md transition-all duration-1000"
        style={{
          background: activeScene === 'sunset'
            ? 'radial-gradient(circle, #fff3c4 0%, #ffca5f 35%, #ff5e36 70%, #b8230f 100%)'
            : `radial-gradient(circle, #fff 0%, ${config.accent} 70%)`,
          boxShadow: `0 0 90px ${config.glow}, 0 0 160px ${config.glow}`,
          transform: `translate3d(${mouse.x * 6}px, ${mouse.y * 6}px, 0)`,
          transition: 'transform 0.3s ease-out',
        }}
      />

      {/* Qushlar - parvoz qilib o'tadi */}
      <div className="absolute top-[22%] left-0 w-full h-24 overflow-hidden">
        <svg
          className="absolute w-28 h-14 opacity-70"
          style={{ animation: 'birdFly 22s linear infinite' }}
          viewBox="0 0 100 50"
        >
          <path d="M 10,25 Q 25,5 40,25 Q 55,5 70,25 Q 55,35 40,25 Q 25,35 10,25 Z" fill="#2a1b12" opacity="0.75" />
        </svg>
        <svg
          className="absolute w-16 h-8 opacity-60"
          style={{ animation: 'birdFly 28s linear infinite 4s', top: '30%' }}
          viewBox="0 0 100 50"
        >
          <path d="M 10,25 Q 25,5 40,25 Q 55,5 70,25 Q 55,35 40,25 Q 25,35 10,25 Z" fill="#3a2418" opacity="0.7" />
        </svg>
      </div>

      {/* TOG'LAR + ARCHALAR + KO'L */}
      <div className="absolute bottom-0 left-0 right-0 h-[46vh] pointer-events-none">
        {/* Eng orqadagi (uzoq) tog'lar - xira, ko'kimtir */}
        <div
          className="absolute bottom-[26%] left-[-10%] right-[-10%] h-[26vh] opacity-45 blur-[2px]"
          style={{
            background: 'linear-gradient(180deg, transparent, #241521)',
            clipPath: 'polygon(0% 100%, 12% 40%, 30% 68%, 48% 22%, 66% 60%, 82% 34%, 100% 100%)',
            transform: `translate3d(${mouse.x * -6}px, ${mouse.y * -2}px, 0)`,
            transition: 'transform 0.4s ease-out',
          }}
        />

        {/* O'rta tog'lar - rangdor rim-light bilan */}
        <div
          className="absolute bottom-[14%] left-[-8%] right-[-8%] h-[24vh] opacity-80"
          style={{
            background: 'linear-gradient(180deg, rgba(30,15,20,.85), #120810)',
            clipPath: 'polygon(0% 100%, 6% 55%, 22% 78%, 40% 38%, 58% 66%, 74% 30%, 90% 62%, 100% 100%)',
            transform: `translate3d(${mouse.x * -12}px, ${mouse.y * -4}px, 0)`,
            transition: 'transform 0.4s ease-out',
            boxShadow: `0 -2px 24px ${config.glow}`,
          }}
        />

        {/* Old (yaqin) tog'lar - eng qorong'i, silliq siluet */}
        <div
          className="absolute bottom-0 left-[-5%] right-[-5%] h-[19vh]"
          style={{
            background: 'linear-gradient(180deg, rgba(15,8,10,.9), #050203)',
            clipPath: 'polygon(0% 100%, 8% 50%, 20% 75%, 38% 35%, 52% 65%, 70% 25%, 85% 60%, 95% 40%, 100% 100%)',
            transform: `translate3d(${mouse.x * -18}px, ${mouse.y * -6}px, 0)`,
            transition: 'transform 0.4s ease-out',
          }}
        />

        {/* ARCHALAR (pine trees) - tog' etagida tartibli qator */}
        <div className="absolute bottom-[6%] left-0 right-0 h-[16vh]">
          {pineTrees.map((tree) => (
            <div
              key={tree.id}
              className="absolute bottom-0"
              style={{
                left: tree.left,
                width: `${tree.width}px`,
                height: `${tree.height}px`,
                opacity: tree.depth === 0 ? 0.35 : tree.depth === 1 ? 0.6 : 0.9,
                filter: tree.depth === 2 ? `drop-shadow(0 0 3px ${config.glow})` : 'none',
                animation: `twinklePine ${5 + tree.depth}s ease-in-out infinite`,
                animationDelay: tree.delay,
                transform: `translate3d(${mouse.x * -(4 + tree.depth * 6)}px, 0, 0)`,
                transition: 'transform 0.4s ease-out',
              }}
            >
              <svg viewBox="0 0 20 40" width="100%" height="100%">
                <polygon points="10,0 18,16 13,16 19,28 4,28 10,16 2,16" fill="#0a0705" />
                <rect x="8.5" y="27" width="3" height="8" fill="#0a0705" />
              </svg>
            </div>
          ))}
        </div>

        {/* KO'L / SUV - sichqoncha bilan to'lqinlanadi */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[8vh] overflow-hidden"
          style={{
            background: `linear-gradient(180deg, ${config.water}, rgba(5,3,4,.9))`,
          }}
        >
          <svg
            className="absolute -bottom-2 left-0 w-[220%] h-full opacity-60"
            style={{
              animation: 'waveMove 9s linear infinite',
              transform: `translateY(${mouse.y * 6}px) skewX(${mouse.x * 3}deg)`,
              transition: 'transform 0.25s ease-out',
            }}
            viewBox="0 0 2880 100"
            preserveAspectRatio="none"
          >
            <path
              d="M0,50 C 120,20 240,80 360,50 C 480,20 600,80 720,50 C 840,20 960,80 1080,50 C 1200,20 1320,80 1440,50 L1440,100 L0,100 Z M1440,50 C 1560,20 1680,80 1800,50 C 1920,20 2040,80 2160,50 C 2280,20 2400,80 2520,50 C 2640,20 2760,80 2880,50 L2880,100 L1440,100 Z"
              fill={config.accent}
              opacity="0.5"
            />
          </svg>
          <svg
            className="absolute -bottom-4 left-0 w-[220%] h-full opacity-40"
            style={{
              animation: 'waveMove 14s linear infinite reverse',
              transform: `translateY(${mouse.y * -8}px) skewX(${mouse.x * -4}deg)`,
              transition: 'transform 0.3s ease-out',
            }}
            viewBox="0 0 2880 100"
            preserveAspectRatio="none"
          >
            <path
              d="M0,60 C 150,30 300,90 450,60 C 600,30 750,90 900,60 C 1050,30 1200,90 1350,60 C 1500,30 1650,90 1440,60 L1440,100 L0,100 Z M1440,60 C 1590,30 1740,90 1890,60 C 2040,30 2190,90 2340,60 C 2490,30 2640,90 2790,60 L2880,60 L2880,100 L1440,100 Z"
              fill="#ffffff"
              opacity="0.15"
            />
          </svg>
        </div>
      </div>

      {/* O'RGIMCHAK TO'RI - tartibli, ikkala burchakda */}
      <svg
        className="absolute top-0 left-0 w-40 h-40 opacity-25"
        style={{
          animation: 'webSway 6s ease-in-out infinite',
          transformOrigin: 'top left',
        }}
        viewBox="0 0 160 160"
      >
        {[0, 22.5, 45, 67.5, 90].map((angle) => (
          <line
            key={angle}
            x1="0"
            y1="0"
            x2={160 * Math.cos((angle * Math.PI) / 180)}
            y2={160 * Math.sin((angle * Math.PI) / 180)}
            stroke="#ffffff"
            strokeWidth="0.6"
          />
        ))}
        {[24, 48, 72, 96, 120, 144].map((r) => (
          <path
            key={r}
            d={`M ${r},0 A ${r},${r} 0 0 1 0,${r}`}
            fill="none"
            stroke="#ffffff"
            strokeWidth="0.5"
          />
        ))}
      </svg>

      <svg
        className="absolute bottom-0 right-0 w-32 h-32 opacity-20"
        style={{
          animation: 'webSway 7s ease-in-out infinite 1s',
          transformOrigin: 'bottom right',
        }}
        viewBox="0 0 160 160"
      >
        {[0, 22.5, 45, 67.5, 90].map((angle) => (
          <line
            key={angle}
            x1="160"
            y1="160"
            x2={160 - 160 * Math.cos((angle * Math.PI) / 180)}
            y2={160 - 160 * Math.sin((angle * Math.PI) / 180)}
            stroke="#ffffff"
            strokeWidth="0.6"
          />
        ))}
        {[24, 48, 72, 96, 120, 144].map((r) => (
          <path
            key={r}
            d={`M ${160 - r},160 A ${r},${r} 0 0 1 160,${160 - r}`}
            fill="none"
            stroke="#ffffff"
            strokeWidth="0.5"
          />
        ))}
      </svg>

      {/* Atmosfera zarrachalari */}
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="absolute rounded-full opacity-20"
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
            background: config.accent,
            boxShadow: `0 0 8px ${config.accent}`,
            animation: `float ${particle.duration} ease-in-out infinite`,
            animationDelay: particle.delay,
          }}
        />
      ))}

      {/* Vinyetka */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,.28) 78%, rgba(0,0,0,.58) 100%)',
        }}
      />

      {/* Scene almashtirish paneli */}
      <div className="fixed top-[78px] right-5 z-50 pointer-events-auto">
        <div className="flex items-center gap-1 rounded-2xl border border-white/[0.08] bg-black/45 backdrop-blur-2xl p-1 shadow-[0_15px_50px_rgba(0,0,0,.35)]">
          {[
            ['sunset', 'Quyosh'],
            ['forest', 'O‘rmon'],
            ['snow', 'Qor'],
            ['desert', 'Sahro'],
          ].map(([value, label]) => {
            const selected = activeScene === value;
            return (
              <button
                key={value}
                onClick={() => {
                  setActiveScene(value as LandscapeScene);
                  onSceneChange?.(value as LandscapeScene);
                }}
                className={`rounded-xl px-3 py-2 text-[11px] font-medium tracking-wide transition-all duration-300 ${
                  selected ? 'bg-white/[0.10] text-white shadow-inner' : 'text-white/45 hover:bg-white/[0.05] hover:text-white/80'
                }`}
              >
                {label}
              </button>
            );
          })}
          <button
            onClick={() => setAutoRotateEnabled((prev) => !prev)}
            className="ml-1 rounded-xl px-2.5 py-2 text-[11px] text-white/50 transition hover:bg-white/[0.06] hover:text-white"
          >
            {autoRotateEnabled ? 'AUTO' : 'PAUSE'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnimatedLandscape;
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
  },
  snow: {
    accent: '#8bb8d8',
    glow: 'rgba(139,184,216,.14)',
    atmosphere: 'rgba(40,80,110,.16)',
  },
  forest: {
    accent: '#6fa889',
    glow: 'rgba(111,168,137,.13)',
    atmosphere: 'rgba(20,70,48,.18)',
  },
  sunset: {
    accent: '#f28c38',
    glow: 'rgba(242,140,56,.22)',
    atmosphere: 'rgba(140,55,25,.25)',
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

  const config = sceneConfig[activeScene];

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none select-none z-0 bg-[#07090b]">
      {/* Base Background */}
      <div className="absolute inset-0 bg-[#07090b]" />

      {/* Cinematic Scene Light */}
      <div
        className="absolute inset-0 transition-all duration-[1800ms]"
        style={{
          background: `radial-gradient(ellipse 70% 55% at 65% 28%, ${config.glow}, transparent 68%)`,
        }}
      />

      {/* 3D NATURE ELEMENTS (SUNSET, MOUNTAINS, TREES, BIRDS, CLOUDS) */}
      {activeScene === 'sunset' && (
        <div className="absolute inset-0 overflow-hidden opacity-85 transition-opacity duration-1000">
          {/* 3D Glowing Sun */}
          <div
            className="absolute top-[18%] right-[22%] w-48 h-48 rounded-full blur-md transition-all duration-1000"
            style={{
              background: 'radial-gradient(circle, #ffca5f 0%, #ff5e36 60%, #b8230f 100%)',
              boxShadow: '0 0 70px rgba(255,120,40,0.6), 0 0 140px rgba(255,80,20,0.3)',
              transform: `translate3d(${mouse.x * 5}px, ${mouse.y * 5}px, 0)`,
            }}
          />

          {/* 3D Volumetric Clouds */}
          <div
            className="absolute top-[10%] left-[10%] w-[35vw] h-[12vh] rounded-full opacity-30 blur-2xl"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(255,160,110,0.4), transparent)',
              transform: `translate3d(${mouse.x * -12}px, ${mouse.y * -4}px, 0)`,
            }}
          />
          <div
            className="absolute top-[22%] right-[10%] w-[40vw] h-[15vh] rounded-full opacity-25 blur-3xl"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(255,120,90,0.35), transparent)',
              transform: `translate3d(${mouse.x * 15}px, ${mouse.y * 6}px, 0)`,
            }}
          />

          {/* Flying Birds Silhouette */}
          <svg className="absolute top-[25%] left-[30%] w-32 h-16 opacity-60 animate-pulse" viewBox="0 0 100 50">
            <path d="M 10,25 Q 25,5 40,25 Q 55,5 70,25 Q 55,35 40,25 Q 25,35 10,25 Z" fill="#ffca5f" />
            <path d="M 65,15 Q 75,5 85,15 Q 95,5 105,15 Q 95,23 85,15 Q 75,23 65,15 Z" fill="#ffca5f" transform="scale(0.7) translate(30, 10)" />
          </svg>

          {/* 3D Layered Mountains & Pine Trees (Archalar) */}
          <div className="absolute bottom-0 left-0 right-0 h-[42vh] pointer-events-none">
            {/* Orqa tog'lar */}
            <div
              className="absolute bottom-[15%] left-[-10%] right-[-10%] h-[30vh] opacity-40 blur-[2px]"
              style={{
                background: 'linear-gradient(180deg, transparent, #2b161c)',
                clipPath: 'polygon(0% 100%, 15% 45%, 35% 70%, 55% 30%, 75% 65%, 90% 40%, 100% 100%)',
                transform: `translate3d(${mouse.x * -8}px, ${mouse.y * -2}px, 0)`,
              }}
            />
            {/* Oldingi tog'lar va archalar qatlami */}
            <div
              className="absolute bottom-0 left-[-5%] right-[-5%] h-[25vh]"
              style={{
                background: 'linear-gradient(180deg, rgba(25,12,18,0.7), #0a0508)',
                clipPath: 'polygon(0% 100%, 8% 50%, 20% 75%, 38% 35%, 52% 65%, 70% 25%, 85% 60%, 95% 40%, 100% 100%)',
                transform: `translate3d(${mouse.x * -15}px, ${mouse.y * -5}px, 0)`,
              }}
            />
          </div>
        </div>
      )}

      {/* Atmospheric Particles */}
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="absolute rounded-full opacity-20 animate-[float_10s_ease-in-out_infinite]"
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
            background: config.accent,
            boxShadow: `0 0 8px ${config.accent}`,
            animationDelay: particle.delay,
            animationDuration: particle.duration,
          }}
        />
      ))}

      {/* Vignette & Cinematic Fade */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,.28) 78%, rgba(0,0,0,.58) 100%)' }} />

      {/* Scene Switcher UI */}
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
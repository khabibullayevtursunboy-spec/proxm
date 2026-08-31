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
    accent: '#c78b68',
    glow: 'rgba(199,139,104,.14)',
    atmosphere: 'rgba(100,45,35,.16)',
  },
};

export const AnimatedLandscape: React.FC<AnimatedLandscapeProps> = ({
  scene = 'forest',
  autoRotate = true,
  onSceneChange,
}) => {
  const [activeScene, setActiveScene] =
    useState<LandscapeScene>(scene);

  const [autoRotateEnabled, setAutoRotateEnabled] =
    useState(autoRotate);

  const [mouse, setMouse] = useState({
    x: 0,
    y: 0,
  });

  useEffect(() => {
    setActiveScene(scene);
  }, [scene]);

  useEffect(() => {
    setAutoRotateEnabled(autoRotate);
  }, [autoRotate]);

  /*
   * Scene rotation
   */
  useEffect(() => {
    if (!autoRotateEnabled) return;

    const scenes: LandscapeScene[] = [
      'forest',
      'snow',
      'sunset',
      'desert',
    ];

    const timer = setInterval(() => {
      setActiveScene((current) => {
        const index = scenes.indexOf(current);
        const next =
          scenes[(index + 1) % scenes.length];

        onSceneChange?.(next);

        return next;
      });
    }, 16000);

    return () => clearInterval(timer);
  }, [autoRotateEnabled, onSceneChange]);

  /*
   * Very subtle mouse parallax
   */
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const x =
        (event.clientX / window.innerWidth - 0.5) * 2;

      const y =
        (event.clientY / window.innerHeight - 0.5) * 2;

      setMouse({
        x,
        y,
      });
    };

    window.addEventListener(
      'mousemove',
      handleMouseMove,
      { passive: true }
    );

    return () =>
      window.removeEventListener(
        'mousemove',
        handleMouseMove
      );
  }, []);

  /*
   * Minimal atmospheric particles
   */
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

  const handleSceneChange = (
    newScene: LandscapeScene
  ) => {
    setActiveScene(newScene);
    onSceneChange?.(newScene);
  };

  return (
    <div
      className="
        fixed
        inset-0
        overflow-hidden
        pointer-events-none
        select-none
        z-0
        bg-[#07090b]
      "
    >

      {/* =====================================================
          PREMIUM BASE BACKGROUND
      ====================================================== */}

      <div
        className="
          absolute
          inset-0
          bg-[#07090b]
        "
      />

      {/* =====================================================
          CINEMATIC SCENE LIGHT
      ====================================================== */}

      <div
        className="
          absolute
          inset-0
          transition-all
          duration-[1800ms]
        "
        style={{
          background: `
            radial-gradient(
              ellipse 70% 55% at 65% 28%,
              ${config.glow},
              transparent 68%
            )
          `,
        }}
      />

      {/* =====================================================
          VERY SUBTLE TOP LIGHT
      ====================================================== */}

      <div
        className="
          absolute
          top-0
          left-0
          right-0
          h-[55vh]
          opacity-70
        "
        style={{
          background: `
            radial-gradient(
              ellipse at 50% 0%,
              ${config.atmosphere},
              transparent 65%
            )
          `,
        }}
      />

      {/* =====================================================
          CINEMATIC HORIZON
      ====================================================== */}

      <div
        className="
          absolute
          left-[-10%]
          right-[-10%]
          bottom-[8%]
          h-[45vh]
          transition-transform
          duration-1000
        "
        style={{
          transform: `
            translate3d(
              ${mouse.x * -10}px,
              ${mouse.y * -5}px,
              0
            )
          `,
          background: `
            radial-gradient(
              ellipse at 50% 100%,
              ${config.atmosphere},
              transparent 65%
            )
          `,
          filter: 'blur(35px)',
        }}
      />

      {/* =====================================================
          SOFT HORIZON LINE
      ====================================================== */}

      <div
        className="
          absolute
          left-[-5%]
          right-[-5%]
          bottom-[22%]
          h-px
          opacity-20
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              ${config.accent},
              transparent
            )
          `,
        }}
      />

      {/* =====================================================
          DEPTH LAYER
      ====================================================== */}

      <div
        className="
          absolute
          inset-x-0
          bottom-0
          h-[48vh]
          opacity-40
        "
        style={{
          background: `
            linear-gradient(
              to top,
              #050608 0%,
              rgba(5,6,8,.82) 35%,
              transparent 100%
            )
          `,
        }}
      />

      {/* =====================================================
          MINIMAL PARTICLES
      ====================================================== */}

      {particles.map((particle) => (
        <span
          key={particle.id}
          className="
            absolute
            rounded-full
            opacity-20
            animate-[float_10s_ease-in-out_infinite]
          "
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
            background: config.accent,
            boxShadow: `
              0 0 8px ${config.accent}
            `,
            animationDelay: particle.delay,
            animationDuration: particle.duration,
          }}
        />
      ))}

      {/* =====================================================
          SCENE-SPECIFIC ATMOSPHERE
      ====================================================== */}

      {activeScene === 'forest' && (
        <>
          <div
            className="
              absolute
              bottom-0
              left-0
              w-[45vw]
              h-[38vh]
              opacity-25
              blur-[70px]
            "
            style={{
              background:
                'radial-gradient(circle, rgba(43,94,67,.5), transparent 70%)',
              transform: `
                translate3d(
                  ${mouse.x * -16}px,
                  ${mouse.y * -8}px,
                  0
                )
              `,
            }}
          />

          <div
            className="
              absolute
              bottom-0
              right-0
              w-[40vw]
              h-[30vh]
              opacity-20
              blur-[80px]
            "
            style={{
              background:
                'radial-gradient(circle, rgba(31,73,55,.55), transparent 70%)',
            }}
          />
        </>
      )}

      {activeScene === 'snow' && (
        <>
          <div
            className="
              absolute
              top-[12%]
              right-[15%]
              w-40
              h-40
              rounded-full
              opacity-30
              blur-3xl
            "
            style={{
              background: '#b9d8eb',
            }}
          />

          <div
            className="
              absolute
              inset-x-0
              top-0
              h-[35vh]
              opacity-20
            "
            style={{
              background:
                'linear-gradient(to bottom, rgba(150,190,220,.25), transparent)',
            }}
          />
        </>
      )}

      {activeScene === 'sunset' && (
        <>
          <div
            className="
              absolute
              top-[24%]
              left-[62%]
              w-44
              h-44
              rounded-full
              opacity-25
              blur-3xl
            "
            style={{
              background: '#d28c68',
            }}
          />

          <div
            className="
              absolute
              inset-x-0
              bottom-[20%]
              h-[25vh]
              opacity-20
            "
            style={{
              background:
                'linear-gradient(to top, rgba(140,65,45,.35), transparent)',
            }}
          />
        </>
      )}

      {activeScene === 'desert' && (
        <>
          <div
            className="
              absolute
              top-[25%]
              left-[65%]
              w-52
              h-52
              rounded-full
              opacity-20
              blur-3xl
            "
            style={{
              background: '#d5a45d',
            }}
          />

          <div
            className="
              absolute
              bottom-0
              left-0
              right-0
              h-[28vh]
              opacity-20
            "
            style={{
              background:
                'linear-gradient(to top, rgba(115,70,30,.35), transparent)',
            }}
          />
        </>
      )}

      {/* =====================================================
          VIGNETTE
      ====================================================== */}

      <div
        className="
          absolute
          inset-0
          pointer-events-none
        "
        style={{
          background: `
            radial-gradient(
              ellipse at center,
              transparent 42%,
              rgba(0,0,0,.28) 78%,
              rgba(0,0,0,.58) 100%
            )
          `,
        }}
      />

      {/* =====================================================
          TOP / BOTTOM CINEMATIC FADE
      ====================================================== */}

      <div
        className="
          absolute
          inset-x-0
          top-0
          h-24
        "
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,.35), transparent)',
        }}
      />

      <div
        className="
          absolute
          inset-x-0
          bottom-0
          h-32
        "
        style={{
          background:
            'linear-gradient(to top, rgba(0,0,0,.7), transparent)',
        }}
      />

      {/* =====================================================
          SCENE CONTROL
      ====================================================== */}

      <div
        className="
          fixed
          top-[78px]
          right-5
          z-50
          pointer-events-auto
        "
      >
        <div
          className="
            flex
            items-center
            gap-1
            rounded-2xl
            border
            border-white/[0.08]
            bg-black/45
            backdrop-blur-2xl
            p-1
            shadow-[0_15px_50px_rgba(0,0,0,.35)]
          "
        >

          {[
            ['forest', 'O‘rmon'],
            ['snow', 'Qor'],
            ['sunset', 'Quyosh'],
            ['desert', 'Sahro'],
          ].map(([value, label]) => {
            const selected =
              activeScene === value;

            return (
              <button
                key={value}
                onClick={() =>
                  handleSceneChange(
                    value as LandscapeScene
                  )
                }
                className={`
                  rounded-xl
                  px-3
                  py-2
                  text-[11px]
                  font-medium
                  tracking-wide
                  transition-all
                  duration-300
                  ${
                    selected
                      ? 'bg-white/[0.10] text-white shadow-inner'
                      : 'text-white/45 hover:bg-white/[0.05] hover:text-white/80'
                  }
                `}
              >
                {label}
              </button>
            );
          })}

          <button
            onClick={() =>
              setAutoRotateEnabled(
                (previous) => !previous
              )
            }
            className="
              ml-1
              rounded-xl
              px-2.5
              py-2
              text-[11px]
              text-white/50
              transition
              hover:bg-white/[0.06]
              hover:text-white
            "
            title={
              autoRotateEnabled
                ? 'Avtomatik almashish yoqilgan'
                : 'Avtomatik almashish o‘chirilgan'
            }
          >
            {autoRotateEnabled ? 'AUTO' : 'PAUSE'}
          </button>

        </div>
      </div>

      {/* =====================================================
          SCENE STATUS — VERY SUBTLE
      ====================================================== */}

      <div
        className="
          fixed
          bottom-6
          left-6
          z-40
          hidden
          pointer-events-none
          md:block
        "
      >
        <div
          className="
            flex
            items-center
            gap-2
            rounded-full
            border
            border-white/[0.06]
            bg-black/25
            px-3
            py-1.5
            backdrop-blur-xl
          "
        >
          <span
            className="
              h-1.5
              w-1.5
              rounded-full
            "
            style={{
              background: config.accent,
              boxShadow: `
                0 0 10px ${config.accent}
              `,
            }}
          />

          <span className="
            text-[10px]
            uppercase
            tracking-[0.18em]
            text-white/35
          ">
            {activeScene}
          </span>
        </div>
      </div>

    </div>
  );
};

export default AnimatedLandscape;
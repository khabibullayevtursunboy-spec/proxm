import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Bug, Play, Pause, Zap } from 'lucide-react';

interface SpiderState {
  x: number;
  y: number;
  rotation: number;
  isMoving: boolean;
  isHanging: boolean;
  hangLength: number;
}

export const CrawlingSpider: React.FC = () => {
  const [spider, setSpider] = useState<SpiderState>({
    x: 120,
    y: 120,
    rotation: 45,
    isMoving: true,
    isHanging: false,
    hangLength: 0,
  });

  const [legPhase, setLegPhase] = useState(0);
  const [spiderSpeech, setSpiderSpeech] = useState<string | null>(null);
  const [spiderSpeed, setSpiderSpeed] = useState<'normal' | 'fast' | 'turbo'>('normal');
  const [isPaused, setIsPaused] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [speechTimer, setSpeechTimer] = useState<NodeJS.Timeout | null>(null);
  const [twitch, setTwitch] = useState(0);
  const [flash, setFlash] = useState(false);

  const targetRef = useRef<{ x: number; y: number }>({ x: 300, y: 300 });
  const animFrameRef = useRef<number | null>(null);

  // Pick random target in viewport
  const pickNewTarget = () => {
    if (typeof window === 'undefined') return;
    const maxX = Math.max(window.innerWidth - 120, 200);
    const maxY = Math.max(window.innerHeight - 140, 200);

    // Random chance (22%) to drop on a web string from top
    const rollWeb = Math.random() < 0.22;
    if (rollWeb) {
      const dropX = 80 + Math.random() * (maxX - 160);
      const dropY = 150 + Math.random() * 260;
      targetRef.current = { x: dropX, y: dropY };
      setSpider((prev) => ({
        ...prev,
        isHanging: true,
        hangLength: dropY,
      }));
    } else {
      const nextX = 50 + Math.random() * (maxX - 80);
      const nextY = 60 + Math.random() * (maxY - 100);
      targetRef.current = { x: nextX, y: nextY };
      setSpider((prev) => ({
        ...prev,
        isHanging: false,
      }));
    }

    // Har safar yangi manzil tanlaganda, dahshatli miltillash effekti
    setFlash(true);
    setTimeout(() => setFlash(false), 120);
  };

  // Random asabiy "twitch" (birdan silkinish) effekti — qo'rqinchli tuyg'u uchun
  useEffect(() => {
    const twitchInterval = setInterval(() => {
      if (Math.random() < 0.35 && !isPaused) {
        setTwitch(Math.random() * 6 - 3);
        setTimeout(() => setTwitch(0), 90);
      }
    }, 900);
    return () => clearInterval(twitchInterval);
  }, [isPaused]);

  // Main animation loop
  useEffect(() => {
    let lastTime = performance.now();

    const updateSpider = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (!isPaused) {
        setSpider((prev) => {
          const target = targetRef.current;
          const dx = target.x - prev.x;
          const dy = target.y - prev.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 15) {
            // Reached destination, pick new target after small pause
            setTimeout(pickNewTarget, 500 + Math.random() * 1000);
            return { ...prev, isMoving: false };
          }

          // Compute angle towards target
          const targetAngle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;

          // Smooth rotation
          let diffAngle = (targetAngle - prev.rotation) % 360;
          if (diffAngle < -180) diffAngle += 360;
          if (diffAngle > 180) diffAngle -= 360;
          const newRot = prev.rotation + diffAngle * 0.15;

          // Speed multiplier
          const speedPixels =
            spiderSpeed === 'turbo' ? 260 : spiderSpeed === 'fast' ? 160 : 90;
          const step = Math.min(speedPixels * dt, dist);

          const moveX = prev.x + (dx / dist) * step;
          const moveY = prev.y + (dy / dist) * step;

          return {
            ...prev,
            x: moveX,
            y: moveY,
            rotation: newRot,
            isMoving: true,
          };
        });

        // Leg walking cycle — tezroq va yirtqichroq
        setLegPhase((p) => (p + (spiderSpeed === 'turbo' ? 0.42 : 0.24)) % (Math.PI * 2));
      }

      animFrameRef.current = requestAnimationFrame(updateSpider);
    };

    animFrameRef.current = requestAnimationFrame(updateSpider);
    pickNewTarget();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [spiderSpeed, isPaused]);

  // Click handler on spider
  const handleSpiderClick = () => {
    const quotes = [
      "🕷️ Sen meni ko'ryapsan... lekin men seni ANCHADAN BERI kuzatib turibman.",
      "🕸️ Har bir bug (xato) — mening ovqatim. Kodingda nechta yashiringan, bilasanmi?",
      "⚡ Orqangga qara... yo'q, kech bo'ldi.",
      "🎯 Backendingga kirdim allaqachon. Faqat bilmaysan, xolos.",
      "🔥 8 ta oyog'im bor — hammasi seni kuzatish uchun.",
      "🩸 Sichqonchangni qimirlatding... men buni sezaman.",
    ];
    const pickedQuote = quotes[Math.floor(Math.random() * quotes.length)];

    if (speechTimer) clearTimeout(speechTimer);
    setSpiderSpeech(pickedQuote);
    const timer = setTimeout(() => setSpiderSpeech(null), 4200);
    setSpeechTimer(timer);

    // Qo'rqinchli miltillash + sakrash
    setFlash(true);
    setTimeout(() => setFlash(false), 150);
    pickNewTarget();
  };

  // Compute leg angles based on phase — biroz notekis, asabiy harakat
  const l1 = Math.sin(legPhase) * 17;
  const l2 = Math.sin(legPhase + 1.2) * 17;
  const l3 = Math.sin(legPhase + 2.4) * 17;
  const l4 = Math.sin(legPhase + 3.6) * 17;

  const r1 = Math.sin(legPhase + Math.PI) * 17;
  const r2 = Math.sin(legPhase + Math.PI + 1.2) * 17;
  const r3 = Math.sin(legPhase + Math.PI + 2.4) * 17;
  const r4 = Math.sin(legPhase + Math.PI + 3.6) * 17;

  return (
    <>
      <style>{`
        @keyframes eyeGlowPulse {
          0%, 100% { filter: drop-shadow(0 0 2px #ff0000); opacity: .9; }
          50% { filter: drop-shadow(0 0 8px #ff0000) drop-shadow(0 0 14px #ff2020); opacity: 1; }
        }
        @keyframes hourglassPulse {
          0%, 100% { filter: drop-shadow(0 0 2px #dc2626); }
          50% { filter: drop-shadow(0 0 10px #ff0000) drop-shadow(0 0 18px #7f1d1d); }
        }
        @keyframes webThreadFlicker {
          0%, 100% { opacity: 0.85; }
          50% { opacity: 0.45; }
        }
        @keyframes bodyBreathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.03); }
        }
        @keyframes fangDrip {
          0%, 100% { opacity: 0; transform: translateY(0); }
          40% { opacity: 1; }
          100% { opacity: 0; transform: translateY(6px); }
        }
      `}</style>

      {/* Bosilganda butun ekranni qip-qizil chaqnatib qo'rqitish effekti */}
      {flash && (
        <div
          className="fixed inset-0 z-30 pointer-events-none"
          style={{
            background: 'radial-gradient(circle at center, rgba(220,20,20,0.12), transparent 70%)',
          }}
        />
      )}

      {/* Dangling Silk Web Thread if hanging */}
      {spider.isHanging && (
        <div
          className="fixed z-40 pointer-events-none"
          style={{
            left: `${spider.x}px`,
            top: 0,
            width: '1.5px',
            height: `${spider.y}px`,
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.6), rgba(220,38,38,0.85), rgba(0,0,0,0.6))',
            boxShadow: '0 0 8px rgba(220,38,38,0.8)',
            animation: 'webThreadFlicker 1.6s ease-in-out infinite',
          }}
        />
      )}

      {/* Crawling Spider Main Body (Interactive & Large) */}
      <div
        className="fixed z-45 cursor-pointer select-none transition-transform duration-75"
        style={{
          left: `${spider.x}px`,
          top: `${spider.y}px`,
          transform: `translate(-50%, -50%) rotate(${spider.rotation + twitch}deg)`,
        }}
        onClick={handleSpiderClick}
        title="Sendan orqada turgan narsa... (Bosing, agar jur'ating yetsa)"
      >
        {/* Speech Bubble */}
        {spiderSpeech && (
          <div
            className="absolute -top-20 left-1/2 -translate-x-1/2 w-60 p-2.5 rounded-xl bg-black border-2 border-red-600 text-white font-mono text-[11px] shadow-[0_0_25px_rgba(220,38,38,0.6)] z-50 animate-in fade-in zoom-in duration-200"
            style={{
              transform: `translate(-50%, -100%) rotate(${-(spider.rotation + twitch)}deg)`,
            }}
          >
            <div className="font-bold text-red-500 flex items-center space-x-1 mb-0.5">
              <span>🕷️ ??? :</span>
            </div>
            <p className="leading-snug text-red-100/90">{spiderSpeech}</p>
          </div>
        )}

        {/* Spider SVG Body with 8 articulated crawling legs */}
        <div
          className="relative w-20 h-20 filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.95)] hover:scale-125 transition-transform"
          style={{ animation: 'bodyBreathe 2.4s ease-in-out infinite' }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <defs>
              <radialGradient id="spiderBodyGrad" cx="35%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#1f2937" />
                <stop offset="55%" stopColor="#0a0a0a" />
                <stop offset="100%" stopColor="#000000" />
              </radialGradient>
              <linearGradient id="spiderLegGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#374151" />
                <stop offset="100%" stopColor="#000000" />
              </linearGradient>
            </defs>

            {/* LEFT LEGS (4 articulated jointed legs, uzunroq va o'tkirroq) */}
            <path d={`M42,42 Q18,${23 + l1} 2,${11 + l1}`} stroke="url(#spiderLegGrad)" strokeWidth="3.4" strokeLinecap="round" fill="none" />
            <path d={`M40,48 Q13,${41 + l2} -2,${36 + l2}`} stroke="url(#spiderLegGrad)" strokeWidth="3.4" strokeLinecap="round" fill="none" />
            <path d={`M40,55 Q14,${66 + l3} 0,${74 + l3}`} stroke="url(#spiderLegGrad)" strokeWidth="3.4" strokeLinecap="round" fill="none" />
            <path d={`M42,62 Q20,${88 + l4} 8,${100 + l4}`} stroke="url(#spiderLegGrad)" strokeWidth="3.4" strokeLinecap="round" fill="none" />

            {/* RIGHT LEGS */}
            <path d={`M58,42 Q82,${23 + r1} 98,${11 + r1}`} stroke="url(#spiderLegGrad)" strokeWidth="3.4" strokeLinecap="round" fill="none" />
            <path d={`M60,48 Q87,${41 + r2} 102,${36 + r2}`} stroke="url(#spiderLegGrad)" strokeWidth="3.4" strokeLinecap="round" fill="none" />
            <path d={`M60,55 Q86,${66 + r3} 100,${74 + r3}`} stroke="url(#spiderLegGrad)" strokeWidth="3.4" strokeLinecap="round" fill="none" />
            <path d={`M58,62 Q80,${88 + r4} 92,${100 + r4}`} stroke="url(#spiderLegGrad)" strokeWidth="3.4" strokeLinecap="round" fill="none" />

            {/* Pedipalps + o'tkir zaharli tishlar (fangs) */}
            <path d="M46,34 Q41,22 35,26" stroke="#991b1b" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <path d="M54,34 Q59,22 65,26" stroke="#991b1b" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <path d="M46,42 L44,50" stroke="#f8fafc" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M54,42 L56,50" stroke="#f8fafc" strokeWidth="1.6" strokeLinecap="round" />
            {/* Tomchilayotgan zahar effekti */}
            <circle cx="44" cy="50" r="1" fill="#22c55e" style={{ animation: 'fangDrip 2.4s ease-in infinite' }} />
            <circle cx="56" cy="50" r="1" fill="#22c55e" style={{ animation: 'fangDrip 2.4s ease-in infinite 1.1s' }} />

            {/* Abdomen (Rear Body - Large Oval) — zichroq, qorong'i */}
            <ellipse cx="50" cy="65" rx="15" ry="19" fill="url(#spiderBodyGrad)" stroke="#dc2626" strokeWidth="1.4" />
            {/* Qip-qizil qurollangan bosh suyagi shakli (skull-hourglass) */}
            <path
              d="M50,54 L44,58 L47,64 L50,60 L53,64 L56,58 Z M46,68 L54,68 L50,78 Z"
              fill="#dc2626"
              style={{ animation: 'hourglassPulse 1.8s ease-in-out infinite' }}
            />

            {/* Cephalothorax (Middle Head & Chest) */}
            <circle cx="50" cy="44" r="10.5" fill="url(#spiderBodyGrad)" stroke="#1f2937" strokeWidth="1" />

            {/* Ko'zlar — 6 ta qip-qizil, kuchli porlovchi, dahshatli */}
            <circle cx="45" cy="37" r="2.1" fill="#ff0000" style={{ animation: 'eyeGlowPulse 1.4s ease-in-out infinite' }} />
            <circle cx="45" cy="37" r="0.9" fill="#fff" />
            <circle cx="55" cy="37" r="2.1" fill="#ff0000" style={{ animation: 'eyeGlowPulse 1.4s ease-in-out infinite .15s' }} />
            <circle cx="55" cy="37" r="0.9" fill="#fff" />

            <circle cx="41" cy="40" r="1.3" fill="#ff0000" style={{ animation: 'eyeGlowPulse 1.4s ease-in-out infinite .3s' }} />
            <circle cx="59" cy="40" r="1.3" fill="#ff0000" style={{ animation: 'eyeGlowPulse 1.4s ease-in-out infinite .45s' }} />

            <circle cx="38" cy="44" r="1" fill="#ff0000" style={{ animation: 'eyeGlowPulse 1.4s ease-in-out infinite .6s' }} />
            <circle cx="62" cy="44" r="1" fill="#ff0000" style={{ animation: 'eyeGlowPulse 1.4s ease-in-out infinite .75s' }} />
          </svg>
        </div>
      </div>

      {/* Mini Floating Spider Controller Widget (Bottom-Left) */}
      <div className="fixed bottom-6 left-6 z-40">
        {!showControls ? (
          <button
            onClick={() => setShowControls(true)}
            className="p-2.5 rounded-full bg-black/80 hover:bg-black text-red-500 border border-red-600/60 shadow-[0_0_18px_rgba(220,38,38,0.4)] backdrop-blur-md flex items-center space-x-1.5 text-xs font-mono transition-all hover:scale-105"
            title="O'rgimchak sozlamalari"
          >
            <span className="text-sm">🕷️</span>
            <span className="hidden sm:inline font-bold">O'rgimchak</span>
          </button>
        ) : (
          <div className="p-3 rounded-2xl bg-black/95 border border-red-600/60 shadow-[0_0_30px_rgba(220,38,38,0.35)] backdrop-blur-xl space-y-2 text-xs font-mono w-48 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between border-b border-red-500/20 pb-1.5">
              <span className="text-red-500 font-bold flex items-center space-x-1">
                <span>🕷️ O'rgimchak</span>
              </span>
              <button
                onClick={() => setShowControls(false)}
                className="text-white/60 hover:text-white text-xs px-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-white/60">Harakat tezligi:</span>
              <div className="grid grid-cols-3 gap-1">
                <button
                  onClick={() => setSpiderSpeed('normal')}
                  className={`py-1 rounded text-[10px] ${
                    spiderSpeed === 'normal'
                      ? 'bg-red-600 text-white font-bold'
                      : 'bg-white/10 text-white/70 hover:bg-white/20'
                  }`}
                >
                  Oddiy
                </button>
                <button
                  onClick={() => setSpiderSpeed('fast')}
                  className={`py-1 rounded text-[10px] ${
                    spiderSpeed === 'fast'
                      ? 'bg-red-600 text-white font-bold'
                      : 'bg-white/10 text-white/70 hover:bg-white/20'
                  }`}
                >
                  Tez
                </button>
                <button
                  onClick={() => setSpiderSpeed('turbo')}
                  className={`py-1 rounded text-[10px] ${
                    spiderSpeed === 'turbo'
                      ? 'bg-red-700 text-white font-bold ring-1 ring-red-400'
                      : 'bg-white/10 text-white/70 hover:bg-white/20'
                  }`}
                >
                  Turbo
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[10px] flex items-center space-x-1"
              >
                {isPaused ? <Play className="w-3 h-3 text-emerald-400" /> : <Pause className="w-3 h-3 text-red-500" />}
                <span>{isPaused ? 'Harakat' : 'To\'xtatish'}</span>
              </button>

              <button
                onClick={handleSpiderClick}
                className="px-2 py-1 rounded bg-red-700 hover:bg-red-600 text-white text-[10px]"
              >
                Sakrash
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
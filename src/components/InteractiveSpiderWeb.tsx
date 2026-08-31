import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Eye, EyeOff, Wind } from 'lucide-react';

interface WebNode {
  x0: number; // rest X
  y0: number; // rest Y
  x: number;  // current X
  y: number;  // current Y
  vx: number;
  vy: number;
  isPinned: boolean;
  hasDew?: boolean;
  dewSize?: number;
  dewShine?: number;
}

interface WebSpring {
  nodeA: number;
  nodeB: number;
  restLength: number;
  stiffness: number;
}

export const InteractiveSpiderWeb: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [interactivePower, setInteractivePower] = useState<'delicate' | 'elastic' | 'hyper'>('elastic');
  const [webVibrationText, setWebVibrationText] = useState<string | null>(null);

  const mouseRef = useRef<{
    x: number;
    y: number;
    prevX: number;
    prevY: number;
    vx: number;
    vy: number;
    isMoving: boolean;
    lastMoveTime: number;
  }>({
    x: -1000,
    y: -1000,
    prevX: -1000,
    prevY: -1000,
    vx: 0,
    vy: 0,
    isMoving: false,
    lastMoveTime: 0,
  });

  const nodesRef = useRef<WebNode[]>([]);
  const springsRef = useRef<WebSpring[]>([]);
  const animFrameRef = useRef<number | null>(null);

  // Initialize web structure (Top-Left corner, Top-Right corner, and Top spanning strands)
  const initWeb = (width: number, height: number) => {
    const nodes: WebNode[] = [];
    const springs: WebSpring[] = [];

    const addSpring = (iA: number, iB: number, stiffness = 0.08) => {
      const a = nodes[iA];
      const b = nodes[iB];
      if (!a || !b) return;
      const dx = b.x0 - a.x0;
      const dy = b.y0 - a.y0;
      const restLength = Math.sqrt(dx * dx + dy * dy);
      springs.push({ nodeA: iA, nodeB: iB, restLength, stiffness });
    };

    // 1. TOP-LEFT CORNER WEB
    const tlOrigin = { x: 0, y: 0 };
    const numRaysTL = 9;
    const numRingsTL = 7;
    const maxRadiusTL = Math.min(width * 0.42, 380);

    // Center anchor (pinned)
    const tlCenterIdx = nodes.length;
    nodes.push({
      x0: tlOrigin.x,
      y0: tlOrigin.y,
      x: tlOrigin.x,
      y: tlOrigin.y,
      vx: 0,
      vy: 0,
      isPinned: true,
    });

    const tlGrid: number[][] = []; // [ray][ring]

    for (let r = 0; r < numRaysTL; r++) {
      tlGrid[r] = [];
      const angle = (Math.PI / 2) * (r / (numRaysTL - 1)); // 0 to 90 deg
      for (let ring = 1; ring <= numRingsTL; ring++) {
        const dist = (maxRadiusTL * (ring / numRingsTL)) * (0.85 + Math.sin(r * 1.5) * 0.15);
        const nx = tlOrigin.x + Math.cos(angle) * dist;
        const ny = tlOrigin.y + Math.sin(angle) * dist;
        const isOuter = ring === numRingsTL;

        const idx = nodes.length;
        tlGrid[r].push(idx);

        nodes.push({
          x0: nx,
          y0: ny,
          x: nx,
          y: ny,
          vx: 0,
          vy: 0,
          isPinned: isOuter, // pin outer perimeter to screen edge
          hasDew: Math.random() < 0.45,
          dewSize: 1.5 + Math.random() * 2.8,
          dewShine: Math.random() * Math.PI * 2,
        });

        // Connect along ray
        if (ring === 1) {
          addSpring(tlCenterIdx, idx, 0.09);
        } else {
          addSpring(tlGrid[r][ring - 2], idx, 0.09);
        }

        // Connect along concentric spiral ring to neighboring ray
        if (r > 0) {
          const prevRayNode = tlGrid[r - 1][ring - 1];
          addSpring(prevRayNode, idx, 0.05);
        }
      }
    }

    // 2. TOP-RIGHT CORNER WEB
    const trOrigin = { x: width, y: 0 };
    const numRaysTR = 8;
    const numRingsTR = 6;
    const maxRadiusTR = Math.min(width * 0.38, 340);

    const trCenterIdx = nodes.length;
    nodes.push({
      x0: trOrigin.x,
      y0: trOrigin.y,
      x: trOrigin.x,
      y: trOrigin.y,
      vx: 0,
      vy: 0,
      isPinned: true,
    });

    const trGrid: number[][] = [];

    for (let r = 0; r < numRaysTR; r++) {
      trGrid[r] = [];
      const angle = Math.PI / 2 + (Math.PI / 2) * (r / (numRaysTR - 1)); // 90 to 180 deg
      for (let ring = 1; ring <= numRingsTR; ring++) {
        const dist = (maxRadiusTR * (ring / numRingsTR)) * (0.88 + Math.cos(r) * 0.12);
        const nx = trOrigin.x + Math.cos(angle) * dist;
        const ny = trOrigin.y + Math.sin(angle) * dist;
        const isOuter = ring === numRingsTR;

        const idx = nodes.length;
        trGrid[r].push(idx);

        nodes.push({
          x0: nx,
          y0: ny,
          x: nx,
          y: ny,
          vx: 0,
          vy: 0,
          isPinned: isOuter,
          hasDew: Math.random() < 0.4,
          dewSize: 1.5 + Math.random() * 2.5,
          dewShine: Math.random() * Math.PI * 2,
        });

        if (ring === 1) {
          addSpring(trCenterIdx, idx, 0.09);
        } else {
          addSpring(trGrid[r][ring - 2], idx, 0.09);
        }

        if (r > 0) {
          const prevRayNode = trGrid[r - 1][ring - 1];
          addSpring(prevRayNode, idx, 0.05);
        }
      }
    }

    // 3. TOP SPANNING BRIDGE THREAD (Connecting left and right webs across header)
    const bridgeCount = 9;
    const bridgeNodes: number[] = [];
    const startX = width * 0.25;
    const endX = width * 0.75;
    const sagY = 45;

    for (let b = 0; b <= bridgeCount; b++) {
      const t = b / bridgeCount;
      const bx = startX + (endX - startX) * t;
      const by = 15 + Math.sin(t * Math.PI) * sagY;
      const isPinned = b === 0 || b === bridgeCount;

      const idx = nodes.length;
      bridgeNodes.push(idx);

      nodes.push({
        x0: bx,
        y0: by,
        x: bx,
        y: by,
        vx: 0,
        vy: 0,
        isPinned,
        hasDew: true,
        dewSize: 2 + Math.random() * 2,
        dewShine: Math.random() * Math.PI * 2,
      });

      if (b > 0) {
        addSpring(bridgeNodes[b - 1], idx, 0.07);
      }
    }

    // Connect bridge to corner nodes
    if (tlGrid[numRaysTL - 1]?.[2] !== undefined && bridgeNodes[0] !== undefined) {
      addSpring(tlGrid[numRaysTL - 1][2], bridgeNodes[0], 0.04);
    }
    if (trGrid[0]?.[2] !== undefined && bridgeNodes[bridgeCount] !== undefined) {
      addSpring(trGrid[0][2], bridgeNodes[bridgeCount], 0.04);
    }

    nodesRef.current = nodes;
    springsRef.current = springs;
  };

  // Setup canvas & resize listener
  useEffect(() => {
    const handleResize = () => {
      if (!canvasRef.current) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvasRef.current.width = w;
      canvasRef.current.height = h;
      initWeb(w, h);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Track mouse movement & speed
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const now = performance.now();
      const m = mouseRef.current;
      const dt = Math.max((now - m.lastMoveTime) / 1000, 0.001);

      m.prevX = m.x;
      m.prevY = m.y;
      m.x = e.clientX;
      m.y = e.clientY;
      m.vx = (m.x - m.prevX) / dt;
      m.vy = (m.y - m.prevY) / dt;
      m.isMoving = true;
      m.lastMoveTime = now;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        const now = performance.now();
        const m = mouseRef.current;
        const dt = Math.max((now - m.lastMoveTime) / 1000, 0.001);

        m.prevX = m.x;
        m.prevY = m.y;
        m.x = touch.clientX;
        m.y = touch.clientY;
        m.vx = (m.x - m.prevX) / dt;
        m.vy = (m.y - m.prevY) / dt;
        m.isMoving = true;
        m.lastMoveTime = now;
      }
    };

    const handleMouseLeave = () => {
      mouseRef.current.x = -1000;
      mouseRef.current.y = -1000;
      mouseRef.current.vx = 0;
      mouseRef.current.vy = 0;
      mouseRef.current.isMoving = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  // Physical simulation & rendering loop
  useEffect(() => {
    if (!isVisible) return;

    let lastTime = performance.now();

    const render = (time: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dt = Math.min((time - lastTime) / 1000, 0.04);
      lastTime = time;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const nodes = nodesRef.current;
      const springs = springsRef.current;
      const mouse = mouseRef.current;

      // Mouse speed & power multiplier
      const powerMul =
        interactivePower === 'hyper' ? 2.4 : interactivePower === 'elastic' ? 1.4 : 0.7;
      const interactionRadius = interactivePower === 'hyper' ? 240 : 170;
      const damping = 0.91; // smooth air drag

      // 1. Calculate Forces on each unpinned node
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.isPinned) continue;

        // Return force to rest position (spring anchor)
        const dRestX = n.x0 - n.x;
        const dRestY = n.y0 - n.y;
        const returnForceK = 0.055;
        n.vx += dRestX * returnForceK;
        n.vy += dRestY * returnForceK;

        // Mouse interaction force (deflection / push & pull)
        const dxM = n.x - mouse.x;
        const dyM = n.y - mouse.y;
        const distM = Math.sqrt(dxM * dxM + dyM * dyM);

        if (distM < interactionRadius && distM > 0.1) {
          const factor = (1 - distM / interactionRadius);
          // Push away from cursor + drag slightly with mouse velocity
          const pushForce = factor * factor * 16 * powerMul;
          const nxDir = dxM / distM;
          const nyDir = dyM / distM;

          n.vx += nxDir * pushForce + (mouse.vx * 0.008 * factor * powerMul);
          n.vy += nyDir * pushForce + (mouse.vy * 0.008 * factor * powerMul);

          // Subtle text feedback occasionally
          if (factor > 0.7 && Math.random() < 0.01) {
            setWebVibrationText("🕸️ To'r tebrandi!");
            setTimeout(() => setWebVibrationText(null), 1200);
          }
        }

        // Apply velocity & damping
        n.vx *= damping;
        n.vy *= damping;
        n.x += n.vx;
        n.y += n.vy;
      }

      // 2. Spring constraints between connected nodes
      for (let s = 0; s < springs.length; s++) {
        const spring = springs[s];
        const a = nodes[spring.nodeA];
        const b = nodes[spring.nodeB];
        if (!a || !b) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const currentDist = Math.sqrt(dx * dx + dy * dy);
        if (currentDist === 0) continue;

        const delta = (currentDist - spring.restLength) * spring.stiffness;
        const nx = dx / currentDist;
        const ny = dy / currentDist;

        if (!a.isPinned) {
          a.vx += nx * delta * 0.5;
          a.vy += ny * delta * 0.5;
        }
        if (!b.isPinned) {
          b.vx -= nx * delta * 0.5;
          b.vy -= ny * delta * 0.5;
        }
      }

      // 3. DRAW SPIDER WEB THREADS
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Pass 1: Outer ethereal glow
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let s = 0; s < springs.length; s++) {
        const spring = springs[s];
        const a = nodes[spring.nodeA];
        const b = nodes[spring.nodeB];
        if (!a || !b) continue;
        ctx.moveTo(a.x, a.y);
        // Slight curve if stretched
        const midX = (a.x + b.x) * 0.5;
        const midY = (a.y + b.y) * 0.5 + 1.2;
        ctx.quadraticCurveTo(midX, midY, b.x, b.y);
      }
      ctx.stroke();

      // Pass 2: Main crisp silk thread (iridescent light)
      ctx.strokeStyle = 'rgba(240, 245, 255, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let s = 0; s < springs.length; s++) {
        const spring = springs[s];
        const a = nodes[spring.nodeA];
        const b = nodes[spring.nodeB];
        if (!a || !b) continue;
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();

      // Pass 3: Draw sparkling dew drops on nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!n.hasDew) continue;

        n.dewShine = (n.dewShine || 0) + 0.03;
        const shine = Math.sin(n.dewShine);
        const radius = Math.max(0.8, (n.dewSize || 1.8) + shine * 0.5);

        // Dew glow
        const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, radius * 2.5);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        grad.addColorStop(0.4, 'rgba(165, 243, 252, 0.6)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, radius * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Dew center dot
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, radius * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isVisible, interactivePower]);

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {/* Interactive Web Canvas */}
      {isVisible && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
      )}

      {/* Vibration notification badge */}
      {webVibrationText && (
        <div className="absolute top-20 right-6 px-3 py-1.5 rounded-full bg-slate-950/80 border border-yellow-400/50 text-yellow-300 text-xs font-mono font-bold shadow-lg animate-bounce pointer-events-none">
          {webVibrationText}
        </div>
      )}

      {/* Floating control widget in bottom right */}
      <div className="pointer-events-auto absolute bottom-24 right-4 sm:right-6 flex flex-col items-end space-y-2">
        <div className="flex items-center space-x-1.5 p-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/20 shadow-2xl">
          <button
            onClick={() => setIsVisible(!isVisible)}
            title={isVisible ? "To'rni yashirish" : "To'rni ko'rsatish"}
            className={`p-2 rounded-full text-xs font-bold transition-all flex items-center space-x-1 ${
              isVisible
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline text-[11px] font-mono">
              {isVisible ? "Jonli To'r" : "To'r yopiq"}
            </span>
          </button>

          {isVisible && (
            <div className="flex items-center space-x-1 pr-1">
              <button
                onClick={() => setInteractivePower('delicate')}
                className={`px-2 py-1 rounded-full text-[10px] font-mono font-bold transition-all ${
                  interactivePower === 'delicate'
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Mayin harakat"
              >
                Mayin
              </button>
              <button
                onClick={() => setInteractivePower('elastic')}
                className={`px-2 py-1 rounded-full text-[10px] font-mono font-bold transition-all ${
                  interactivePower === 'elastic'
                    ? 'bg-yellow-400 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Elastik tebranish (Standart)"
              >
                Elastik
              </button>
              <button
                onClick={() => setInteractivePower('hyper')}
                className={`px-2 py-1 rounded-full text-[10px] font-mono font-bold transition-all ${
                  interactivePower === 'hyper'
                    ? 'bg-rose-500 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Giper tebranish"
              >
                Giper
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useReducedMotion } from "framer-motion";
import { isLowEnd } from "@/hooks/hooks";

/**
 * One lightweight, shared <canvas> that renders every particle effect in the
 * app (hearts, petals, confetti, sparkles). Sprites are pre-rendered once, the
 * particle pool is capped, and the render loop sleeps when nothing is alive.
 */

export type ParticleKind = "heart" | "petal" | "confetti" | "sparkle";

export interface AmbientConfig {
  hearts?: number; // particles per second
  petals?: number;
  confetti?: number;
  sparkles?: number;
}

export interface BurstOptions {
  x: number;
  y: number;
  count?: number;
  kinds?: ParticleKind[];
  /** total cone width in radians (2π = all directions) */
  spread?: number;
  /** centre angle in radians (default straight up) */
  angle?: number;
  speed?: number;
  size?: [number, number];
  gravity?: number;
}

interface FxApi {
  burst: (o: BurstOptions) => void;
  trail: (x: number, y: number) => void;
  pushAmbient: (cfg: AmbientConfig) => () => void;
}

const FxContext = createContext<FxApi>({
  burst: () => undefined,
  trail: () => undefined,
  pushAmbient: () => () => undefined,
});

export const useFx = () => useContext(FxContext);

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  age: number;
  max: number;
  kind: ParticleKind;
  spr: HTMLCanvasElement;
  g: number;
  drag: number;
  sway: number;
  swayF: number;
  phase: number;
  alpha: number;
  flutter: boolean;
  twinkle: boolean;
  /** when set, the particle is fading out and will be removed in this many seconds */
  fade?: number;
}

/* ------------------------------ sprites -------------------------------- */

const HEART_PATH = "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

function makeSprite(size: number, draw: (c: CanvasRenderingContext2D, s: number) => void) {
  const cv = document.createElement("canvas");
  cv.width = size;
  cv.height = size;
  const c = cv.getContext("2d")!;
  draw(c, size);
  return cv;
}

function heartSprite(color: string, glow: string) {
  return makeSprite(64, (c, s) => {
    const path = new Path2D(HEART_PATH);
    c.save();
    c.translate(s * 0.08, s * 0.08);
    c.scale((s * 0.84) / 24, (s * 0.84) / 24);
    c.shadowColor = glow;
    c.shadowBlur = 5;
    const grad = c.createLinearGradient(4, 2, 20, 22);
    grad.addColorStop(0, color);
    grad.addColorStop(1, glow);
    c.fillStyle = grad;
    c.fill(path);
    c.shadowBlur = 0;
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.beginPath();
    c.ellipse(7.6, 7.2, 2.6, 1.5, -0.6, 0, Math.PI * 2);
    c.fill();
    c.restore();
  });
}

function petalSprite(a: string, b: string) {
  return makeSprite(64, (c, s) => {
    c.translate(s / 2, s / 2);
    const grad = c.createLinearGradient(-10, -26, 12, 26);
    grad.addColorStop(0, a);
    grad.addColorStop(1, b);
    c.fillStyle = grad;
    c.beginPath();
    c.moveTo(0, -26);
    c.bezierCurveTo(22, -16, 24, 12, 2, 26);
    c.bezierCurveTo(-4, 22, -22, 10, -16, -12);
    c.bezierCurveTo(-12, -20, -6, -24, 0, -26);
    c.fill();
    c.strokeStyle = "rgba(255,255,255,0.22)";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(0, -20);
    c.quadraticCurveTo(3, 0, 1, 20);
    c.stroke();
  });
}

function confettiSprite(color: string, round: boolean) {
  return makeSprite(32, (c, s) => {
    c.fillStyle = color;
    c.beginPath();
    if (round) c.arc(s / 2, s / 2, s * 0.28, 0, Math.PI * 2);
    else if (typeof c.roundRect === "function") c.roundRect(s * 0.18, s * 0.34, s * 0.64, s * 0.32, 3);
    else c.rect(s * 0.18, s * 0.34, s * 0.64, s * 0.32);
    c.fill();
  });
}

function sparkleSprite(color: string) {
  return makeSprite(48, (c, s) => {
    const cx = s / 2;
    const glow = c.createRadialGradient(cx, cx, 0, cx, cx, cx);
    glow.addColorStop(0, "rgba(255,255,255,0.95)");
    glow.addColorStop(0.25, color);
    glow.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = glow;
    c.globalAlpha = 0.65;
    c.fillRect(0, 0, s, s);
    c.globalAlpha = 1;
    c.fillStyle = "#fff";
    c.beginPath();
    c.moveTo(cx, 2);
    c.quadraticCurveTo(cx + 2, cx - 2, s - 2, cx);
    c.quadraticCurveTo(cx + 2, cx + 2, cx, s - 2);
    c.quadraticCurveTo(cx - 2, cx + 2, 2, cx);
    c.quadraticCurveTo(cx - 2, cx - 2, cx, 2);
    c.fill();
  });
}

interface Sprites {
  heart: HTMLCanvasElement[];
  petal: HTMLCanvasElement[];
  confetti: HTMLCanvasElement[];
  sparkle: HTMLCanvasElement[];
}

let spriteCache: Sprites | null = null;
function getSprites(): Sprites {
  if (spriteCache) return spriteCache;
  spriteCache = {
    heart: [
      heartSprite("#ff7a9c", "#e11d48"),
      heartSprite("#ffb3c7", "#f0647f"),
      heartSprite("#ff4d79", "#be123c"),
      heartSprite("#e6d6ff", "#a78bda"),
      heartSprite("#fff0f5", "#ff9db7"),
    ],
    petal: [
      petalSprite("#ff6b8b", "#b3123f"),
      petalSprite("#ff9db7", "#e11d48"),
      petalSprite("#e8456b", "#8a0f33"),
      petalSprite("#ffc2d3", "#f0647f"),
    ],
    confetti: [
      confettiSprite("#ff6b8b", false),
      confettiSprite("#ffb3c7", false),
      confettiSprite("#c8b6f2", false),
      confettiSprite("#f7d58b", false),
      confettiSprite("#fff6e8", false),
      confettiSprite("#ff8fab", true),
      confettiSprite("#d9ccf5", true),
      confettiSprite("#f7d58b", true),
    ],
    sparkle: [sparkleSprite("rgba(255,214,140,0.9)"), sparkleSprite("rgba(255,182,206,0.9)"), sparkleSprite("rgba(255,255,255,0.9)")],
  };
  return spriteCache;
}

/* ------------------------------ provider ------------------------------- */

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]) => arr[(Math.random() * arr.length) | 0];

interface Engine {
  particles: P[];
  ambient: AmbientConfig[];
  acc: Record<string, number>;
  raf: number;
  last: number;
  w: number;
  h: number;
  dpr: number;
  quality: number;
  max: number;
  wake: () => void;
}

function createEngine(): Engine {
  const low = isLowEnd();
  return {
    particles: [],
    ambient: [],
    acc: {},
    raf: 0,
    last: 0,
    w: window.innerWidth,
    h: window.innerHeight,
    dpr: 1,
    quality: low ? 0.55 : 1,
    max: low ? 170 : 340,
    wake: () => undefined,
  };
}

export function FxProvider({ children }: { children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion() ?? false;
  const reduceRef = useRef(reduce);
  reduceRef.current = reduce;

  // everything mutable lives in one ref so the API object is stable
  const engine = useRef<Engine | null>(null);

  const api = useMemo<FxApi>(() => {
    // created lazily: child effects run before this provider's own effect
    const get = () => (engine.current ??= createEngine());

    const spawn = (kind: ParticleKind, x: number, y: number, opts: Partial<P> = {}) => {
      const e = get();
      if (e.particles.length >= e.max) return;
      const s = getSprites();
      const spr = pick(s[kind]);
      const base: P = {
        x,
        y,
        vx: 0,
        vy: 0,
        rot: rand(-0.5, 0.5),
        vr: rand(-1, 1),
        size: 20,
        age: 0,
        max: 6,
        kind,
        spr,
        g: 0,
        drag: 0,
        sway: 0,
        swayF: 1,
        phase: Math.random() * 6.28,
        alpha: 0.9,
        flutter: false,
        twinkle: false,
      };
      e.particles.push(Object.assign(base, opts));
    };

    const burst = (o: BurstOptions) => {
      const e = get();
      const count = Math.round((o.count ?? 20) * e.quality * (reduceRef.current ? 0.3 : 1));
      const kinds = o.kinds ?? ["heart"];
      const spread = o.spread ?? Math.PI * 0.8;
      const angle = o.angle ?? -Math.PI / 2;
      const speed = o.speed ?? 360;
      for (let i = 0; i < count; i++) {
        const kind = pick(kinds);
        const a = angle + rand(-spread / 2, spread / 2);
        const v = speed * rand(0.35, 1);
        const sizeRange = o.size ?? (kind === "confetti" ? [9, 15] : kind === "sparkle" ? [10, 22] : [16, 34]);
        spawn(kind, o.x + rand(-6, 6), o.y + rand(-6, 6), {
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          size: rand(sizeRange[0], sizeRange[1]),
          max: rand(2.4, 4.2),
          g: o.gravity ?? (kind === "heart" ? 120 : kind === "sparkle" ? 40 : 520),
          drag: kind === "confetti" ? 1.6 : 1.1,
          sway: kind === "petal" ? 18 : 6,
          swayF: rand(1.5, 3),
          vr: rand(-5, 5),
          flutter: kind === "confetti" || kind === "petal",
          twinkle: kind === "sparkle",
          alpha: kind === "sparkle" ? 1 : 0.95,
        });
      }
      e.wake();
    };

    const trail = (x: number, y: number) => {
      if (reduceRef.current) return;
      spawn("heart", x + rand(-4, 4), y + rand(-2, 6), {
        vx: rand(-14, 14),
        vy: -rand(26, 58),
        size: rand(7, 12),
        max: rand(0.8, 1.2),
        vr: rand(-1, 1),
        alpha: 0.85,
      });
      get().wake();
    };

    const pushAmbient = (cfg: AmbientConfig) => {
      const e = get();
      e.ambient.push(cfg);
      e.wake();
      return () => {
        const i = e.ambient.indexOf(cfg);
        if (i >= 0) e.ambient.splice(i, 1);
        // leftovers from the finished effect dissolve instead of drifting into the next scene
        for (const p of e.particles) if (p.fade === undefined) p.fade = 0.4 + Math.random() * 0.9;
        e.wake();
      };
    };

    return { burst, trail, pushAmbient };
  }, []);

  const resize = useCallback(() => {
    const e = engine.current;
    const cv = canvasRef.current;
    if (!e || !cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, e.quality < 1 ? 1.5 : 2);
    e.dpr = dpr;
    e.w = window.innerWidth;
    e.h = window.innerHeight;
    cv.width = Math.floor(e.w * dpr);
    cv.height = Math.floor(e.h * dpr);
    cv.style.width = `${e.w}px`;
    cv.style.height = `${e.h}px`;
  }, []);

  useEffect(() => {
    const cv = canvasRef.current!;
    const ctx = cv.getContext("2d", { alpha: true })!;
    const e = (engine.current ??= createEngine());
    getSprites();
    resize();

    const emit = (dt: number) => {
      const cfg: AmbientConfig = {};
      for (const a of e.ambient) {
        cfg.hearts = (cfg.hearts ?? 0) + (a.hearts ?? 0);
        cfg.petals = (cfg.petals ?? 0) + (a.petals ?? 0);
        cfg.confetti = (cfg.confetti ?? 0) + (a.confetti ?? 0);
        cfg.sparkles = (cfg.sparkles ?? 0) + (a.sparkles ?? 0);
      }
      if (reduceRef.current) return;
      const rates: [ParticleKind, number][] = [
        ["heart", cfg.hearts ?? 0],
        ["petal", cfg.petals ?? 0],
        ["confetti", cfg.confetti ?? 0],
        ["sparkle", cfg.sparkles ?? 0],
      ];
      for (const [kind, rate] of rates) {
        if (!rate) continue;
        let acc = (e.acc[kind] ?? 0) + rate * e.quality * dt;
        while (acc >= 1) {
          acc -= 1;
          if (e.particles.length >= e.max) {
            acc = 0;
            break;
          }
          const scale = e.w < 640 ? 0.8 : 1;
          const s = getSprites();
          if (kind === "heart") {
            e.particles.push({
              x: rand(0, e.w), y: e.h + 30, vx: rand(-12, 12), vy: -rand(60, 150),
              rot: rand(-0.4, 0.4), vr: rand(-0.6, 0.6), size: rand(14, 36) * scale,
              age: 0, max: 14, kind, spr: pick(s.heart), g: 0, drag: 0,
              sway: rand(14, 38), swayF: rand(0.6, 1.4), phase: rand(0, 6.28),
              alpha: rand(0.55, 0.95), flutter: false, twinkle: false,
            });
          } else if (kind === "petal") {
            e.particles.push({
              x: rand(-0.1 * e.w, e.w * 1.05), y: -30, vx: rand(10, 40), vy: rand(50, 110),
              rot: rand(0, 6.28), vr: rand(-2.5, 2.5), size: rand(18, 34) * scale,
              age: 0, max: 18, kind, spr: pick(s.petal), g: 0, drag: 0,
              sway: rand(22, 50), swayF: rand(0.8, 1.6), phase: rand(0, 6.28),
              alpha: 0.95, flutter: true, twinkle: false,
            });
          } else if (kind === "confetti") {
            e.particles.push({
              x: rand(0, e.w), y: -20, vx: rand(-20, 20), vy: rand(80, 170),
              rot: rand(0, 6.28), vr: rand(-6, 6), size: rand(9, 15),
              age: 0, max: 14, kind, spr: pick(s.confetti), g: 0, drag: 0,
              sway: rand(10, 26), swayF: rand(1.5, 3), phase: rand(0, 6.28),
              alpha: 0.95, flutter: true, twinkle: false,
            });
          } else {
            e.particles.push({
              x: rand(0, e.w), y: rand(0, e.h), vx: rand(-4, 4), vy: rand(-10, 4),
              rot: rand(0, 1), vr: rand(-0.6, 0.6), size: rand(10, 24),
              age: 0, max: rand(1.8, 3.6), kind, spr: pick(s.sparkle), g: 0, drag: 0,
              sway: 0, swayF: 1, phase: 0, alpha: 1, flutter: false, twinkle: true,
            });
          }
        }
        e.acc[kind] = acc;
      }
    };

    const frame = (now: number) => {
      e.raf = 0;
      const dt = Math.min((now - e.last) / 1000, 0.05);
      e.last = now;
      emit(dt);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);

      const list = e.particles;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.age += dt;
        p.phase += dt * p.swayF;
        if (p.drag) {
          const d = Math.exp(-p.drag * dt);
          p.vx *= d;
          p.vy *= d;
        }
        p.vy += p.g * dt;
        p.x += (p.vx + (p.sway ? Math.cos(p.phase) * p.sway : 0)) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;

        if (p.fade !== undefined) p.fade -= dt;
        const out = p.y < -60 || p.y > e.h + 70 || p.x < -80 || p.x > e.w + 80;
        if (p.age >= p.max || out || (p.fade !== undefined && p.fade <= 0)) {
          list[i] = list[list.length - 1];
          list.pop();
          continue;
        }

        let a = p.alpha;
        const lifeT = p.age / p.max;
        if (p.twinkle) a *= Math.sin(lifeT * Math.PI);
        else if (lifeT > 0.7) a *= (1 - lifeT) / 0.3;
        if (p.age < 0.15) a *= p.age / 0.15;
        if (p.kind === "heart" && p.max > 10) a *= Math.min(1, Math.max(0, p.y / (e.h * 0.22)));
        if (p.fade !== undefined) a *= Math.min(1, p.fade / 0.5);
        if (a <= 0.01) continue;

        const sc = p.size / p.spr.width;
        const sx = p.flutter ? 0.35 + 0.65 * Math.abs(Math.cos(p.phase * 1.7)) : 1;
        const cos = Math.cos(p.rot) * sc * e.dpr;
        const sin = Math.sin(p.rot) * sc * e.dpr;
        ctx.setTransform(cos * sx, sin * sx, -sin, cos, p.x * e.dpr, p.y * e.dpr);
        ctx.globalAlpha = a;
        ctx.drawImage(p.spr, -p.spr.width / 2, -p.spr.height / 2);
      }
      ctx.globalAlpha = 1;

      if (list.length > 0 || e.ambient.length > 0) {
        e.raf = requestAnimationFrame(frame);
      }
    };

    e.wake = () => {
      if (!e.raf) {
        e.last = performance.now();
        e.raf = requestAnimationFrame(frame);
      }
    };

    window.addEventListener("resize", resize);
    // anything that asked for particles before the canvas existed
    if (e.ambient.length > 0 || e.particles.length > 0) e.wake();
    return () => {
      window.removeEventListener("resize", resize);
      if (e.raf) cancelAnimationFrame(e.raf);
      e.raf = 0;
      e.wake = () => undefined;
    };
  }, [resize]);

  return (
    <FxContext.Provider value={api}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30"
      />
    </FxContext.Provider>
  );
}

import { memo, useMemo } from "react";
import { useReducedMotion } from "framer-motion";
import { isLowEnd } from "@/hooks/hooks";

const COLORS: [string, string][] = [
  ["#ff9db7", "#e11d48"],
  ["#ffc2d3", "#f0647f"],
  ["#e6d6ff", "#a78bda"],
  ["#ff7a9c", "#b3123f"],
  ["#fff0d6", "#f2b880"],
  ["#ffb3c7", "#d94a76"],
  ["#d9ccf5", "#8f6fd1"],
];

function Balloon({ a, b, id }: { a: string; b: string; id: string }) {
  return (
    <svg viewBox="0 0 60 150" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="0.25" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </radialGradient>
      </defs>
      <path d="M30 98 C 22 112 38 122 30 150" stroke="rgba(120,60,80,0.55)" strokeWidth="1.2" fill="none" />
      <path d="M30 92 L24 102 L36 102 Z" fill={b} />
      <ellipse cx="30" cy="48" rx="26" ry="44" fill={`url(#${id})`} />
      <ellipse cx="20" cy="30" rx="5" ry="10" fill="rgba(255,255,255,0.5)" transform="rotate(20 20 30)" />
    </svg>
  );
}

/** Celebration balloons drifting up the screen. Pure CSS animation. */
export const Balloons = memo(function Balloons({ count = 7 }: { count?: number }) {
  const reduce = useReducedMotion();
  const items = useMemo(() => {
    const n = isLowEnd() ? Math.min(count, 5) : count;
    return Array.from({ length: n }, (_, i) => ({
      id: i,
      left: 4 + (i * 92) / n + Math.random() * 6,
      w: 38 + Math.random() * 26,
      dur: 15 + Math.random() * 9,
      delay: 0.4 + Math.random() * 6 + i * 0.5,
      swayDur: 3.5 + Math.random() * 2.5,
      colors: COLORS[i % COLORS.length],
    }));
  }, [count]);

  if (reduce) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((b) => (
        <div
          key={b.id}
          className="fx-anim absolute will-change-transform"
          style={{
            left: `${b.left}%`,
            bottom: "-190px",
            width: b.w,
            height: b.w * 2.5,
            animation: `balloon-rise ${b.dur}s cubic-bezier(.3,.1,.6,1) ${b.delay}s infinite backwards`,
          }}
        >
          <div className="fx-anim h-full w-full will-change-transform" style={{ animation: `balloon-sway ${b.swayDur}s ease-in-out infinite`, transformOrigin: "50% 100%" }}>
            <Balloon a={b.colors[0]} b={b.colors[1]} id={`bl-${b.id}`} />
          </div>
        </div>
      ))}
    </div>
  );
});

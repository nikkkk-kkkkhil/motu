import { memo, useMemo } from "react";
import { useReducedMotion } from "framer-motion";
import { isLowEnd } from "@/hooks/hooks";

type Tone = "pink" | "gold" | "white" | "lavender";

const TONES: Record<Tone, string[]> = {
  pink: ["rgba(255,150,185,0.9)", "rgba(255,200,220,0.9)", "rgba(255,255,255,0.95)"],
  gold: ["rgba(255,222,150,0.95)", "rgba(255,240,200,0.9)", "rgba(255,255,255,0.9)"],
  white: ["rgba(255,255,255,0.95)", "rgba(255,235,245,0.9)", "rgba(220,205,255,0.9)"],
  lavender: ["rgba(200,180,255,0.9)", "rgba(255,190,220,0.9)", "rgba(255,255,255,0.9)"],
};

interface Props {
  count?: number;
  tone?: Tone;
  minSize?: number;
  maxSize?: number;
  className?: string;
}

/** Soft glowing bokeh / dust particles that twinkle and drift. CSS only. */
export const GlowParticles = memo(function GlowParticles({
  count = 26,
  tone = "pink",
  minSize = 3,
  maxSize = 10,
  className = "",
}: Props) {
  const reduce = useReducedMotion();
  const items = useMemo(() => {
    const n = isLowEnd() ? Math.ceil(count * 0.6) : count;
    const palette = TONES[tone];
    return Array.from({ length: n }, (_, i) => {
      const size = minSize + Math.random() * (maxSize - minSize);
      return {
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size,
        color: palette[i % palette.length],
        driftDur: 10 + Math.random() * 14,
        twDur: 2.4 + Math.random() * 3.6,
        delay: -Math.random() * 12,
        dx: (Math.random() - 0.5) * 70,
        dy: 20 + Math.random() * 50,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, tone]);

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {items.map((p) => (
        <span
          key={p.id}
          className="fx-anim absolute block will-change-transform"
          style={
            {
              left: `${p.left}%`,
              top: `${p.top}%`,
              animation: reduce ? undefined : `orb-drift ${p.driftDur}s ease-in-out ${p.delay}s infinite`,
              "--dx": `${p.dx}px`,
              "--dy": `${p.dy}px`,
            } as React.CSSProperties
          }
        >
          <span
            className="fx-anim block rounded-full"
            style={{
              width: p.size,
              height: p.size,
              background: p.color,
              boxShadow: `0 0 ${p.size * 3}px ${p.size * 0.9}px ${p.color}`,
              opacity: reduce ? 0.55 : undefined,
              animation: reduce ? undefined : `twinkle ${p.twDur}s ease-in-out ${p.delay}s infinite`,
            }}
          />
        </span>
      ))}
    </div>
  );
});

import { memo, useMemo } from "react";
import { useReducedMotion } from "framer-motion";
import { HeartIcon } from "./HeartIcon";
import { isLowEnd } from "@/hooks/hooks";

interface Props {
  count?: number;
  colors?: string[];
  className?: string;
  minSize?: number;
  maxSize?: number;
}

/**
 * Lightweight CSS-only hearts drifting upwards. No JS per frame — the GPU does
 * all the work via a single keyframe animation.
 */
export const FloatingHearts = memo(function FloatingHearts({
  count = 16,
  colors = ["#ff7a9c", "#ffb3c7", "#f0647f", "#d9ccf5", "#fff0f5"],
  className = "",
  minSize = 10,
  maxSize = 28,
}: Props) {
  const reduce = useReducedMotion();
  const items = useMemo(() => {
    const n = isLowEnd() ? Math.ceil(count * 0.65) : count;
    return Array.from({ length: n }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: minSize + Math.random() * (maxSize - minSize),
      dur: 12 + Math.random() * 12,
      delay: -Math.random() * 20,
      drift: (Math.random() - 0.5) * 120,
      r0: -20 + Math.random() * 40,
      r1: -30 + Math.random() * 60,
      o: 0.35 + Math.random() * 0.45,
      color: colors[i % colors.length],
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  if (reduce) return null;

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {items.map((h) => (
        <HeartIcon
          key={h.id}
          className="fx-anim absolute will-change-transform"
          color={h.color}
          style={
            {
              left: `${h.left}%`,
              bottom: "-40px",
              width: h.size,
              height: h.size,
              animation: `float-up ${h.dur}s linear ${h.delay}s infinite`,
              "--drift": `${h.drift}px`,
              "--r0": `${h.r0}deg`,
              "--r1": `${h.r1}deg`,
              "--o": h.o,
              filter: "drop-shadow(0 0 6px rgba(255,120,160,0.45))",
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
});

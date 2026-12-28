import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { HEART_PATH } from "./HeartIcon";

interface Props {
  /** any CSS size, e.g. "9rem" or "clamp(7rem, 30vw, 14rem)" */
  size: string;
  /** "rose" = soft pinks, "ruby" = deep cinematic red */
  tone?: "rose" | "ruby";
  className?: string;
  delay?: number;
}

/** A glossy heart that beats with a natural "lub-dub" rhythm. */
export function BeatingHeart({ size, tone = "rose", className = "", delay = 0 }: Props) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const c =
    tone === "ruby"
      ? { a: "#ff3b5c", b: "#d2113a", c: "#6e0a22", glow: "rgba(255,40,80,0.55)" }
      : { a: "#ff8fab", b: "#f0486e", c: "#b3123f", glow: "rgba(255,90,130,0.5)" };

  const beat = {
    scale: [1, 1.13, 1.02, 1.2, 1],
    transition: { duration: 1.7, repeat: Infinity, times: [0, 0.14, 0.28, 0.42, 1], ease: "easeInOut" as const, delay },
  };
  const halo = {
    scale: [1, 1.25, 1.05, 1.4, 1],
    opacity: [0.5, 0.9, 0.55, 1, 0.5],
    transition: { duration: 1.7, repeat: Infinity, times: [0, 0.14, 0.28, 0.42, 1], ease: "easeInOut" as const, delay },
  };

  return (
    <div className={`relative grid place-items-center ${className}`} style={{ width: size, height: size }}>
      <motion.div
        aria-hidden="true"
        className="absolute inset-[-18%] rounded-full blur-2xl"
        style={{ background: `radial-gradient(circle, ${c.glow} 0%, transparent 68%)` }}
        animate={reduce ? undefined : halo}
      />
      <motion.svg
        viewBox="0 0 24 24"
        className="relative h-full w-full"
        style={{ filter: `drop-shadow(0 10px 22px ${c.glow})` }}
        animate={reduce ? undefined : beat}
        role="img"
        aria-label="A beating heart"
      >
        <defs>
          <radialGradient id={`h-${uid}`} cx="35%" cy="28%" r="85%">
            <stop offset="0" stopColor={c.a} />
            <stop offset="0.55" stopColor={c.b} />
            <stop offset="1" stopColor={c.c} />
          </radialGradient>
        </defs>
        <path d={HEART_PATH} fill={`url(#h-${uid})`} />
        <ellipse cx="7.6" cy="7.4" rx="2.7" ry="1.6" transform="rotate(-38 7.6 7.4)" fill="rgba(255,255,255,0.45)" />
        <ellipse cx="15.4" cy="6.4" rx="0.9" ry="0.5" transform="rotate(-20 15.4 6.4)" fill="rgba(255,255,255,0.3)" />
      </motion.svg>
    </div>
  );
}

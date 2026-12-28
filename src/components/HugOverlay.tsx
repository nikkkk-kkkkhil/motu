import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { RotateCcw, X } from "lucide-react";
import { BeatingHeart } from "./BeatingHeart";
import { PillButton } from "./Buttons";
import { HeartParticles } from "./HeartParticles";

/** Two soft figures that run into each other's arms. */
function HugFigures() {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <div className="relative mx-auto w-[min(78vw,21rem)]">
      {/* heart that floats up from between them */}
      <motion.div
        className="absolute left-1/2 top-0 z-10 -translate-x-1/2"
        initial={{ opacity: 0, y: 30, scale: 0 }}
        animate={{ opacity: 1, y: -34, scale: 1 }}
        transition={{ delay: reduce ? 0 : 2.1, duration: 1, ease }}
      >
        <BeatingHeart size="4.2rem" tone="ruby" />
      </motion.div>

      <svg viewBox="0 0 320 270" className="relative w-full overflow-visible" role="img" aria-label="Two people hugging">
        <defs>
          <linearGradient id={`a-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff9db7" />
            <stop offset="1" stopColor="#e11d48" />
          </linearGradient>
          <linearGradient id={`b-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#efe3ff" />
            <stop offset="1" stopColor="#9a78d6" />
          </linearGradient>
          <radialGradient id={`glow-${uid}`} cx="50%" cy="60%" r="50%">
            <stop offset="0" stopColor="rgba(255,140,175,0.55)" />
            <stop offset="1" stopColor="rgba(255,140,175,0)" />
          </radialGradient>
        </defs>

        <motion.ellipse cx="160" cy="170" rx="150" ry="110" fill={`url(#glow-${uid})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 1.6 }} />

        {/* Nikita (left) */}
        <motion.g
          initial={{ x: reduce ? 0 : -110, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: reduce ? 0.3 : 1.5, ease, delay: 0.2 }}
        >
          <motion.g animate={reduce ? undefined : { scaleX: [1, 0.975, 1] }} transition={{ delay: 2.2, duration: 1.8, repeat: Infinity, ease: "easeInOut" }} style={{ transformOrigin: "160px 270px" }}>
            <path d="M82 270C82 196 98 150 130 150c22 0 34 10 38 30v90Z" fill={`url(#a-${uid})`} />
            <circle cx="127" cy="104" r="27" fill="#ffd9c9" />
            <path d="M99 104a28 28 0 0 1 56 0c-10-14-28-18-40-14-8 3-13 8-16 14Z" fill="#3a1624" />
            <circle cx="104" cy="80" r="11" fill="#3a1624" />
            <path d="M119 110q5 5 10 0" stroke="#7a3550" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M136 108q4 4 8 0" stroke="#7a3550" strokeWidth="2" fill="none" strokeLinecap="round" />
            <ellipse cx="116" cy="121" rx="5.5" ry="3.4" fill="#ff8fab" opacity="0.6" />
            <ellipse cx="141" cy="119" rx="5" ry="3.2" fill="#ff8fab" opacity="0.6" />
          </motion.g>
        </motion.g>

        {/* Nikhil (right) */}
        <motion.g
          initial={{ x: reduce ? 0 : 110, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: reduce ? 0.3 : 1.5, ease, delay: 0.2 }}
        >
          <motion.g animate={reduce ? undefined : { scaleX: [1, 0.975, 1] }} transition={{ delay: 2.2, duration: 1.8, repeat: Infinity, ease: "easeInOut" }} style={{ transformOrigin: "160px 270px" }}>
            <path d="M238 270c0-74-16-120-48-120-22 0-34 10-38 30v90Z" fill={`url(#b-${uid})`} />
            <circle cx="193" cy="104" r="27" fill="#f6cdb6" />
            <path d="M165 100a28 28 0 0 1 56 0c-4-10-14-14-28-14s-24 4-28 14Z" fill="#2a1a2e" />
            <path d="M176 110q5 5 10 0" stroke="#6a3550" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M199 108q4 4 8 0" stroke="#6a3550" strokeWidth="2" fill="none" strokeLinecap="round" />
            <ellipse cx="179" cy="120" rx="5" ry="3.2" fill="#ff8fab" opacity="0.55" />
            <ellipse cx="205" cy="121" rx="5.5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          </motion.g>
        </motion.g>

        {/* arms wrap around each other once they meet */}
        <motion.path
          d="M132 176C168 204 212 204 224 170"
          stroke={`url(#a-${uid})`}
          strokeWidth="17"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ delay: reduce ? 0 : 1.6, duration: reduce ? 0.2 : 0.9, ease }}
        />
        <motion.path
          d="M188 188C152 214 108 212 98 176"
          stroke={`url(#b-${uid})`}
          strokeWidth="17"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ delay: reduce ? 0 : 1.8, duration: reduce ? 0.2 : 0.9, ease }}
        />
      </svg>
    </div>
  );
}

interface Props {
  onClose: () => void;
  onAgain: () => void;
  /** changes every time the hug restarts so animations replay */
  playKey: number;
}

/** The "one more hug" moment: hearts flood the screen + a virtual hug. */
export function HugOverlay({ onClose, onAgain, playKey }: Props) {
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="A virtual hug"
      className="fixed inset-0 z-20 overflow-y-auto overflow-x-hidden"
      style={{ background: "radial-gradient(ellipse at 50% 45%, rgb(110,14,46) 0%, rgb(34,5,19) 78%)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >
      <HeartParticles key={playKey} preset="hug" />

      <div className="grid min-h-full place-items-center px-5 pb-28 pt-24">
        <div key={playKey} className="relative z-10 flex flex-col items-center text-center">
          <HugFigures />

          <motion.h2
            initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ delay: 2.3, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-xl font-display text-[clamp(1.4rem,5.8vw,2.4rem)] font-semibold leading-snug text-white text-glow-soft"
          >
            Sending you the biggest virtual hug, Motu! ❤️
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 3.2, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2 font-script text-[clamp(2.4rem,10vw,4.2rem)] leading-tight text-[#ffb3c7]"
          >
            Love you endlessly, Nikita!
          </motion.p>

          <motion.div
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 4, duration: 0.9 }}
          >
            <PillButton variant="rose" onClick={onAgain}>
              <RotateCcw className="h-4 w-4" />
              Hug again
            </PillButton>
            <PillButton variant="glass-dark" onClick={onClose}>
              <X className="h-4 w-4" />
              Close
            </PillButton>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

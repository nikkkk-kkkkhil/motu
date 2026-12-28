import { motion, useReducedMotion } from "framer-motion";
import { FloatingHearts } from "@/components/FloatingHearts";
import { GlowParticles } from "@/components/GlowParticles";
import { HEART_PATH } from "@/components/HeartIcon";
import { LoveQuestion } from "@/components/LoveQuestion";

/** A huge, softly glowing heart that breathes behind everything. */
function BackdropHeart() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
      <motion.div
        className="relative w-[min(120vw,820px)] aspect-square"
        animate={reduce ? undefined : { scale: [1, 1.06, 1], opacity: [0.75, 1, 0.75] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <div
          className="absolute inset-[8%] rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(255,120,160,0.55), rgba(255,160,200,0.15) 55%, transparent 72%)" }}
        />
        <svg viewBox="0 0 24 24" className="relative h-full w-full blur-[3px]" style={{ filter: "blur(3px) drop-shadow(0 0 40px rgba(255,100,150,0.6))" }}>
          <defs>
            <linearGradient id="bk-heart" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffd0e0" stopOpacity="0.75" />
              <stop offset="0.6" stopColor="#ff8fb0" stopOpacity="0.5" />
              <stop offset="1" stopColor="#c9a8f5" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <path d={HEART_PATH} fill="url(#bk-heart)" />
        </svg>
      </motion.div>
    </div>
  );
}

export function OpeningScene({ onYes }: { onYes: () => void }) {
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse at 20% 10%, #ffe9f1 0%, transparent 55%), radial-gradient(ellipse at 85% 90%, #cdbdf3 0%, transparent 55%), linear-gradient(160deg, #ffdbe7 0%, #f6cfe6 45%, #d9ccf7 100%)",
      }}
    >
      <BackdropHeart />
      <GlowParticles count={28} tone="pink" />
      <FloatingHearts count={16} />

      <div className="scene-scroll">
        <div className="grid min-h-full place-items-center px-5 pb-24 pt-20">
          <LoveQuestion onYes={onYes} />
        </div>
      </div>
    </div>
  );
}

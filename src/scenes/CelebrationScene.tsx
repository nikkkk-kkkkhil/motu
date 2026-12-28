import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Mail } from "lucide-react";
import { Balloons } from "@/components/Balloons";
import { BeatingHeart } from "@/components/BeatingHeart";
import { GlowParticles } from "@/components/GlowParticles";
import { HeartParticles } from "@/components/HeartParticles";
import { RevealText } from "@/components/RevealText";
import { PillButton } from "@/components/Buttons";

/** Scene Three — the YES celebration. */
export function CelebrationScene({ onContinue }: { onContinue: () => void }) {
  const reduce = useReducedMotion();
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setShowButton(true), 5600);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 50% 42%, #fff4f8 0%, #ffd3e2 28%, #f3a9c9 58%, #b79be8 100%)",
      }}
    >
      {/* slowly turning cinematic light rays */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
        <div
          className="fx-anim aspect-square w-[190vmax] opacity-60 will-change-transform"
          style={{
            background:
              "repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,0.0) 0deg 12deg, rgba(255,255,255,0.28) 15deg, rgba(255,255,255,0.0) 18deg 30deg)",
            WebkitMaskImage: "radial-gradient(circle at center, #000 0%, transparent 38%)",
            maskImage: "radial-gradient(circle at center, #000 0%, transparent 38%)",
            animation: reduce ? undefined : "spin-slow 90s linear infinite",
          }}
        />
      </div>

      <GlowParticles count={40} tone="white" minSize={2} maxSize={7} />
      <Balloons count={7} />
      <HeartParticles preset="celebration" />

      <div className="scene-scroll">
        <div className="grid min-h-full place-items-center px-5 pb-28 pt-20">
          <div className="relative z-10 flex flex-col items-center text-center">
            <motion.div
              initial={{ scale: 0, opacity: 0, rotate: -12 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 110, damping: 11, delay: 0.15 }}
            >
              <BeatingHeart size="clamp(7.5rem, 30vw, 12.5rem)" />
            </motion.div>

            <RevealText
              as="h1"
              text="YAYYYYYYYYY! ❤️"
              delay={0.8}
              stagger={0.05}
              y={40}
              className="mt-5 font-display text-[clamp(1.9rem,9vw,5.6rem)] font-black italic leading-none tracking-tight text-rose-deep text-glow-rose"
            />
            <RevealText
              as="h2"
              text="I KNEW IT, MOTU!"
              delay={2}
              stagger={0.05}
              className="mt-4 font-display text-[clamp(1.2rem,5.6vw,2.4rem)] font-semibold tracking-[0.14em] text-wine"
            />
            <motion.p
              initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 3.2, duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-xl font-serif text-[clamp(1.2rem,4.6vw,1.75rem)] font-medium italic leading-snug text-wine/85"
            >
              You're my favourite person, my favourite notification, and my favourite part of every day.
            </motion.p>

            <div className="mt-9 min-h-14">
              <AnimatePresence>
                {showButton && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
                    <PillButton size="lg" onClick={onContinue}>
                      <Mail className="h-5 w-5" strokeWidth={2} />
                      Open my letter for you
                    </PillButton>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

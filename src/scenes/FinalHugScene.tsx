import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { BeatingHeart } from "@/components/BeatingHeart";
import { PillButton } from "@/components/Buttons";
import { GlowParticles } from "@/components/GlowParticles";
import { HeartParticles } from "@/components/HeartParticles";
import { HugOverlay } from "@/components/HugOverlay";
import { RevealText } from "@/components/RevealText";
import { useFx } from "@/fx/FxProvider";

/** Scene Eight — the final message and the virtual hug. */
export function FinalHugScene({ onReplay }: { onReplay: () => void }) {
  const [hugging, setHugging] = useState(false);
  const [hugKey, setHugKey] = useState(0);
  const fx = useFx();
  const scrollerRef = useRef<HTMLDivElement>(null);

  // on short screens, gently bring the hug button into view once it appears
  useEffect(() => {
    const t = window.setTimeout(() => {
      const el = scrollerRef.current;
      if (el && el.scrollHeight > el.clientHeight + 8) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }, 9200);
    return () => window.clearTimeout(t);
  }, []);

  const startHug = () => {
    setHugKey((k) => k + 1);
    setHugging(true);
  };
  const hugAgain = () => {
    setHugKey((k) => k + 1);
    fx.burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.55, count: 60, kinds: ["heart"], spread: Math.PI * 2, speed: 560, size: [16, 40], gravity: 60 });
  };

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "radial-gradient(ellipse at 50% 30%, #861238 0%, #4a0c26 42%, #170410 100%)" }}
    >
      {/* soft cinematic lights */}
      <GlowParticles count={22} tone="pink" minSize={6} maxSize={18} className="opacity-70 blur-[1px]" />
      <GlowParticles count={26} tone="gold" minSize={1.5} maxSize={4} />
      <HeartParticles preset="petals" />

      <div ref={scrollerRef} className="scene-scroll">
        <div className="grid min-h-full place-items-center px-5 pb-28 pt-20">
          <div className="relative z-10 flex max-w-3xl flex-col items-center text-center">
            <motion.div
              initial={{ scale: 0.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 70, damping: 12, delay: 0.2 }}
            >
              <BeatingHeart size="clamp(7rem, min(32vw, 22vh), 14rem)" tone="ruby" />
            </motion.div>

            <RevealText
              as="h1"
              text="Distance is just a number when two hearts genuinely choose each other."
              delay={1.1}
              stagger={0.026}
              y={16}
              className="mt-6 font-display text-[clamp(1.45rem,5.8vw,2.6rem)] font-medium italic leading-[1.25] text-white text-glow-soft"
            />

            <motion.p
              initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 5, duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-xl font-serif text-[clamp(1.15rem,4.4vw,1.65rem)] font-medium leading-snug text-[#ffd3df]"
            >
              Until the day I finally get to hold your hand, I'll keep choosing you every single day.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 6.6, duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5"
            >
              <p className="font-serif text-lg italic text-white/75 sm:text-xl">With all my love,</p>
              <p className="font-script text-[clamp(2.8rem,12vw,4.3rem)] leading-none text-[#ff9db7] text-glow-soft">Nikhil ❤️</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 8, duration: 1 }}
              className="mt-7 flex flex-col items-center gap-2"
            >
              <PillButton size="lg" onClick={startHug} aria-haspopup="dialog">
                ONE MORE HUG? 🫂
              </PillButton>
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium tracking-wide text-white/65 transition-colors hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
                Relive our story from the start
              </button>
            </motion.div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {hugging && <HugOverlay key="hug" playKey={hugKey} onClose={() => setHugging(false)} onAgain={hugAgain} />}
      </AnimatePresence>
    </div>
  );
}

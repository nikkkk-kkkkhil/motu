import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { RevealText } from "./RevealText";
import { YesNoInteraction } from "./YesNoInteraction";

/** Scene One text: the greeting, the question, and the YES/NO game. */
export function LoveQuestion({ onYes }: { onYes: () => void }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 4200);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
      <RevealText
        as="h1"
        text="Hey Nikita! ❤️"
        delay={0.5}
        stagger={0.06}
        className="font-script text-[clamp(3.4rem,15vw,7rem)] leading-[1.05] text-rose-deep text-glow-rose"
      />
      <RevealText
        as="p"
        text="Ek baat puchu, Motu?"
        delay={1.7}
        className="mt-2 font-serif text-[clamp(1.55rem,6vw,2.5rem)] font-medium italic text-wine/80"
      />
      <RevealText
        as="h2"
        text="Do you love me? 🥺"
        delay={3}
        stagger={0.05}
        className="mt-4 font-display text-[clamp(2rem,8.5vw,4.2rem)] font-semibold leading-tight text-wine"
      />

      <motion.div
        className="mt-8 w-full sm:mt-10"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 4.1, duration: 1, ease: [0.22, 1, 0.36, 1] }}
        style={{ pointerEvents: ready ? "auto" : "none" }}
      >
        <YesNoInteraction onYes={onYes} />
      </motion.div>
    </div>
  );
}

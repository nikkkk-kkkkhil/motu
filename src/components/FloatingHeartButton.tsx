import { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useFx } from "@/fx/FxProvider";

/** A little floating heart that sprinkles tiny hearts when tapped. */
export function FloatingHeartButton({ visible }: { visible: boolean }) {
  const fx = useFx();
  const ref = useRef<HTMLButtonElement>(null);

  const pop = () => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    fx.burst({
      x: r.left + r.width / 2,
      y: r.top + r.height / 2,
      count: 16,
      kinds: ["heart"],
      angle: -Math.PI / 2,
      spread: Math.PI * 1.1,
      speed: 420,
      size: [10, 24],
      gravity: -20,
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          ref={ref}
          type="button"
          onClick={pop}
          aria-label="Send little hearts"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.85 }}
          transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.8 }}
          className="fixed z-40 grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-[#ff6b8b] to-[#d2113a] text-white shadow-[0_10px_26px_-6px_rgba(225,29,72,0.75),inset_0_1px_0_rgba(255,255,255,0.45)]"
          style={{ right: "max(0.75rem, env(safe-area-inset-right))", bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} className="grid place-items-center">
            <Heart className="h-5 w-5" fill="currentColor" strokeWidth={0} />
          </motion.span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

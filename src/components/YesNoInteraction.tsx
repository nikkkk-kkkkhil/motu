import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { NO_GONE_MESSAGE, NO_MESSAGES } from "@/data/content";
import { useViewport } from "@/hooks/hooks";
import { useFx } from "@/fx/FxProvider";

const MAX_NO = NO_MESSAGES.length;
const GAP = 16;

/**
 * Scene Two — the playful YES / NO game.
 *
 * Every NO click: NO shrinks + fades, YES grows. After the last funny message
 * the NO button disappears completely and only YES remains.
 *
 * Layout safety: each button sits inside a wrapper whose real width/height
 * animates with the button's scale, so buttons can never overlap, and the YES
 * scale is clamped so it always stays inside the viewport.
 */
export function YesNoInteraction({ onYes }: { onYes: () => void }) {
  const [noCount, setNoCount] = useState(0);
  const [showFinalLine, setShowFinalLine] = useState(false);
  const { w: vw, h: vh } = useViewport();
  const fx = useFx();
  const yesWiggle = useAnimationControls();
  const noShake = useAnimationControls();

  const yesRef = useRef<HTMLDivElement>(null);
  const noRef = useRef<HTMLDivElement>(null);
  const [base, setBase] = useState({ yes: { w: 150, h: 60 }, no: { w: 130, h: 58 } });

  // measure natural (un-scaled) sizes — offsetWidth ignores CSS transforms
  useLayoutEffect(() => {
    setBase((prev) => ({
      yes: yesRef.current ? { w: yesRef.current.offsetWidth, h: yesRef.current.offsetHeight } : prev.yes,
      no: noRef.current ? { w: noRef.current.offsetWidth, h: noRef.current.offsetHeight } : prev.no,
    }));
  }, [vw]);

  const noGone = noCount >= MAX_NO;

  useEffect(() => {
    if (!noGone) return;
    const t = window.setTimeout(() => setShowFinalLine(true), 2400);
    return () => window.clearTimeout(t);
  }, [noGone]);

  // ---- sizing ----
  const availW = Math.min(vw - 64, 640);
  const maxScale = Math.max(1.3, Math.min(availW / base.yes.w, (vh * 0.3) / base.yes.h, 4.6));
  const progress = Math.min(noCount / MAX_NO, 1);
  const yesScale = 1 + (maxScale - 1) * Math.pow(progress, 0.85);
  const noScale = noGone ? 0 : Math.max(0.4, 1 - noCount * 0.085);
  const noOpacity = noGone ? 0 : Math.max(0.3, 1 - noCount * 0.1);

  const message =
    noCount === 0 ? "" : noGone && showFinalLine ? NO_GONE_MESSAGE : NO_MESSAGES[Math.min(noCount, MAX_NO) - 1];

  const handleNo = () => {
    if (noGone) return;
    setNoCount((c) => c + 1);
    void yesWiggle.start({ rotate: [0, -4, 4, -2.5, 0], transition: { duration: 0.55 } });
    void noShake.start({ x: [0, -9, 9, -6, 6, 0], transition: { duration: 0.45 } });
    const r = yesRef.current?.getBoundingClientRect();
    if (r) {
      fx.burst({ x: r.left + r.width / 2, y: r.top + r.height * 0.2, count: 7, kinds: ["heart"], spread: Math.PI * 0.9, speed: 240, size: [12, 22] });
    }
  };

  return (
    <div className="flex w-full flex-col items-center">
      {/* funny message */}
      <div className="mb-5 flex min-h-[3.4rem] w-full items-center justify-center" aria-live="polite">
        <AnimatePresence mode="wait">
          {message && (
            <motion.p
              key={message}
              initial={{ opacity: 0, y: 12, scale: 0.9, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, scale: 0.95, filter: "blur(4px)" }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="glass rounded-full px-5 py-2.5 font-serif text-[1.15rem] font-semibold italic text-rose-deep sm:text-xl"
            >
              {message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* buttons */}
      <div className="flex w-full flex-wrap items-center justify-center" style={{ gap: GAP }}>
        {/* YES */}
        <motion.div
          className="relative shrink-0"
          initial={false}
          animate={{ width: base.yes.w * yesScale, height: base.yes.h * yesScale }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            ref={yesRef}
            className="absolute left-1/2 top-1/2 z-20"
            style={{ x: "-50%", y: "-50%" }}
            initial={false}
            animate={{ scale: yesScale }}
            transition={{ type: "spring", stiffness: 210, damping: 18, mass: 0.8 }}
          >
            <motion.div animate={yesWiggle} className="relative">
              <span
                aria-hidden="true"
                className="fx-anim pointer-events-none absolute inset-0 rounded-full border-2 border-rose/45"
                style={{ animation: "ring-soft 2.4s ease-out infinite" }}
              />
              <button
                type="button"
                onClick={onYes}
                className="relative whitespace-nowrap rounded-full bg-gradient-to-br from-[#ff6b8b] via-[#f0486e] to-[#d2113a] px-9 py-4 text-lg font-semibold tracking-wider text-white shadow-[0_14px_36px_-8px_rgba(225,29,72,0.7),inset_0_1px_0_rgba(255,255,255,0.45)] transition-[filter] duration-300 hover:brightness-110 active:brightness-95"
              >
                ❤️ YES
              </button>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* NO */}
        <AnimatePresence>
          {!noGone && (
            <motion.div
              key="no-wrapper"
              layout="position"
              className="relative shrink-0"
              initial={false}
              animate={{ width: base.no.w * noScale, height: base.no.h * noScale, opacity: noOpacity }}
              exit={{ width: 0, height: 0, opacity: 0, marginLeft: -GAP, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                ref={noRef}
                className="absolute left-1/2 top-1/2"
                style={{ x: "-50%", y: "-50%" }}
                initial={false}
                animate={{ scale: noScale }}
                exit={{ scale: 0, rotate: -25, transition: { duration: 0.5 } }}
                transition={{ type: "spring", stiffness: 220, damping: 20 }}
              >
                <motion.div animate={noShake}>
                  <button
                    type="button"
                    onClick={handleNo}
                    className="glass whitespace-nowrap rounded-full px-8 py-3.5 text-base font-semibold tracking-wider text-wine/80 transition-colors duration-300 hover:bg-white/70"
                  >
                    💔 NO
                  </button>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

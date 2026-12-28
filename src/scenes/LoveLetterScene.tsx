import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronRight, FastForward } from "lucide-react";
import { AnimatedPen } from "@/components/AnimatedPen";
import { PillButton } from "@/components/Buttons";
import { GlowParticles } from "@/components/GlowParticles";
import { RosePetal } from "@/components/HeartIcon";
import { LetterBody } from "@/components/LetterBody";
import { buildTimeline } from "@/lib/letterTimeline";

type Phase = "intro" | "writing" | "done";
type MaskStyle = CSSStyleDeclaration & { webkitMaskImage: string };

const INTRO_MS = 3600;

/** Petals resting around (and on) the paper. */
const PETALS: { l?: string; r?: string; top: string; s: number; rot: number; c: [string, string] }[] = [
  { l: "-2%", top: "70px", s: 46, rot: -28, c: ["#ff7a9c", "#9f1239"] },
  { r: "1%", top: "128px", s: 36, rot: 38, c: ["#ffa3bb", "#c01c4a"] },
  { r: "-3%", top: "10%", s: 44, rot: -50, c: ["#ff8fab", "#a3123f"] },
  { l: "-3%", top: "21%", s: 38, rot: 62, c: ["#ff6b8b", "#8a0f33"] },
  { r: "0%", top: "36%", s: 34, rot: 12, c: ["#ffb3c7", "#d94a76"] },
  { l: "-2%", top: "49%", s: 46, rot: -70, c: ["#ff7a9c", "#9f1239"] },
  { r: "-3%", top: "63%", s: 40, rot: 28, c: ["#ff8fab", "#b3123f"] },
  { l: "-1%", top: "77%", s: 34, rot: 48, c: ["#ffa3bb", "#c01c4a"] },
  { r: "-2%", top: "90%", s: 46, rot: -34, c: ["#ff6b8b", "#8a0f33"] },
  { l: "3%", top: "98.5%", s: 38, rot: 20, c: ["#ff7a9c", "#9f1239"] },
];

/** Warm, golden-hour writing desk. */
function Desk() {
  return (
    <motion.div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden"
      initial={{ scale: 1.45 }}
      animate={{ scale: 1 }}
      transition={{ duration: 3.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="absolute inset-0" style={{ background: "linear-gradient(135deg,#f6e7cd 0%,#e8d0a6 42%,#d2b186 100%)" }} />
      {/* wood grain */}
      <div
        className="absolute inset-0 opacity-50"
        style={{
          background:
            "repeating-linear-gradient(92deg, rgba(110,70,30,.09) 0 1px, transparent 1px 7px, rgba(110,70,30,.05) 7px 8px, transparent 8px 21px)",
        }}
      />
      {/* golden window light */}
      <div
        className="fx-anim absolute -left-1/4 -top-1/3 h-[110%] w-[95%] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(255,226,150,0.85) 0%, rgba(255,214,130,0.3) 40%, transparent 68%)",
          animation: "light-flicker 7s ease-in-out infinite",
        }}
      />
      <div
        className="fx-anim absolute -top-10 left-[14%] h-[130%] w-20 bg-gradient-to-b from-[#fff3c8]/80 via-[#ffe6a6]/30 to-transparent blur-xl"
        style={{ animation: "beam-sway 9s ease-in-out infinite", transform: "skewX(-18deg)" }}
      />
      <div
        className="fx-anim absolute -top-10 left-[34%] h-[130%] w-32 bg-gradient-to-b from-[#fff3c8]/60 via-[#ffe6a6]/20 to-transparent blur-2xl"
        style={{ animation: "beam-sway 12s ease-in-out -4s infinite", transform: "skewX(-18deg)" }}
      />
      <GlowParticles tone="gold" count={24} minSize={2} maxSize={5} />
      {/* vignette */}
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 42%, transparent 48%, rgba(70,35,10,0.5) 100%)" }} />
    </motion.div>
  );
}

/**
 * Scenes Five & Six — Nikhil writes the letter by hand.
 *
 * How the handwriting works
 *  - the whole letter is laid out up front, every word invisible;
 *  - a rAF "engine" walks a pre-computed schedule (see lib/letterTimeline):
 *    the current word is revealed left→right with a soft-edged mask, so ink
 *    appears exactly where the nib is;
 *  - the pen tip is placed on that mask edge each frame, with easing, a little
 *    hand wobble, tilt, a lifted pose (+ longer shadow) during pauses, and
 *    a smooth-follow auto-scroll so the pen always stays in view.
 */
export function LoveLetterScene({ onContinue }: { onContinue: () => void }) {
  const reduce = useReducedMotion() ?? false;
  const [phase, setPhase] = useState<Phase>(reduce ? "done" : "intro");

  const scrollerRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const penOuter = useRef<HTMLDivElement>(null);
  const penInner = useRef<HTMLDivElement>(null);
  const timeline = useMemo(() => buildTimeline(), []);

  const revealAll = useCallback(() => {
    wordRefs.current.forEach((el) => {
      if (!el) return;
      el.dataset.s = "done";
      el.style.maskImage = "";
      (el.style as MaskStyle).webkitMaskImage = "";
    });
    if (penOuter.current) penOuter.current.style.opacity = "0";
  }, []);

  // reduced motion → no pen show, just the finished letter
  useLayoutEffect(() => {
    if (reduce) revealAll();
  }, [reduce, revealAll]);

  // intro (camera push-in) → writing
  useEffect(() => {
    if (phase !== "intro") return;
    const t = window.setTimeout(() => setPhase("writing"), INTRO_MS);
    return () => window.clearTimeout(t);
  }, [phase]);

  // ---- the handwriting engine ----
  useEffect(() => {
    if (phase !== "writing") return;
    const scroller = scrollerRef.current!;
    const root = rootRef.current!;
    const pen = penOuter.current!;
    const penIn = penInner.current!;
    const els = wordRefs.current;
    const words = timeline.words;
    const penW = pen.offsetWidth;
    const penH = pen.offsetHeight;

    interface M { l: number; t: number; w: number; h: number; pad: number }
    const measure = (i: number): M => {
      const el = els[i]!;
      const fs = parseFloat(getComputedStyle(el).fontSize) || 24;
      return { l: el.offsetLeft, t: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, pad: fs * 0.14 };
    };
    const tipAt = (m: M, p: number) => ({
      x: m.l + m.pad + p * Math.max(0, m.w - m.pad * 2),
      y: m.t + m.h * 0.67,
    });
    const setMask = (el: HTMLElement, p: number) => {
      const q = p * 114;
      const g = `linear-gradient(90deg,#000 ${(q - 14).toFixed(1)}%,transparent ${q.toFixed(1)}%)`;
      el.style.maskImage = g;
      (el.style as MaskStyle).webkitMaskImage = g;
    };
    const clearMask = (el: HTMLElement) => {
      el.style.maskImage = "";
      (el.style as MaskStyle).webkitMaskImage = "";
    };

    let t = 0;
    let idx = 0;
    let last = performance.now();
    let raf = 0;
    let cur: M | null = null;
    let curIdx = -1;
    let prevM: M | null = null;
    let firstM: M | null = null;
    let px = 0;
    let py = 0;
    let lift = 0;
    let placed = false;
    let arrive = 0;
    let leaving = false;
    let leaveT = 0;
    let doneCalled = false;
    let userUntil = 0;
    let following = false;

    const markUser = () => {
      userUntil = performance.now() + 3200;
      following = false;
    };
    scroller.addEventListener("wheel", markUser, { passive: true });
    scroller.addEventListener("touchmove", markUser, { passive: true });
    scroller.addEventListener("keydown", markUser);

    scroller.scrollTop = 0;

    const finishWord = (i: number) => {
      const el = els[i];
      if (!el) return;
      prevM = curIdx === i && cur ? cur : measure(i);
      el.dataset.s = "done";
      clearMask(el);
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(now - last, 80);
      last = now;
      if (!leaving) t += dt;

      while (idx < words.length && t >= words[idx].end) {
        finishWord(idx);
        idx++;
      }

      let tx = px;
      let ty = py;
      let writing = false;
      let pause = 0;

      if (idx < words.length) {
        const w = words[idx];
        if (t >= w.start) {
          if (curIdx !== idx) {
            cur = measure(idx);
            curIdx = idx;
            els[idx]!.dataset.s = "writing";
          }
          const p = Math.min(1, (t - w.start) / w.dur);
          setMask(els[idx]!, p);
          const tip = tipAt(cur!, p);
          tx = tip.x;
          ty = tip.y;
          writing = true;
        } else {
          // resting on the paper between words / sentences
          let tip;
          if (prevM) tip = tipAt(prevM, 1);
          else tip = tipAt((firstM ??= measure(0)), 0);
          tx = tip.x;
          ty = tip.y;
          pause = w.start - (idx > 0 ? words[idx - 1].end : 0);
        }
      } else {
        // letter finished — the pen drifts away
        if (!leaving) {
          leaving = true;
          pen.style.opacity = "0";
        }
        tx = px + 280;
        ty = py - 220;
        leaveT += dt;
        if (leaveT > 1500 && !doneCalled) {
          doneCalled = true;
          setPhase("done");
        }
      }

      // first appearance: the pen glides in from the upper right
      if (!placed) {
        placed = true;
        px = tx + 190;
        py = ty - 150;
        arrive = 1300;
        pen.style.opacity = "1";
      }

      const dist = Math.hypot(tx - px, ty - py);
      let tau = writing ? (dist > 90 ? 120 : 36) : 130;
      if (arrive > 0) {
        tau = 260;
        arrive -= dt;
      }
      if (leaving) tau = 420;
      const k = 1 - Math.exp(-dt / tau);
      px += (tx - px) * k;
      py += (ty - py) * k;

      // lift the nib off the paper during long pauses / travel
      const liftTarget = leaving ? 18 : writing ? (dist > 70 ? 9 : 0) : pause > 300 ? 10 : 3;
      lift += (liftTarget - lift) * (1 - Math.exp(-dt / 150));

      // tiny hand movement
      const wob = writing ? Math.sin(now / 55) * 1.0 + Math.sin(now / 37) * 0.6 : Math.sin(now / 650) * 0.7;
      const tilt = 33 + (writing ? Math.sin(now / 230) * 1.9 + (px - tx) * 0.03 : Math.sin(now / 800) * 1.3) - lift * 0.18;

      pen.style.transform = `translate3d(${(px - penW / 2).toFixed(1)}px,${(py - penH - lift + wob).toFixed(1)}px,0)`;
      pen.style.filter = `drop-shadow(${(5 + lift * 0.6).toFixed(1)}px ${(7 + lift * 1.1).toFixed(1)}px ${(2.5 + lift * 0.7).toFixed(1)}px rgba(60,34,18,${Math.max(0.16, 0.4 - lift * 0.016).toFixed(2)}))`;
      penIn.style.transform = `rotate(${tilt.toFixed(2)}deg)`;

      // gentle "camera" follow — keeps the pen comfortably in view
      if (now > userUntil) {
        const H = scroller.clientHeight;
        const screenY = root.getBoundingClientRect().top - scroller.getBoundingClientRect().top + py;
        if (!following && screenY > H * 0.7) following = true;
        if (following) {
          const delta = screenY - H * 0.4;
          scroller.scrollTop += delta * (1 - Math.exp(-dt / 520));
          if (Math.abs(delta) < 8) following = false;
        }
      }
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      scroller.removeEventListener("wheel", markUser);
      scroller.removeEventListener("touchmove", markUser);
      scroller.removeEventListener("keydown", markUser);
    };
  }, [phase, timeline]);

  const skip = () => {
    revealAll();
    setPhase("done");
    scrollerRef.current?.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#e8d3b0]">
      <Desk />

      <div ref={scrollerRef} className="scene-scroll" tabIndex={-1}>
        <motion.div
          className="relative mx-auto w-full max-w-[46rem] px-2.5 pb-52 pt-20 sm:px-6 sm:pt-24"
          initial={reduce ? false : { scale: 0.8, y: 50, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ duration: 3, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: "50% 12%" }}
        >
          {/* rose petals around the paper */}
          {PETALS.map((p, i) => (
            <div
              key={i}
              aria-hidden="true"
              className="fx-anim pointer-events-none absolute z-10"
              style={
                {
                  left: p.l,
                  right: p.r,
                  top: p.top,
                  width: p.s,
                  height: p.s * 1.15,
                  "--pr": `${p.rot}deg`,
                  transform: `rotate(${p.rot}deg)`,
                  animation: reduce ? undefined : `petal-sway ${5 + (i % 4)}s ease-in-out ${-i}s infinite`,
                  filter: "drop-shadow(2px 5px 4px rgba(70,30,20,0.35))",
                } as React.CSSProperties
              }
            >
              <RosePetal from={p.c[0]} to={p.c[1]} className="h-full w-full" />
            </div>
          ))}

          <article className="paper px-6 py-10 sm:px-16 sm:py-16" aria-label="A letter from Nikhil to Nikita">
            <div ref={rootRef} className="relative">
              <LetterBody wordRefs={wordRefs} />
              <AnimatedPen outerRef={penOuter} innerRef={penInner} />
            </div>
          </article>
        </motion.div>
      </div>

      {/* camera-intro caption */}
      <AnimatePresence>
        {phase === "intro" && (
          <motion.p
            className="pointer-events-none absolute inset-x-0 bottom-32 px-6 text-center font-serif text-xl font-medium italic text-[#5a3410]/85 sm:text-2xl"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 1.1, delay: 0.7 }}
          >
            Nikhil picks up his favourite pen…
          </motion.p>
        )}
      </AnimatePresence>

      {/* skip / continue */}
      <div
        className="pointer-events-none fixed inset-x-0 z-40 flex justify-center px-4"
        style={{ bottom: "max(3.1rem, calc(env(safe-area-inset-bottom) + 2.7rem))" }}
      >
        <AnimatePresence mode="wait">
          {phase !== "done" ? (
            <motion.div key="skip" className="pointer-events-auto" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ delay: 0.6 }}>
              <PillButton variant="glass" onClick={skip}>
                <FastForward className="h-4 w-4" />
                Skip writing
              </PillButton>
            </motion.div>
          ) : (
            <motion.div key="continue" className="pointer-events-auto" initial={{ opacity: 0, y: 16, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
              <PillButton size="lg" onClick={onContinue}>
                Continue
                <ChevronRight className="h-5 w-5" />
              </PillButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

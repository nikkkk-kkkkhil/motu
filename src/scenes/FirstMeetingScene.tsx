import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { PillButton } from "@/components/Buttons";
import { FloatingHearts } from "@/components/FloatingHearts";
import { GlowParticles } from "@/components/GlowParticles";
import { HEART_PATH } from "@/components/HeartIcon";
import { RevealText } from "@/components/RevealText";

// quadratic bezier the little heart travels along (viewBox coordinates)
const P0 = { x: 56, y: 112 };
const P1 = { x: 170, y: -34 };
const P2 = { x: 284, y: 112 };
const bez = (t: number, a: number, b: number, c: number) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
// at "99%" the heart stops just short of the second pin
const MAX_T = 0.9;

function Pin({ x, color, label }: { x: number; color: string; label: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <ellipse cx="0" cy="168" rx="16" ry="4.5" fill="rgba(0,0,0,0.35)" />
      <path d="M0 166C-10 150-19 138-19 122a19 19 0 1 1 38 0c0 16-9 28-19 44Z" fill={color} />
      <circle cx="0" cy="122" r="7" fill="#fff" opacity="0.92" />
      <text x="0" y="187" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,0.75)" style={{ letterSpacing: "0.12em", fontFamily: "var(--font-sans)" }}>
        {label}
      </text>
    </g>
  );
}

/** Soft calendar with no dates at all — just one day marked with a heart. */
function SomedayCalendar() {
  return (
    <motion.g
      initial={{ y: 0 }}
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
    >
      <rect x="138" y="86" width="64" height="66" rx="9" fill="#fff8f1" />
      <path d="M138 95a9 9 0 0 1 9-9h46a9 9 0 0 1 9 9v10H138Z" fill="#e11d48" />
      <rect x="152" y="80" width="4" height="12" rx="2" fill="#7a0f2c" />
      <rect x="184" y="80" width="4" height="12" rx="2" fill="#7a0f2c" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3].map((c) => {
          const isHeart = r === 1 && c === 2;
          const cx = 150 + c * 14;
          const cy = 117 + r * 12;
          if (isHeart) return null;
          return <circle key={`${r}-${c}`} cx={cx} cy={cy} r="2.1" fill="#c9a9b5" />;
        }),
      )}
      <g transform="translate(170.5 121.5) scale(0.62)">
        <motion.path
          d={HEART_PATH}
          fill="#e11d48"
          animate={{ scale: [1, 1.3, 1] }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </g>
      <text x="170" y="164" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.7)" style={{ fontFamily: "var(--font-serif)", fontStyle: "italic", letterSpacing: "0.1em" }}>
        someday
      </text>
    </motion.g>
  );
}

/** Scene Seven — "Our First Meeting is still loading…" (a playful metaphor). */
export function FirstMeetingScene({ onContinue }: { onContinue: () => void }) {
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  const [stage, setStage] = useState<0 | 1 | 2>(0); // 0 loading, 1 stuck at 99, 2 continue

  const label = useTransform(progress, (v) => `${Math.round(v)}%`);
  const width = useTransform(progress, (v) => `${v}%`);
  const hx = useTransform(progress, (v) => bez((v / 99) * MAX_T, P0.x, P1.x, P2.x));
  const hy = useTransform(progress, (v) => bez((v / 99) * MAX_T, P0.y, P1.y, P2.y));

  useEffect(() => {
    if (reduce) {
      progress.set(99);
      setStage(2);
      return;
    }
    const controls = animate(progress, [0, 34, 57, 79, 93, 99], {
      duration: 8.5,
      times: [0, 0.2, 0.42, 0.66, 0.88, 1],
      ease: "easeInOut",
      delay: 1.6,
      onComplete: () => setStage(1),
    });
    return () => controls.stop();
  }, [progress, reduce]);

  useEffect(() => {
    if (stage !== 1) return;
    const t = window.setTimeout(() => setStage(2), 5200);
    return () => window.clearTimeout(t);
  }, [stage]);

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "linear-gradient(180deg,#1b1240 0%,#3a2060 36%,#7d3a80 66%,#d9698a 100%)" }}
    >
      <GlowParticles count={44} tone="white" minSize={1.5} maxSize={4.5} />
      <GlowParticles count={10} tone="lavender" minSize={6} maxSize={14} className="opacity-60" />
      <FloatingHearts count={7} minSize={8} maxSize={18} colors={["#ffb3c7", "#d9ccf5", "#ff8fab"]} />

      <div className="scene-scroll">
        <div className="grid min-h-full place-items-center px-5 pb-28 pt-20">
          <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
            <RevealText
              as="h1"
              text="Our First Meeting ❤️"
              delay={0.3}
              stagger={0.05}
              className="font-display text-[clamp(1.85rem,8vw,3.3rem)] font-semibold leading-tight text-white text-glow-soft"
            />

            <motion.div
              className="glass-dark mt-6 w-full max-w-lg rounded-[1.75rem] p-5 sm:p-6"
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 1, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* illustration */}
              <svg viewBox="0 0 340 196" className="mx-auto w-full max-w-sm overflow-visible" role="img" aria-label="Two hearts, two places, one little heart on its way">
                <path d={`M${P0.x} ${P0.y} Q${P1.x} ${P1.y} ${P2.x} ${P2.y}`} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.6" strokeDasharray="2 7" strokeLinecap="round" />
                <Pin x={56} color="#a78bda" label="NIKHIL" />
                <Pin x={284} color="#f0486e" label="NIKITA" />
                <SomedayCalendar />
                <motion.g style={{ x: hx, y: hy }}>
                  <motion.circle r="17" fill="rgba(255,120,160,0.35)" animate={{ scale: [1, 1.5, 1], opacity: [0.7, 0.2, 0.7] }} transition={{ duration: 1.8, repeat: Infinity }} />
                  <path d={HEART_PATH} transform="translate(-11 -11.5) scale(0.92)" fill="#ff5c85" />
                </motion.g>
              </svg>

              {/* loading bar */}
              <div className="mt-5">
                <div className="mb-2 flex items-baseline justify-between text-xs font-medium uppercase tracking-[0.18em] text-white/70">
                  <span>{stage === 0 ? "Loading…" : "Almost there…"}</span>
                  <motion.span className="font-display text-lg normal-case tracking-normal text-white tabular-nums">{label}</motion.span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Our first meeting is loading"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={stage === 0 ? undefined : 99}
                  className="h-3 w-full overflow-hidden rounded-full bg-white/15 shadow-[inset_0_1px_3px_rgba(0,0,0,0.35)]"
                >
                  <motion.div
                    className="relative h-full rounded-full bg-gradient-to-r from-[#ff8fab] via-[#f0486e] to-[#ff5c85] shadow-[0_0_18px_rgba(255,100,150,0.8)]"
                    style={{ width }}
                  >
                    <span
                      aria-hidden="true"
                      className="fx-anim absolute inset-0 rounded-full"
                      style={{
                        background: "linear-gradient(100deg,transparent 30%,rgba(255,255,255,0.55) 50%,transparent 70%)",
                        backgroundSize: "200% 100%",
                        animation: "shimmer 2.2s linear infinite",
                      }}
                    />
                  </motion.div>
                </div>
              </div>
            </motion.div>

            {/* the emotional payoff */}
            <div className="mt-6 min-h-[10rem]">
              <AnimatePresence>
                {stage >= 1 && (
                  <motion.div
                    initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="font-serif text-[clamp(1.35rem,5.2vw,1.9rem)] font-medium italic text-white">
                      Still waiting for that one beautiful moment...
                    </p>
                    <motion.p
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.6, duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                      className="mx-auto mt-4 max-w-md font-display text-[0.98rem] leading-relaxed text-white/80 sm:text-lg"
                    >
                      Some things are worth waiting for. And meeting you is one of them, Motu. ❤️
                    </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>
              <AnimatePresence>
                {stage >= 2 && (
                  <motion.div className="mt-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }}>
                    <PillButton size="lg" onClick={onContinue}>
                      One last thing
                      <ChevronRight className="h-5 w-5" />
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

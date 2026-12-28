import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Music2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useMusic } from "@/hooks/hooks";
import { music } from "@/lib/musicEngine";

/** Tiny live equaliser driven by the real audio analyser. */
function Visualizer({ playing, className = "" }: { playing: boolean; className?: string }) {
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    const els = bars.current;
    if (!playing) {
      els.forEach((b) => b && (b.style.transform = "scaleY(0.22)"));
      return;
    }
    if (reduce) {
      els.forEach((b, i) => b && (b.style.transform = `scaleY(${0.45 + (i % 3) * 0.15})`));
      return;
    }
    const analyser = music.getAnalyser();
    const data = new Uint8Array(analyser ? analyser.frequencyBinCount : 32);
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < 40) return;
      last = t;
      if (analyser) analyser.getByteFrequencyData(data);
      els.forEach((b, i) => {
        if (!b) return;
        const v = analyser ? (data[i * 2] + data[i * 2 + 1]) / 510 : 0.4;
        b.style.transform = `scaleY(${Math.min(1, 0.2 + Math.pow(v, 0.9) * 1.25).toFixed(3)})`;
      });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, reduce]);

  return (
    <span aria-hidden="true" className={`flex h-5 items-end gap-[3px] ${className}`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          ref={(el) => {
            bars.current[i] = el;
          }}
          className="block h-full w-[3px] origin-bottom rounded-full bg-gradient-to-t from-rose to-[#ff9db7] transition-transform duration-100 ease-out"
          style={{ transform: "scaleY(0.22)" }}
        />
      ))}
    </span>
  );
}

/** Floating music player — stays on screen through every scene. */
export function MusicPlayer({ tone = "light" }: { tone?: "light" | "dark" }) {
  const m = useMusic();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // close the mobile panel when tapping elsewhere
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const shownVolume = m.muted ? 0 : m.volume;
  const silent = m.muted || m.volume === 0;
  const surface = tone === "dark" ? "glass-dark text-white" : "glass text-rose-deep";

  return (
    <AnimatePresence>
      {m.started && (
        <motion.div
          ref={wrapRef}
          role="group"
          aria-label="Music player"
          initial={{ opacity: 0, y: 24, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.85 }}
          transition={{ type: "spring", stiffness: 200, damping: 18, delay: 0.6 }}
          className="fixed z-40 flex flex-col items-start"
          style={{ left: "max(0.75rem, env(safe-area-inset-left))", bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          {/* controls — popover on phones, always-visible pill from sm up */}
          <div
            className={`${surface} mb-2 items-center gap-1 rounded-full p-1.5 pr-3 ${
              open ? "flex" : "hidden"
            } sm:mb-0 sm:flex`}
          >
            <button
              type="button"
              onClick={m.engine.toggle}
              aria-label={m.playing ? "Pause music" : "Play music"}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#ff6b8b] to-[#d2113a] text-white shadow-[0_6px_16px_-4px_rgba(225,29,72,0.7)] transition-transform active:scale-90"
            >
              {m.playing ? <Pause className="h-5 w-5" fill="currentColor" /> : <Play className="ml-0.5 h-5 w-5" fill="currentColor" />}
            </button>

            <Visualizer playing={m.playing && !silent} className="mx-1.5 hidden sm:flex" />

            <button
              type="button"
              onClick={m.engine.toggleMute}
              aria-label={silent ? "Unmute music" : "Mute music"}
              aria-pressed={silent}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors hover:bg-white/30 active:scale-90"
            >
              {silent ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>

            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(shownVolume * 100)}
              onChange={(e) => m.engine.setVolume(Number(e.target.value) / 100)}
              aria-label="Music volume"
              className="rose-range w-24 sm:w-28"
              style={{ ["--fill" as string]: `${shownVolume * 100}%` }}
            />
          </div>

          {/* phone toggle */}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? "Hide music controls" : "Show music controls"}
            className={`${surface} relative grid h-12 w-12 place-items-center rounded-full sm:hidden`}
          >
            {open ? (
              <ChevronDown className="h-5 w-5" />
            ) : m.playing && !silent ? (
              <Visualizer playing />
            ) : (
              <Music2 className="h-5 w-5" />
            )}
            {m.playing && !silent && !open && (
              <span aria-hidden="true" className="fx-anim pointer-events-none absolute inset-0 rounded-full border border-rose/50" style={{ animation: "ring-ping 2.6s ease-out infinite" }} />
            )}
          </button>

          {m.error && (
            <p role="status" className={`${surface} mt-2 max-w-[16rem] rounded-2xl px-3 py-2 text-xs`}>
              {m.error}
            </p>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

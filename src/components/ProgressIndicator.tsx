import { motion } from "framer-motion";
import { CHAPTERS, type SceneId } from "@/data/content";

/** Small chapter tracker at the top of the screen. */
export function ProgressIndicator({ scene, tone = "light" }: { scene: SceneId; tone?: "light" | "dark" }) {
  const index = CHAPTERS.findIndex((c) => c.id === scene);
  const surface = tone === "dark" ? "glass-dark text-white/85" : "glass text-rose-deep";

  return (
    <nav
      aria-label="Story progress"
      className={`${surface} fixed left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full px-4 py-2 transition-colors duration-700`}
      style={{ top: "max(0.75rem, env(safe-area-inset-top))" }}
    >
      <ol className="flex items-center gap-1.5">
        {CHAPTERS.map((c, i) => (
          <li key={c.id} aria-current={i === index ? "step" : undefined}>
            <motion.span
              className="block h-1.5 rounded-full"
              initial={false}
              animate={{
                width: i === index ? 22 : 6,
                backgroundColor: i <= index ? "#e11d48" : tone === "dark" ? "rgba(255,255,255,0.3)" : "rgba(159,18,57,0.2)",
              }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
            />
            <span className="sr-only">{c.label}</span>
          </li>
        ))}
      </ol>
      <motion.span
        key={scene}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.16em] sm:text-[11px]"
      >
        {index + 1}/{CHAPTERS.length} · {CHAPTERS[index]?.label}
      </motion.span>
    </nav>
  );
}

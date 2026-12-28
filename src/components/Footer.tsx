import { HeartIcon } from "./HeartIcon";

export function Footer({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <footer
      className={`pointer-events-none fixed left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap text-[11px] font-medium tracking-[0.12em] transition-colors duration-700 sm:text-xs ${
        tone === "dark" ? "text-white/55" : "text-wine/55"
      }`}
      style={{ bottom: "max(1.05rem, calc(env(safe-area-inset-bottom) + 0.6rem))" }}
    >
      Made with love by Nikhil
      <HeartIcon className="fx-anim h-3 w-3 text-rose" style={{ animation: "soft-pulse 2s ease-in-out infinite" }} />
    </footer>
  );
}

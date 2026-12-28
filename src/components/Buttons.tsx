import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

type Props = Omit<HTMLMotionProps<"button">, "children"> & {
  children: ReactNode;
  variant?: "rose" | "glass" | "glass-dark" | "gold";
  size?: "md" | "lg";
};

const VARIANTS = {
  rose: "bg-gradient-to-br from-[#ff6b8b] via-[#f0486e] to-[#d2113a] text-white shadow-[0_14px_34px_-8px_rgba(225,29,72,0.65),inset_0_1px_0_rgba(255,255,255,0.45)]",
  glass: "glass text-rose-deep",
  "glass-dark": "glass-dark text-white",
  gold: "bg-gradient-to-br from-[#fff3d6] via-[#f6dca2] to-[#dcae5f] text-[#5a3410] shadow-[0_14px_30px_-10px_rgba(120,70,10,0.55),inset_0_1px_0_rgba(255,255,255,0.8)]",
};

/** Touch-friendly pill button (min 48px tall) with soft hover / tap motion. */
export function PillButton({ children, variant = "rose", size = "md", className, ...rest }: Props) {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.045, y: -2 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 380, damping: 20 }}
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full font-semibold tracking-wide transition-[filter] duration-300 hover:brightness-105",
        size === "lg" ? "px-9 py-4 text-base sm:text-lg" : "px-6 py-3 text-sm sm:text-base",
        VARIANTS[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

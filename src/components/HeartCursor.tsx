import { useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import { useFx } from "@/fx/FxProvider";
import { useFinePointer } from "@/hooks/hooks";

/** Leaves a faint trail of tiny hearts behind the mouse (desktop only). */
export function HeartCursor() {
  const fx = useFx();
  const fine = useFinePointer();
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!fine || reduce) return;
    let lastT = 0;
    let lastX = -100;
    let lastY = -100;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      if (now - lastT > 70 && dist > 16) {
        lastT = now;
        lastX = e.clientX;
        lastY = e.clientY;
        fx.trail(e.clientX, e.clientY);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [fine, reduce, fx]);

  return null;
}

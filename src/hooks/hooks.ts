import { useEffect, useState, useSyncExternalStore } from "react";
import { music } from "@/lib/musicEngine";

/** Subscribe to the global music engine. */
export function useMusic() {
  const state = useSyncExternalStore(music.subscribe, music.getSnapshot);
  return { ...state, engine: music };
}

/** Live viewport size (updates on resize / orientation change). */
export function useViewport() {
  const read = () => ({
    w: typeof window === "undefined" ? 390 : window.innerWidth,
    h: typeof window === "undefined" ? 760 : window.innerHeight,
  });
  const [size, setSize] = useState(read);
  useEffect(() => {
    const onResize = () => setSize(read());
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, []);
  return size;
}

/** True on devices with a precise pointer (mouse / trackpad). */
export function useFinePointer() {
  const [fine, setFine] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const on = () => setFine(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return fine;
}

/** Cheap heuristic for phones / low-end hardware — used to thin out particles. */
export function isLowEnd() {
  if (typeof navigator === "undefined") return false;
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 4;
  return cores <= 4 || mem <= 2 || window.innerWidth < 640;
}

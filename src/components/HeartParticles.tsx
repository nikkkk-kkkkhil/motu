import { useEffect } from "react";
import { useFx, type AmbientConfig } from "@/fx/FxProvider";

export type ParticlePreset = "celebration" | "petals" | "hug";

const PRESETS: Record<ParticlePreset, AmbientConfig> = {
  // hundreds of hearts + petals + confetti + sparkles
  celebration: { hearts: 16, petals: 8, confetti: 9, sparkles: 8 },
  // gentle falling petals and a few embers
  petals: { petals: 5, sparkles: 3, hearts: 1.5 },
  // the whole screen fills with hearts
  hug: { hearts: 58, sparkles: 7 },
};

/**
 * Declarative wrapper around the shared canvas particle system.
 * Mount it to start the effect, unmount it to stop emitting.
 */
export function HeartParticles({ preset }: { preset: ParticlePreset }) {
  const fx = useFx();

  useEffect(() => {
    const off = fx.pushAmbient(PRESETS[preset]);
    const timers: number[] = [];
    const w = window.innerWidth;
    const h = window.innerHeight;

    if (preset === "celebration") {
      const kinds = ["confetti", "heart", "sparkle", "petal"] as const;
      fx.burst({ x: w / 2, y: h * 0.58, count: 70, kinds: [...kinds], spread: Math.PI * 1.7, speed: 640 });
      timers.push(
        window.setTimeout(() => {
          fx.burst({ x: 0, y: h, count: 55, kinds: ["confetti", "heart", "sparkle"], angle: -Math.PI / 3, spread: 0.7, speed: 1050 });
          fx.burst({ x: w, y: h, count: 55, kinds: ["confetti", "heart", "sparkle"], angle: (-2 * Math.PI) / 3, spread: 0.7, speed: 1050 });
        }, 380),
        window.setTimeout(() => {
          fx.burst({ x: w / 2, y: h * 0.5, count: 50, kinds: ["heart", "sparkle", "confetti"], spread: Math.PI * 2, speed: 520 });
        }, 1500),
      );
    }

    if (preset === "hug") {
      fx.burst({ x: w / 2, y: h * 0.62, count: 90, kinds: ["heart"], spread: Math.PI * 2, speed: 620, size: [16, 44], gravity: 80 });
      timers.push(
        window.setTimeout(() => {
          fx.burst({ x: w * 0.12, y: h, count: 40, kinds: ["heart"], angle: -Math.PI / 3, spread: 0.8, speed: 900, size: [14, 36] });
          fx.burst({ x: w * 0.88, y: h, count: 40, kinds: ["heart"], angle: (-2 * Math.PI) / 3, spread: 0.8, speed: 900, size: [14, 36] });
        }, 450),
      );
    }

    return () => {
      off();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [fx, preset]);

  return null;
}

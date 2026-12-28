import type { RefObject } from "react";

interface Props {
  /** positioned + shadowed wrapper (translated every frame by the engine) */
  outerRef: RefObject<HTMLDivElement | null>;
  /** rotated wrapper (tilt + tiny wobble) */
  innerRef: RefObject<HTMLDivElement | null>;
}

/**
 * A burgundy-and-gold fountain pen. The nib is the bottom-centre of the box,
 * so the engine can place the *tip* exactly on the word being written.
 * The outer element carries the (world-space) drop shadow, the inner one the tilt,
 * so the shadow never rotates with the pen.
 */
export function AnimatedPen({ outerRef, innerRef }: Props) {
  return (
    <div
      ref={outerRef}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-20 h-[150px] w-[30px] opacity-0 will-change-transform sm:h-[190px] sm:w-[38px]"
      style={{ transition: "opacity 0.8s ease" }}
    >
      <div ref={innerRef} className="h-full w-full will-change-transform" style={{ transformOrigin: "50% 100%" }}>
        <svg viewBox="0 0 40 200" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id="pen-barrel" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#3b0716" />
              <stop offset="0.35" stopColor="#a3123f" />
              <stop offset="0.6" stopColor="#7d0c30" />
              <stop offset="1" stopColor="#2f0512" />
            </linearGradient>
            <linearGradient id="pen-gold" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#fff4c9" />
              <stop offset="0.5" stopColor="#d9ac4f" />
              <stop offset="1" stopColor="#9b6c1a" />
            </linearGradient>
            <linearGradient id="pen-grip" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#1c0a10" />
              <stop offset="0.4" stopColor="#4a1a28" />
              <stop offset="1" stopColor="#170810" />
            </linearGradient>
          </defs>

          {/* barrel */}
          <path d="M10 9Q10 1.5 20 1.5Q30 1.5 30 9L31 118H9Z" fill="url(#pen-barrel)" />
          <rect x="14" y="10" width="2.6" height="102" rx="1.3" fill="#fff" opacity="0.32" />
          <rect x="24.5" y="14" width="1.2" height="96" rx="0.6" fill="#fff" opacity="0.12" />
          {/* clip */}
          <path d="M29.5 10v50q0 3-2.6 3" stroke="url(#pen-gold)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          {/* gold bands */}
          <rect x="9.6" y="20" width="20.8" height="2.2" rx="1" fill="url(#pen-gold)" />
          <rect x="8" y="115" width="24" height="6.5" rx="2.2" fill="url(#pen-gold)" />
          {/* grip section */}
          <path d="M10.5 121.5h19L26 157H14Z" fill="url(#pen-grip)" />
          <path d="M16.5 124l-1.4 31" stroke="#fff" strokeOpacity="0.16" strokeWidth="1.4" strokeLinecap="round" />
          <rect x="12.5" y="155.5" width="15" height="3.2" rx="1.4" fill="url(#pen-gold)" />
          {/* nib */}
          <path d="M14.2 158.5h11.6L24.6 180 20 198 15.4 180Z" fill="url(#pen-gold)" />
          <path d="M20 174v24" stroke="#6b4a0f" strokeWidth="0.9" strokeLinecap="round" />
          <circle cx="20" cy="171.5" r="1.9" fill="#5a3a08" />
          <path d="M16.4 163.5l-.2 14" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.9" strokeLinecap="round" />
          {/* ink bead on the tip */}
          <circle cx="20" cy="197.6" r="1.3" fill="#25285a" />
        </svg>
      </div>
    </div>
  );
}

import type { CSSProperties } from "react";

export const HEART_PATH =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

interface Props {
  className?: string;
  style?: CSSProperties;
  color?: string;
}

/** Plain SVG heart that inherits its colour (currentColor) by default. */
export function HeartIcon({ className, style, color = "currentColor" }: Props) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" focusable="false">
      <path d={HEART_PATH} fill={color} />
    </svg>
  );
}

/** A little rose petal (used around the letter paper). */
export function RosePetal({
  className,
  style,
  from = "#ff7a9c",
  to = "#9f1239",
}: Props & { from?: string; to?: string }) {
  const id = `pg-${from.replace("#", "")}-${to.replace("#", "")}`;
  return (
    <svg viewBox="0 0 48 56" className={className} style={style} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <path
        d="M24 2C40 8 46 30 26 54C20 48 2 38 8 14C11 7 17 3 24 2Z"
        fill={`url(#${id})`}
      />
      <path
        d="M24 9C27 22 26 36 25 48"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

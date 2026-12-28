import { memo, useMemo } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

function graphemes(text: string): string[] {
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: object) => { segment: (s: string) => Iterable<{ segment: string }> } }).Segmenter;
  if (Seg) {
    return Array.from(new Seg(undefined, { granularity: "grapheme" }).segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

interface Props {
  text: string;
  delay?: number;
  stagger?: number;
  className?: string;
  /** vertical travel of each letter while appearing */
  y?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
}

/**
 * Elegant per-letter reveal: every glyph rises, un-blurs and fades in.
 * Words are kept together so line-wrapping stays natural.
 */
export const RevealText = memo(function RevealText({
  text,
  delay = 0,
  stagger = 0.045,
  className = "",
  y = 22,
  as = "span",
}: Props) {
  const reduce = useReducedMotion();
  const words = useMemo(() => text.split(" ").map(graphemes), [text]);
  const Tag = motion[as] as typeof motion.span;

  const parent: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };
  const child: Variants = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.6 } } }
    : {
        hidden: { opacity: 0, y, filter: "blur(10px)" },
        show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
      };

  return (
    <Tag className={className} variants={parent} initial="hidden" animate="show" aria-label={text}>
      {words.map((chars, wi) => (
        <span key={wi} aria-hidden="true" className="inline-block whitespace-nowrap">
          {chars.map((ch, ci) => (
            <motion.span key={ci} variants={child} className="inline-block">
              {ch}
            </motion.span>
          ))}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </Tag>
  );
});

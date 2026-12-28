import { Fragment, memo, type MutableRefObject } from "react";
import { LETTER, type LetterVariant } from "@/data/content";

const BLOCK_CLASS: Record<LetterVariant, string> = {
  greeting: "hw font-script text-[2.7rem] leading-[1.1] text-[#8c1d40] sm:text-[3.15rem] mb-6 sm:mb-8 font-normal",
  body: "hw text-[1.4rem] sm:text-[1.65rem] mb-5 sm:mb-6",
  tight: "hw text-[1.4rem] sm:text-[1.65rem] mb-1.5 sm:mb-2",
  highlight:
    "hw text-center text-[1.45rem] font-bold tracking-wide text-[#a3123f] sm:text-[2.1rem] my-7 sm:my-9 leading-snug",
  closing: "hw text-right text-[1.6rem] sm:text-[2rem] mt-8 sm:mt-10 mb-0",
  signature: "hw font-script text-right text-[3.3rem] leading-[1.1] text-[#8c1d40] sm:text-[4.6rem] font-normal",
};

/** Tiny hand-inked heart that sits inline with the handwriting. */
function InkHeart() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="inline-block h-[0.82em] w-[0.82em] -translate-y-[0.02em] align-baseline"
      style={{ filter: "drop-shadow(0 0 0.6px rgba(160,18,63,0.5))" }}
    >
      <path
        d="M12 20.4C6 15.6 3 12.6 3 8.9 3 6.3 5 4.4 7.4 4.4c1.7 0 3.4.9 4.6 2.6 1.2-1.7 2.9-2.6 4.6-2.6C19 4.4 21 6.3 21 8.9c0 3.7-3 6.7-9 11.5Z"
        fill="#d4204f"
        stroke="#a3123f"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function renderToken(tok: string) {
  if (!tok.includes("❤")) return tok;
  const rest = tok.replace(/❤️?/g, "");
  return (
    <>
      <InkHeart />
      {rest}
    </>
  );
}

interface Props {
  wordRefs: MutableRefObject<(HTMLSpanElement | null)[]>;
}

/**
 * The full letter, laid out once. Every word is an inline-block that starts
 * invisible; the writing engine reveals them one by one (see LoveLetterScene).
 * Memoised so React never re-renders ~600 spans while the pen is moving.
 */
export const LetterBody = memo(function LetterBody({ wordRefs }: Props) {
  let gi = 0;
  return (
    <div>
      {LETTER.map((block, bi) => {
        const variant = block.variant ?? "body";
        const tokens = block.text.split(/\s+/).filter(Boolean);
        return (
          <p key={bi} className={BLOCK_CLASS[variant]}>
            {tokens.map((tok, ti) => {
              const idx = gi++;
              return (
                <Fragment key={ti}>
                  <span
                    ref={(el) => {
                      wordRefs.current[idx] = el;
                    }}
                    className="hw-word"
                    data-s="idle"
                  >
                    {renderToken(tok)}
                  </span>
                  {ti < tokens.length - 1 ? " " : null}
                </Fragment>
              );
            })}
          </p>
        );
      })}
    </div>
  );
});

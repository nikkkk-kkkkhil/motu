import { LETTER, type LetterVariant } from "@/data/content";

/**
 * Turns the letter into a flat list of words with a "handwriting schedule":
 * how long the pen spends on each word and how long it rests afterwards.
 * Natural rhythm = slower on long words, short breath after commas,
 * a real pause at the end of each sentence and a longer one between paragraphs.
 */
export interface LetterWord {
  text: string;
  block: number;
  variant: LetterVariant;
  hasHeart: boolean;
  start: number; // ms
  dur: number; // ms the pen spends writing this word
  end: number; // start + dur
}

// milliseconds of pen time per character, by paragraph style
const PER_CHAR: Record<LetterVariant, number> = {
  greeting: 70,
  body: 34,
  tight: 34,
  highlight: 64,
  closing: 52,
  signature: 120,
};

const noise = (i: number) => {
  const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return x - Math.floor(x);
};

export function buildTimeline() {
  const words: LetterWord[] = [];
  let t = 500; // small beat before the very first stroke
  let gi = 0;

  LETTER.forEach((block, bi) => {
    const variant = block.variant ?? "body";
    const tokens = block.text.split(/\s+/).filter(Boolean);
    tokens.forEach((tok, ti) => {
      const hasHeart = tok.includes("❤");
      const clean = tok.replace(/❤️?/g, "");
      const chars = hasHeart ? clean.length + 2 : clean.length;
      const dur = Math.max(170, chars * PER_CHAR[variant] * (0.86 + noise(gi) * 0.34));
      words.push({ text: tok, block: bi, variant, hasHeart, start: t, dur, end: t + dur });
      t += dur;

      // pause after the word
      const last = ti === tokens.length - 1;
      let pause = 55; // pen glides to the next word
      if (/[,;:]$/.test(clean)) pause = 190;
      if (/[.!?]$/.test(clean)) pause = 520;
      if (/\.\.\.$/.test(clean)) pause = 760;
      if (last) {
        const next = LETTER[bi + 1]?.variant;
        pause = next === "tight" || variant === "tight" ? 750 : variant === "greeting" ? 1500 : 1150;
      }
      t += pause;
      gi++;
    });
  });

  return { words, total: t };
}

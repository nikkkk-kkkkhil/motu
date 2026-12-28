# For Nikita, with all my love ❤️ — made by Nikhil

A little romantic world, built as a surprise for **Nikita** (a.k.a. *Motu*).
It plays like a short film: a question → a funny YES/NO game → a celebration with music →
a **hand-written love letter** (a real fountain pen writes it, word by word) →
"Our First Meeting is still loading…" → a final message and a virtual hug.

**Stack:** React 19 · Vite · Tailwind CSS v4 · Framer Motion · Lucide React · Canvas particles · Web Audio API

---

## Install & run

```bash
npm install
npm run dev        # open the printed local URL (works great on a phone too: npm run dev -- --host)
npm run build      # production build → dist/index.html (one self-contained file)
npm run preview    # preview the production build
```

The build is a **single `dist/index.html`** (fonts, code, styles and music are all inlined),
so you can simply host that one file anywhere — or even open it from your phone/laptop directly.
Fonts are bundled locally, so it also works offline.

## The experience (chapters)

| # | Scene | File |
|---|-------|------|
| 1 | The Question — reveal text, glowing heart, YES / NO | `scenes/OpeningScene.tsx`, `components/LoveQuestion.tsx` |
| 2 | The funny YES/NO game (NO shrinks & vanishes, YES grows) | `components/YesNoInteraction.tsx` |
| 3 | The YES celebration — hearts, confetti, petals, balloons | `scenes/CelebrationScene.tsx`, `fx/FxProvider.tsx` |
| 4 | Music — starts only after YES, floating player | `lib/musicEngine.ts`, `components/MusicPlayer.tsx` |
| 5–6 | Cinematic camera push-in + the handwritten letter | `scenes/LoveLetterScene.tsx`, `components/AnimatedPen.tsx`, `components/LetterBody.tsx` |
| 7 | "Our First Meeting" loading bar that stops at 99% | `scenes/FirstMeetingScene.tsx` |
| 8 | Final message + "ONE MORE HUG?" | `scenes/FinalHugScene.tsx`, `components/HugOverlay.tsx` |

Extras: heart cursor trail (desktop), floating heart button, chapter progress indicator,
"Made with love by Nikhil" footer, and **Replay** (final screen → "Relive our story") without a page refresh.

## Customising

### The letter, names and funny messages
Everything written lives in **`src/data/content.ts`**:

* `LETTER` – one entry per paragraph. `variant` can be `greeting`, `body` (default), `tight`
  (lines that sit close together), `highlight` (big centred line), `closing`, `signature`.
  Use `❤️` anywhere – it is drawn as a little ink heart.
* `NO_MESSAGES` – the funny line shown after each NO click. **The number of messages = the number of
  NO clicks before the NO button disappears** (add/remove lines freely).
* `NO_GONE_MESSAGE`, `CHAPTERS`, `COUPLE` – small bits of text.

### Handwriting speed
`src/lib/letterTimeline.ts` → `PER_CHAR` (milliseconds of pen time per character; bigger = slower)
and the `pause` values (breath after commas, sentences, paragraphs).

### Replacing the music
By default the site plays a **soft, original instrumental that is generated live** with the Web Audio
API (piano-like arpeggio + pad + music-box melody, looping forever) — no copyrighted music is used.

To use your own track, drop **one** royalty-free audio file (`.mp3 .ogg .wav .m4a .aac`) into
`src/assets/music/` and rebuild. It is picked up automatically and loops. If the file can't be
loaded, the site falls back to the generated music. (Only use music you have the right to use.)

The score itself (chords / melody / tempo) can be edited at the top of `src/lib/musicEngine.ts`
(`BPM`, `BARS`, `MELODY`).

## How the handwriting works

The letter is laid out once with every word invisible. A small `requestAnimationFrame` engine
(`LoveLetterScene.tsx`) follows a pre-computed schedule: the current word is revealed left → right
by a soft-edged mask, and the **pen nib is positioned on that exact reveal edge each frame**
(eased, with a tiny hand wobble, tilt, a lifted pose + longer shadow during pauses, and a smooth
auto-scroll that follows the pen). **Skip writing** reveals the whole letter instantly.

## Performance & accessibility

* One shared `<canvas>` with pre-rendered sprites, a capped particle pool, and a loop that sleeps
  when nothing is alive; fewer particles on phones / low-end devices.
* Ambient decorations are pure CSS (GPU) animations.
* `prefers-reduced-motion`: particles/balloons/pen show are switched off and the letter is shown
  fully written.
* Music errors are handled gracefully (a small message appears; the rest of the site keeps working).
* All controls are real buttons with labels, 44px+ touch targets, and visible keyboard focus.

## Troubleshooting

* **No sound on iPhone?** Browsers only allow audio after a tap (the YES button does this), and iOS
  mutes web audio when the hardware *silent switch* is on — flip it off and raise the volume.
* **Want to hear the music again from the start?** Use *Relive our story* on the last screen —
  music stops and starts fresh after the next YES.
* **Slow phone?** The particle system automatically thins itself out on low-end devices; you can also
  lower `max` / the `quality` factor in `src/fx/FxProvider.tsx` (`createEngine`).

## Project structure

```
src/
  App.tsx                 scene state machine + persistent UI
  data/content.ts         ← the letter & all texts
  scenes/                 the 5 chapters
  components/             pen, letter body, music player, buttons, hearts, balloons, …
  fx/FxProvider.tsx       canvas particle system (hearts, petals, confetti, sparkles)
  lib/musicEngine.ts      generative romantic music (+ optional custom file)
  lib/letterTimeline.ts   handwriting schedule
  assets/music/           drop a custom audio file here
```

Made with love by Nikhil ❤️

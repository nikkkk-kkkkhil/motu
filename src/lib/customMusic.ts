/**
 * Drop-in music replacement.
 *
 * Put ONE audio file (mp3 / ogg / wav / m4a / aac) inside `src/assets/music/`
 * and rebuild — it will automatically replace the built-in generated
 * instrumental. If the folder has no audio file (or the file fails to load)
 * the built-in soft piano-and-strings melody is used instead.
 */
const found = import.meta.glob("/src/assets/music/*.{mp3,ogg,wav,m4a,aac,webm}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

export const CUSTOM_MUSIC_URL: string | null = Object.values(found)[0] ?? null;

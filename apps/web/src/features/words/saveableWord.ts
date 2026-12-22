// Same rule as the server: letters, spaces, hyphens and apostrophes, up to 40.
const WORD_PATTERN = /^[a-z][a-z '-]*$/;

/** The word as it would be saved, or null when it can't be (a long phrase, numbers...). */
export function saveableWord(text: string): string | null {
  const word = text
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "")
    .replace(/\s+/g, " ");
  if (!word || word.length > 40 || word.split(" ").length > 4) return null;
  return WORD_PATTERN.test(word) ? word : null;
}

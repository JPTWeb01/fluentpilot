import type { WordResult } from "@fluentpilot/shared";

export function clean(word: string) {
  return word.toLowerCase().replace(/\u2019/g, "'").replace(/[^a-z0-9']/g, "");
}

/** Plain words about each word that needs work. */
export function wordNotes(words: WordResult[]): string[] {
  return words.flatMap((w) => {
    const word = clean(w.word);
    if (w.heard === null) return [`"${word}" was not heard.`];
    if (w.heard !== word) return [`"${word}" sounded like "${w.heard}".`];
    if (w.score < 80) return [`"${word}" was not clear.`];
    return [];
  });
}

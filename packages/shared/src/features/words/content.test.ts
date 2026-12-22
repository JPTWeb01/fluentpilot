import { describe, expect, it } from "vitest";

import { WORD_SETS } from "./content";
import { dueLabel, focusWords, waitLabel } from "./schedule";
import type { StudyWord } from "./types";

// Same rule as the server (apps/api/src/modules/words/schemas.py).
const WORD_PATTERN = /^[A-Za-z][A-Za-z '-]*$/;

describe("word sets", () => {
  it("have unique ids and words the server accepts", () => {
    const ids = WORD_SETS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    const seen = new Set<string>();
    for (const set of WORD_SETS) {
      expect(set.words.length).toBeGreaterThanOrEqual(6);
      for (const w of set.words) {
        expect(w.word).toMatch(WORD_PATTERN);
        expect(w.word).toBe(w.word.toLowerCase());
        expect(w.word.length).toBeLessThanOrEqual(40);
        expect(w.meaning.length).toBeLessThanOrEqual(300);
        expect(w.example.length).toBeLessThanOrEqual(200);
        expect(seen.has(w.word)).toBe(false);
        seen.add(w.word);
      }
    }
  });
});

const NOW = Date.parse("2026-12-20T09:00:00Z");
function word(w: string, stage: number, dueInHours: number): StudyWord {
  return {
    id: w,
    word: w,
    meaning: "",
    example: "",
    source: "own",
    stage,
    due_at: new Date(NOW + dueInHours * 3_600_000).toISOString(),
    reviews: 0,
    lapses: 0,
    learned: stage >= 4,
  };
}

describe("schedule labels", () => {
  it("match the server's intervals", () => {
    expect(waitLabel(0, "again")).toBe("10 min");
    expect(waitLabel(0, "hard")).toBe("1 day");
    expect(waitLabel(0, "good")).toBe("1 day");
    expect(waitLabel(0, "easy")).toBe("3 days");
    expect(waitLabel(3, "hard")).toBe("4 days");
    expect(waitLabel(3, "good")).toBe("2 weeks");
    expect(waitLabel(5, "easy")).toBe("6 months");
  });

  it("say when a word is due", () => {
    expect(dueLabel(word("a", 0, -1), NOW)).toBe("Due now");
    expect(dueLabel(word("a", 1, 24), NOW)).toBe("Tomorrow");
    expect(dueLabel(word("a", 2, 72), NOW)).toBe("In 3 days");
  });
});

describe("focusWords", () => {
  it("puts due and least-known words first", () => {
    const words = [word("known", 5, 200), word("later", 1, 48), word("due", 2, -1), word("new", 0, 1)];
    expect(focusWords(words, 3, NOW)).toEqual(["due", "new", "later"]);
    expect(focusWords(words, 8, NOW)).toEqual(["due", "new", "later", "known"]);
  });
});

import { describe, expect, it } from "vitest";

import { checkDictation } from "./check";
import { DICTATIONS, LISTENING_QUIZZES, quizFor } from "./content";

describe("dictation check", () => {
  it("ignores capitals and punctuation", () => {
    const result = checkDictation("Hello! Can I have a coffee, please?", "hello can i have a coffee please");
    expect(result.score).toBe(100);
    expect(result.words.map((w) => w.word)).toEqual(["Hello!", "Can", "I", "have", "a", "coffee,", "please?"]);
    expect(result.extra).toEqual([]);
  });

  it("shows wrong, missed and extra words", () => {
    const result = checkDictation("She lives in a small town.", "she live in small the town now");
    expect(result.words).toEqual([
      { word: "She", ok: true },
      { word: "lives", ok: false, typed: "live" },
      { word: "in", ok: true },
      { word: "a", ok: false },
      { word: "small", ok: true },
      { word: "town.", ok: true },
    ]);
    expect(result.extra).toEqual(["the", "now"]);
    expect(result.score).toBe(67);
  });

  it("accepts contractions written out, and numbers as digits", () => {
    expect(checkDictation("I'm sure it's seven o'clock.", "I am sure it is 7 o’clock").score).toBe(100);
    expect(checkDictation("We do not have time.", "we don't have time").score).toBe(100);
  });

  it("scores an empty answer as zero", () => {
    const result = checkDictation("Go straight on.", "");
    expect(result.score).toBe(0);
    expect(result.words.every((w) => !w.ok && w.typed === undefined)).toBe(true);
  });
});

describe("listening content", () => {
  it("has dictations and a quiz for every level, short enough for the voice", () => {
    for (const level of ["A1", "A2", "B1", "B2", "C1", "C2"] as const) {
      expect(DICTATIONS[level]).toHaveLength(5);
      expect(quizFor(level).level).toBe(level);
      for (const sentence of DICTATIONS[level]) expect(checkDictation(sentence, sentence).score).toBe(100);
    }
    for (const quiz of LISTENING_QUIZZES) {
      for (const line of quiz.lines) expect(line.length).toBeLessThanOrEqual(300);
      for (const q of quiz.questions) expect(q.options[q.answer]).toBeDefined();
    }
  });
});

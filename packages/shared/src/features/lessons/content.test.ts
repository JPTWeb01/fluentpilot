import { describe, expect, it } from "vitest";

import { COURSES, findLesson, shuffleWords } from "./content";

const lessons = COURSES.flatMap((course) => course.lessons);

describe("lesson content", () => {
  it("has unique lesson ids", () => {
    expect(new Set(lessons.map((lesson) => lesson.id)).size).toBe(lessons.length);
  });

  it("only asks multiple-choice questions whose answer is one of the options", () => {
    for (const lesson of lessons) {
      for (const question of lesson.quiz) {
        if (question.kind !== "choice") continue;
        expect(question.options, question.prompt).toContain(question.answer);
        expect(new Set(question.options).size, question.prompt).toBe(question.options.length);
      }
    }
  });

  it("keeps every spoken example within the read-aloud limit", () => {
    for (const lesson of lessons) {
      for (const text of [...lesson.examples.map((e) => e.text), ...lesson.mistakes.map((m) => m.right)]) {
        expect(text.length).toBeLessThanOrEqual(300);
      }
    }
  });

  it("finds a lesson with its course and the next lesson", () => {
    const found = findLesson("place-in-on-at");
    expect(found?.course.id).toBe("prepositions");
    expect(found?.next?.id).toBe("time-in-on-at");
    expect(findLesson("polite-requests")?.next).toBeUndefined();
    expect(findLesson("nope")).toBeNull();
  });
});

describe("shuffleWords", () => {
  it("never returns the words already in the right order", () => {
    // This random source leaves the list untouched, so the fallback must kick in.
    const words = ["She", "walks", "to", "school."];
    const order = shuffleWords(words, () => 0.999);
    expect(order.map((i) => words[i])).not.toEqual(words);
    expect([...order].sort()).toEqual([0, 1, 2, 3]);
  });
});

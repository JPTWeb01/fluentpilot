import { describe, expect, it } from "vitest";

import { countWords, findWritingTask, WRITING_TASKS } from "./content";

describe("writing tasks", () => {
  it("has three tasks per level with ids and tasks the API accepts", () => {
    for (const level of ["A1", "A2", "B1", "B2", "C1", "C2"]) {
      expect(WRITING_TASKS.filter((t) => t.level === level)).toHaveLength(3);
    }
    expect(new Set(WRITING_TASKS.map((t) => t.id)).size).toBe(WRITING_TASKS.length);
    for (const task of WRITING_TASKS) {
      expect(task.task.length).toBeLessThanOrEqual(300);
      expect(task.words[0]).toBeLessThan(task.words[1]);
    }
    expect(findWritingTask("about-me")?.level).toBe("A1");
  });

  it("counts words, not punctuation or spaces", () => {
    expect(countWords("  Hello, my name is Ana - and I'm 30!  ")).toBe(8);
    expect(countWords("")).toBe(0);
  });
});

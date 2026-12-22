import { describe, expect, it } from "vitest";

import { saveableWord } from "./saveableWord";

describe("saveableWord", () => {
  it("cleans quotes, case and edge punctuation", () => {
    expect(saveableWord(' "Schedule." ')).toBe("schedule");
    expect(saveableWord("Look  after")).toBe("look after");
    expect(saveableWord("o\u2019clock")).toBe("o'clock");
    expect(saveableWord("well-known")).toBe("well-known");
  });

  it("refuses what the server would reject", () => {
    expect(saveableWord("")).toBeNull();
    expect(saveableWord("3 apples")).toBe("apples");
    expect(saveableWord("I would have preferred to go there")).toBeNull();
    expect(saveableWord("café")).toBeNull();
    expect(saveableWord("x".repeat(41))).toBeNull();
  });
});

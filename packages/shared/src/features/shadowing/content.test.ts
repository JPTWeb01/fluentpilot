import { describe, expect, it } from "vitest";

import { findShadowPassage, passageBest, SHADOW_PASSAGES, shadowDrillId, shadowRecordMs } from "./content";

describe("shadowing passages", () => {
  it("has two passages per level, valid ids and lines the API accepts", () => {
    for (const level of ["A1", "A2", "B1", "B2", "C1", "C2"]) {
      expect(SHADOW_PASSAGES.filter((p) => p.level === level)).toHaveLength(2);
    }
    expect(new Set(SHADOW_PASSAGES.map((p) => p.id)).size).toBe(SHADOW_PASSAGES.length);
    for (const passage of SHADOW_PASSAGES) {
      expect(shadowDrillId(passage)).toMatch(/^[a-z0-9_-]{1,40}$/);
      for (const line of passage.lines) expect(line.length).toBeLessThanOrEqual(200);
    }
    expect(findShadowPassage("cafe")?.title).toBe("At the cafe");
    expect(findShadowPassage("nope")).toBeUndefined();
  });

  it("records long enough for the line, more when slow, never over 15 seconds", () => {
    expect(shadowRecordMs("I get up at seven.")).toBe(5 * 550 + 2500);
    expect(shadowRecordMs("I get up at seven.", 0.8)).toBeGreaterThan(shadowRecordMs("I get up at seven."));
    expect(shadowRecordMs("word ".repeat(60))).toBe(15_000);
  });
});

describe("passage best", () => {
  it("averages the best score of lines tried, ignoring other sentences", () => {
    const passage = findShadowPassage("cafe")!;
    const best = new Map([
      [passage.lines[0], 90],
      [passage.lines[2], 70],
      ["Something else.", 10],
    ]);
    expect(passageBest(passage, best)).toEqual({ tried: 2, average: 80 });
    expect(passageBest(passage, new Map())).toEqual({ tried: 0, average: null });
  });
});

import { describe, expect, it } from "vitest";

import { bestScores } from "./api";
import { DRILLS, findDrill, scoreBand } from "./content";

describe("pronunciation drills", () => {
  it("have unique, URL-safe ids and complete content", () => {
    const ids = DRILLS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const drill of DRILLS) {
      expect(drill.id).toMatch(/^[a-z0-9_-]{1,40}$/);
      expect(drill.how.length).toBeGreaterThan(0);
      expect(drill.pairs.length).toBeGreaterThanOrEqual(3);
      expect(drill.sentences.length).toBeGreaterThanOrEqual(5);
    }
  });

  it("keep sentences within the scoring limit and ordered from easy to hard", () => {
    const order = ["A1", "A2", "B1", "B2", "C1", "C2"];
    for (const drill of DRILLS) {
      const levels = drill.sentences.map((s) => order.indexOf(s.level));
      expect(levels).toEqual([...levels].sort((a, b) => a - b));
      for (const s of drill.sentences) expect(s.text.length).toBeLessThanOrEqual(200);
    }
  });

  it("finds drills, bands scores and picks best scores per drill", () => {
    expect(findDrill("r-l")?.sounds).toBe("R and L");
    expect(findDrill("nope")).toBeUndefined();
    expect([scoreBand(95), scoreBand(60), scoreBand(10)]).toEqual(["good", "close", "practice"]);
    const best = bestScores(
      {
        sentences: [
          { drill_id: "r-l", sentence: "Turn on the light.", best: 90, last: 70, attempts: 2 },
          { drill_id: "f-p", sentence: "I need a new fan.", best: 50, last: 50, attempts: 1 },
        ],
      },
      "r-l"
    );
    expect([...best]).toEqual([["Turn on the light.", 90]]);
  });
});

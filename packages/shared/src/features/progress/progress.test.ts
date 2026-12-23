import { describe, expect, it } from "vitest";

import { currentStreak, dailyActivity, dayKey, type ActivityItem } from "./activity";
import { PASS_MARK, PLACEMENT_LEVELS, PLACEMENT_QUESTIONS, placementLevel, questionsFor } from "./placement";

describe("placement test", () => {
  it("has four sound questions per level", () => {
    for (const level of PLACEMENT_LEVELS) {
      const questions = questionsFor(level);
      expect(questions).toHaveLength(4);
      for (const q of questions) {
        expect(q.prompt).toContain("___");
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
        expect(new Set(q.options).size).toBe(q.options.length);
      }
    }
    // Answers aren't always in the same place.
    expect(new Set(PLACEMENT_QUESTIONS.map((q) => q.answer)).size).toBe(3);
  });

  it("stops at the first level missed", () => {
    expect(placementLevel([])).toBe("A1");
    expect(placementLevel([1])).toBe("A1");
    expect(placementLevel([4, 3, 2])).toBe("A2");
    expect(placementLevel([4, 4, 4, 4, 4, 4])).toBe("C2");
    expect(placementLevel([4, PASS_MARK - 1, 4])).toBe("A1");
  });
});

const TODAY = new Date(2026, 11, 22, 18, 0);
function at(daysAgo: number, kind: ActivityItem["kind"], score: number | null = null): ActivityItem {
  const d = new Date(TODAY);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(10);
  return { kind, at: d.toISOString(), score, drill_id: score === null ? null : "f-p" };
}

describe("activity", () => {
  it("groups practice by local day and averages scores", () => {
    const days = dailyActivity([at(0, "reading", 80), at(0, "reading", 61), at(0, "review"), at(2, "speaking")], 3, TODAY);
    expect(days.map((d) => d.day)).toEqual(["2026-12-20", "2026-12-21", "2026-12-22"]);
    expect(days[2]).toEqual({
      day: "2026-12-22",
      speaking: 0,
      reviews: 1,
      readings: 2,
      listening: 0,
      writing: 0,
      score: 71,
    });
    expect(days[0].speaking).toBe(1);
    expect(days[1].score).toBeNull();
    expect(dayKey(TODAY)).toBe("2026-12-22");
  });

  it("counts the streak up to today, or yesterday if today is still empty", () => {
    const streakOf = (items: ActivityItem[]) => currentStreak(dailyActivity(items, 10, TODAY));
    expect(streakOf([])).toBe(0);
    expect(streakOf([at(0, "review"), at(1, "review"), at(3, "review")])).toBe(2);
    expect(streakOf([at(1, "speaking"), at(2, "speaking")])).toBe(2);
    expect(streakOf([at(2, "speaking")])).toBe(0);
    // Listening and writing keep the streak going too.
    expect(streakOf([at(0, "listening"), at(1, "writing")])).toBe(2);
    expect(dailyActivity([at(0, "listening"), at(0, "writing")], 1, TODAY)[0]).toMatchObject({ listening: 1, writing: 1 });
  });
});

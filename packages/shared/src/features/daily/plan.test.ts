import { describe, expect, it } from "vitest";

import { DRILLS } from "../drills/content";
import type { DrillProgress } from "../drills/types";
import type { DayActivity } from "../progress/activity";
import type { StudyWord } from "../words/types";

import { dailyPlan, nextSound, nextWordSet, soundSummaries, stepComplete } from "./plan";

const NOW = new Date(2026, 11, 22, 9, 0);
const EMPTY_DAY: DayActivity = {
  day: "2026-12-22",
  speaking: 0,
  reviews: 0,
  readings: 0,
  listening: 0,
  writing: 0,
  score: null,
};

function word(source: string, dueInHours: number): StudyWord {
  return {
    id: `${source}-${dueInHours}`,
    word: "w",
    meaning: "m",
    example: "e",
    source,
    stage: 1,
    due_at: new Date(NOW.getTime() + dueInHours * 3_600_000).toISOString(),
    reviews: 1,
  } as StudyWord;
}

function progress(drillId: string, scores: number[]): DrillProgress {
  const drill = DRILLS.find((d) => d.id === drillId)!;
  return {
    sentences: scores.map((best, i) => ({
      drill_id: drillId,
      sentence: drill.sentences[i].text,
      best,
      last: best,
      attempts: 1,
    })),
  };
}

describe("sounds", () => {
  it("sorts weakest first, ignores sentences not in the drill, and picks what to practise", () => {
    const drills = progress("v-b", [90, 70]);
    drills.sentences.push({ drill_id: "f-p", sentence: "not a drill sentence", best: 10, last: 10, attempts: 1 });
    const summaries = soundSummaries(drills);
    expect(summaries[0]).toMatchObject({ tried: 2, average: 80 });
    expect(summaries.find((s) => s.drill.id === "f-p")?.average).toBeNull();
    // v-b is good (80), so the next sound is the first one not tried.
    expect(nextSound(summaries)?.drill.id).toBe(DRILLS.find((d) => d.id !== "v-b")!.id);
    expect(nextSound(soundSummaries(progress("f-p", [60])))?.drill.id).toBe("f-p");
  });
});

describe("daily plan", () => {
  it("reviews due words, up to ten, and counts today's reviews", () => {
    const words = [...Array(12)].map((_, i) => word("food", -i - 1));
    const [step] = dailyPlan({ level: "A2", words, drills: undefined, today: { ...EMPTY_DAY, reviews: 4 }, now: NOW });
    expect(step).toMatchObject({ id: "words", to: "/words/review", done: 4, goal: 10 });
    // As words are reviewed they stop being due; the goal still counts them.
    const later = dailyPlan({ level: "A2", words: words.slice(0, 2), drills: undefined, today: { ...EMPTY_DAY, reviews: 3 }, now: NOW });
    expect(later[0]).toMatchObject({ done: 3, goal: 5 });
    expect(stepComplete(later[0])).toBe(false);
  });

  it("suggests the next word set when nothing is due", () => {
    const words = [word("everyday", 48)];
    const [step] = dailyPlan({ level: "A1", words, drills: undefined, today: EMPTY_DAY, now: NOW });
    expect(step).toMatchObject({ title: "New words: " + nextWordSet("A1", words)!.title, to: "/words", goal: 0 });
    expect(stepComplete(step)).toBe(true);
    expect(nextWordSet("A1", words)?.id).toBe("food");
    expect(nextWordSet("A1", [word("everyday", 1), word("food", 1)])).toBeUndefined();
  });

  it("asks a new learner to add their first words", () => {
    const [step] = dailyPlan({ level: null, words: [], drills: undefined, today: EMPTY_DAY, now: NOW });
    expect(step).toMatchObject({ to: "/words", done: 0, goal: 1 });
    expect(step.title).toContain("Start your vocabulary");
    expect(stepComplete(step)).toBe(false);
  });

  it("practises the weakest sound and talks for five turns", () => {
    const today = { ...EMPTY_DAY, readings: 5, speaking: 2 };
    const [, sound, talk] = dailyPlan({
      level: "B2",
      words: [],
      drills: progress("f-p", [55]),
      today,
      scenarioTitle: (id) => (id === "workplace" ? "At work" : undefined),
      now: NOW,
    });
    expect(sound).toMatchObject({ to: "/sounds/f-p", done: 3, goal: 3 });
    expect(sound.detail).toContain("55");
    expect(talk).toMatchObject({ done: 2, goal: 5 });
    expect(talk.to).toMatch(/^\/practice\?scenario=[a-z_]+$/);
    expect(talk.to).not.toContain("my_words");
  });

  it("changes the topic each day and uses study words every other day", () => {
    const topics = new Set<string>();
    const myWords: boolean[] = [];
    for (let d = 0; d < 6; d++) {
      const now = new Date(2026, 11, 22 + d, 9);
      topics.add(dailyPlan({ level: "A1", words: [], drills: undefined, today: EMPTY_DAY, now })[2].to);
      myWords.push(dailyPlan({ level: "A1", words: [word("food", 99)], drills: undefined, today: EMPTY_DAY, now })[2].to.endsWith("my_words"));
    }
    expect(topics.size).toBe(6);
    expect(myWords.filter(Boolean)).toHaveLength(3);
  });
});

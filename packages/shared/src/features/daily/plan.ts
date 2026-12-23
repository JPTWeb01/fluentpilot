/**
 * Today's lesson: three short steps built from what the learner needs most,
 * about 15 minutes in all. Progress comes from what the server already records
 * (word reviews, readings, spoken turns), so it's the same on every device.
 */

import type { EnglishLevel } from "../auth/types";
import { DRILLS, type Drill } from "../drills/content";
import type { DrillProgress } from "../drills/types";
import type { DayActivity } from "../progress/activity";
import { WORD_SETS, type WordSet } from "../words/content";
import { isDue } from "../words/schedule";
import type { StudyWord } from "../words/types";

export const WORDS_GOAL = 10;
export const READINGS_GOAL = 3;
export const TURNS_GOAL = 5;

export interface SoundSummary {
  drill: Drill;
  /** Sentences of the drill read at least once. */
  tried: number;
  /** Average best score over those sentences, or null if none tried. */
  average: number | null;
}

/** Every drill with the learner's average best score, weakest first, untried last. */
export function soundSummaries(progress: DrillProgress | undefined): SoundSummary[] {
  const best = new Map<string, number>();
  for (const s of progress?.sentences ?? []) best.set(`${s.drill_id}\n${s.sentence}`, s.best);
  const summaries = DRILLS.map((drill) => {
    const scores = drill.sentences.flatMap((s) => {
      const score = best.get(`${drill.id}\n${s.text}`);
      return score === undefined ? [] : [score];
    });
    return {
      drill,
      tried: scores.length,
      average: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
    };
  });
  const tried = summaries.filter((s) => s.average !== null).sort((a, b) => a.average! - b.average!);
  return [...tried, ...summaries.filter((s) => s.average === null)];
}

/** The sound to practise next: the weakest not yet good, else a new one, else the weakest. */
export function nextSound(summaries: SoundSummary[]): SoundSummary | undefined {
  return (
    summaries.find((s) => s.average !== null && s.average < 80) ??
    summaries.find((s) => s.average === null) ??
    summaries[0]
  );
}

const LEVEL_ORDER: EnglishLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

/** Topics for the daily talk, easiest first; one is picked per day. */
const TALK_TOPICS: Record<"beginner" | "middle" | "advanced", string[]> = {
  beginner: ["daily_life", "restaurant", "shopping", "sentence_building", "travel", "prepositions", "doctor"],
  middle: ["daily_life", "travel", "workplace", "storytelling", "restaurant", "doctor", "shopping"],
  advanced: ["workplace", "debate", "storytelling", "travel", "free_talk"],
};

function topicsFor(level: EnglishLevel | null) {
  const index = LEVEL_ORDER.indexOf(level ?? "A2");
  return index <= 1 ? TALK_TOPICS.beginner : index <= 3 ? TALK_TOPICS.middle : TALK_TOPICS.advanced;
}

/** Days since 1970 in local time, to rotate topics. */
function dayNumber(date: Date) {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / 86_400_000);
}

/** The first word set at or below the level that the learner hasn't added yet. */
export function nextWordSet(level: EnglishLevel | null, words: StudyWord[]): WordSet | undefined {
  const added = new Set(words.map((w) => w.source));
  const max = LEVEL_ORDER.indexOf(level ?? "C2");
  return WORD_SETS.find((set) => !added.has(set.id) && LEVEL_ORDER.indexOf(set.level) <= max);
}

export interface DailyStep {
  id: "words" | "sound" | "talk";
  title: string;
  detail: string;
  /** Where the step happens in the app. */
  to: string;
  done: number;
  goal: number;
}

export interface DailyPlanInput {
  level: EnglishLevel | null;
  words: StudyWord[];
  drills: DrillProgress | undefined;
  /** Today's activity (from dailyActivity). */
  today: DayActivity;
  /** Title for a scenario id, from the lesson options. */
  scenarioTitle?: (id: string) => string | undefined;
  now?: Date;
}

export function dailyPlan({ level, words, drills, today, scenarioTitle, now = new Date() }: DailyPlanInput): DailyStep[] {
  const due = words.filter((w) => isDue(w, now.getTime())).length;
  const wordsGoal = Math.min(today.reviews + due, WORDS_GOAL);
  const newSet = nextWordSet(level, words);

  let wordsStep: DailyStep;
  if (wordsGoal > 0) {
    wordsStep = {
      id: "words",
      title: "Review your words",
      detail: "Say each word's meaning, then check. Reviewing just before you forget is what makes words stick.",
      to: "/words/review",
      done: Math.min(today.reviews, wordsGoal),
      goal: wordsGoal,
    };
  } else if (words.length === 0) {
    // A new learner starts by adding a set; the step is done once they have words.
    wordsStep = {
      id: "words",
      title: `Start your vocabulary: ${(newSet ?? WORD_SETS[0]).title}`,
      detail: "Add a ready-made set of words. The app then tells you when to review each one, so it sticks.",
      to: "/words",
      done: 0,
      goal: 1,
    };
  } else {
    wordsStep = {
      id: "words",
      title: newSet ? `New words: ${newSet.title}` : "No words due today",
      detail: newSet
        ? "Nothing to review today. Add this set and you'll review its words over the coming days."
        : "Nothing to review today. Add your own words on the vocabulary page.",
      to: "/words",
      done: 0,
      goal: 0,
    };
  }

  const sound = nextSound(soundSummaries(drills));
  const soundStep: DailyStep = {
    id: "sound",
    title: sound ? `Practise a sound: ${sound.drill.sounds}` : "Practise a sound",
    detail:
      sound?.average === null || sound === undefined
        ? "A new sound for you. Listen to each sentence, then read it aloud for a score."
        : `Your average here is ${sound.average}. Listen first, then read slowly and clearly.`,
    to: sound ? `/sounds/${sound.drill.id}` : "/sounds",
    done: Math.min(today.readings, READINGS_GOAL),
    goal: READINGS_GOAL,
  };

  const studying = words.length > 0 && dayNumber(now) % 2 === 0;
  const topics = topicsFor(level);
  const scenario = studying ? "my_words" : topics[dayNumber(now) % topics.length];
  const talkStep: DailyStep = {
    id: "talk",
    title: `Talk with the teacher: ${scenarioTitle?.(scenario) ?? scenario.replace("_", " ")}`,
    detail: studying
      ? "The teacher brings your study words into the conversation. Try to use them yourself."
      : "Answer in full sentences. Check the coloured notes under your messages after each turn.",
    to: `/practice?scenario=${scenario}`,
    done: Math.min(today.speaking, TURNS_GOAL),
    goal: TURNS_GOAL,
  };

  return [wordsStep, soundStep, talkStep];
}

export function stepComplete(step: DailyStep): boolean {
  return step.done >= step.goal;
}

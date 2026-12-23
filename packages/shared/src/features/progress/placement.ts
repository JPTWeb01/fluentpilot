/**
 * Placement test: short grammar and vocabulary questions, four per level from
 * A1 to C2. The learner goes up a level while they get at least three of four
 * right; the first level they miss ends the test.
 */

import type { EnglishLevel } from "../auth/types";

export interface PlacementQuestion {
  level: EnglishLevel;
  /** The sentence, with ___ for the gap. */
  prompt: string;
  options: string[];
  /** Index into options. */
  answer: number;
  /** Why it's right, shown when reviewing mistakes. */
  why: string;
}

export const PLACEMENT_LEVELS: EnglishLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const PASS_MARK = 3;

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  { level: "A1", prompt: "She ___ a teacher.", options: ["is", "are", "am"], answer: 0, why: "Use is with he, she and it." },
  { level: "A1", prompt: "I ___ coffee every morning.", options: ["drinks", "drink", "drinking"], answer: 1, why: "With I, the present simple has no -s: I drink." },
  { level: "A1", prompt: "The opposite of hot is ___.", options: ["wet", "warm", "cold"], answer: 2, why: "Hot and cold are opposites." },
  { level: "A1", prompt: "There ___ two cats in the garden.", options: ["are", "is", "be"], answer: 0, why: "Use there are with more than one thing." },

  { level: "A2", prompt: "Yesterday I ___ to the cinema.", options: ["go", "went", "have gone"], answer: 1, why: "Yesterday is a finished time, so use the past simple: went." },
  { level: "A2", prompt: "She is ___ than her brother.", options: ["more tall", "tallest", "taller"], answer: 2, why: "Short adjectives add -er to compare two things: taller than." },
  { level: "A2", prompt: "Have you ever ___ sushi?", options: ["eaten", "ate", "eat"], answer: 0, why: "Have you ever + past participle: eaten." },
  { level: "A2", prompt: "We waited ___ two hours.", options: ["since", "for", "during"], answer: 1, why: "Use for with a length of time: for two hours." },

  { level: "B1", prompt: "If it rains tomorrow, we ___ at home.", options: ["would stay", "stayed", "will stay"], answer: 2, why: "A real future possibility: if + present, will + verb." },
  { level: "B1", prompt: "I've lived here ___ 2019.", options: ["since", "for", "from"], answer: 0, why: "Use since with a starting point: since 2019." },
  { level: "B1", prompt: "This book ___ by millions of people.", options: ["has read", "has been read", "is reading"], answer: 1, why: "The book doesn't read; people read it. That's the passive: has been read." },
  { level: "B1", prompt: "Can you ___ my plants while I'm away?", options: ["look for", "look up", "look after"], answer: 2, why: "Look after means take care of." },

  { level: "B2", prompt: "If I ___ more time, I would learn Japanese.", options: ["had", "have", "would have"], answer: 0, why: "An imagined situation: if + past simple, would + verb." },
  { level: "B2", prompt: "She suggested ___ a taxi.", options: ["to take", "taking", "take"], answer: 1, why: "Suggest is followed by the -ing form: suggested taking." },
  { level: "B2", prompt: "By the time we arrived, the film ___.", options: ["already started", "has already started", "had already started"], answer: 2, why: "One past event before another: the past perfect, had started." },
  { level: "B2", prompt: "The meeting was ___ until next week.", options: ["postponed", "prevented", "provided"], answer: 0, why: "Postpone means move to a later time." },

  { level: "C1", prompt: "Not only ___ late, but he also forgot the tickets.", options: ["he was", "was he", "he were"], answer: 1, why: "After not only at the start, the verb comes before the subject: was he." },
  { level: "C1", prompt: "I'd rather you ___ smoke in here.", options: ["don't", "won't", "didn't"], answer: 2, why: "I'd rather + another person + past simple: I'd rather you didn't." },
  { level: "C1", prompt: "Had I known, I ___ differently.", options: ["would have acted", "would act", "had acted"], answer: 0, why: "Had I known = if I had known, so: would have acted." },
  { level: "C1", prompt: "Her argument was so ___ that everyone agreed.", options: ["complacent", "compelling", "compulsive"], answer: 1, why: "Compelling means strong enough to convince people." },

  { level: "C2", prompt: "Little ___ that the plan would fail.", options: ["they knew", "they did know", "did they know"], answer: 2, why: "After little at the start, use question order: did they know." },
  { level: "C2", prompt: "His apology seemed ___; nobody believed it.", options: ["disingenuous", "ingenious", "ingenuous"], answer: 0, why: "Disingenuous means not sincere." },
  { level: "C2", prompt: "The proposal, ___ merits were obvious, was still rejected.", options: ["which", "whose", "of which"], answer: 1, why: "Whose shows possession: the proposal's merits." },
  { level: "C2", prompt: "Scarcely ___ the room when the phone rang.", options: ["she had entered", "did she enter", "had she entered"], answer: 2, why: "Scarcely ... when uses the past perfect in question order: had she entered." },
];

/** A sentence at each level to read aloud at the end, for a first pronunciation score. */
export const PLACEMENT_READING: Record<EnglishLevel, string> = {
  A1: "I live in a small house with my family.",
  A2: "Last weekend we visited my grandmother.",
  B1: "I have been learning English for three years.",
  B2: "If I had more free time, I would travel more often.",
  C1: "Had I known about the delay, I would have taken another flight.",
  C2: "Scarcely had the meeting begun when the fire alarm went off.",
};

export function questionsFor(level: EnglishLevel): PlacementQuestion[] {
  return PLACEMENT_QUESTIONS.filter((q) => q.level === level);
}

/**
 * The level from the number right at each level taken, in order from A1.
 * It's the highest level passed before the first one missed; A1 if none.
 */
export function placementLevel(correctByLevel: number[]): EnglishLevel {
  let level: EnglishLevel = "A1";
  for (const [index, correct] of correctByLevel.entries()) {
    if (correct < PASS_MARK) break;
    level = PLACEMENT_LEVELS[index];
  }
  return level;
}

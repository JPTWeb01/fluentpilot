/**
 * Shadowing: hear a line in the teacher's voice, then say it straight after,
 * copying the speed, stress and melody. Short passages, A1 to C2, each split
 * into lines that fit in one breath. Scores are saved like drill readings,
 * under the drill id `shadow-<passage id>`.
 */

import type { EnglishLevel } from "../auth/types";

export interface ShadowPassage {
  id: string;
  title: string;
  level: EnglishLevel;
  /** A short speaking tip for the passage. */
  tip: string;
  lines: string[];
}

export const SHADOW_PASSAGES: ShadowPassage[] = [
  {
    id: "morning",
    title: "My morning",
    level: "A1",
    tip: "Say each line as one smooth group of words, not word by word.",
    lines: [
      "I get up at seven o'clock.",
      "I wash my face and brush my teeth.",
      "Then I have breakfast with my family.",
      "I usually eat bread and drink tea.",
      "At eight, I take the bus to work.",
    ],
  },
  {
    id: "cafe",
    title: "At the cafe",
    level: "A1",
    tip: "Questions like \"Can I...?\" go up at the end. Copy the teacher's voice.",
    lines: [
      "Hello! Can I have a coffee, please?",
      "A small one, with milk.",
      "And can I have a piece of cake too?",
      "How much is that?",
      "Here you are. Thank you very much!",
    ],
  },
  {
    id: "weekend",
    title: "Last weekend",
    level: "A2",
    tip: "Past tense -ed is short: \"visited\" has an extra sound, but \"walked\" ends in a quick T.",
    lines: [
      "Last weekend, I visited my grandmother.",
      "She lives in a small town near the sea.",
      "We walked on the beach and talked for hours.",
      "In the evening, she cooked my favourite fish soup.",
      "I was tired when I got home, but very happy.",
    ],
  },
  {
    id: "directions",
    title: "Asking the way",
    level: "A2",
    tip: "Stress the important words: \"station\", \"left\", \"second street\".",
    lines: [
      "Excuse me, how do I get to the train station?",
      "Go straight on and turn left at the bank.",
      "Then take the second street on the right.",
      "It's about ten minutes on foot.",
      "You can't miss it. It's next to a big park.",
    ],
  },
  {
    id: "new-job",
    title: "Starting a new job",
    level: "B1",
    tip: "Small words like \"to\", \"a\" and \"the\" are quick and soft. Let them link to the next word.",
    lines: [
      "I started a new job last month, and it's going well.",
      "My team is friendly, and they've been very patient with me.",
      "The hardest part was learning all the new software.",
      "But now I feel much more confident than before.",
      "I think I made the right decision to change jobs.",
    ],
  },
  {
    id: "phone-call",
    title: "A phone call",
    level: "B1",
    tip: "Sound polite with a warm, rising voice on requests, and a falling voice on facts.",
    lines: [
      "Good morning, I'm calling about my internet connection.",
      "It's been very slow for the past three days.",
      "I've already tried restarting the router twice.",
      "Could you send someone to check it, please?",
      "Thursday afternoon would be perfect for me. Thanks for your help.",
    ],
  },
  {
    id: "meeting-update",
    title: "A meeting update",
    level: "B2",
    tip: "Pause briefly at the commas. Pauses make you sound calm and clear.",
    lines: [
      "Let me give you a quick update on the project.",
      "We've finished the design phase, and testing starts next week.",
      "There's been a small delay with one of our suppliers.",
      "However, we still expect to meet the final deadline.",
      "If you have any concerns, please let me know after the meeting.",
    ],
  },
  {
    id: "city-life",
    title: "City or countryside?",
    level: "B2",
    tip: "Contrast words like \"but\" and \"on the other hand\" get extra stress.",
    lines: [
      "Living in a big city has clear advantages.",
      "There are more jobs, better transport and plenty to do at night.",
      "On the other hand, it can be noisy, crowded and expensive.",
      "Personally, I'd rather live somewhere quieter, close to nature.",
      "But I'd want to be near enough to visit the city at weekends.",
    ],
  },
  {
    id: "presentation",
    title: "Opening a presentation",
    level: "C1",
    tip: "Keep a steady rhythm: stressed syllables come at roughly even intervals.",
    lines: [
      "Thank you all for coming, and for making time in such a busy week.",
      "Today, I'd like to walk you through three changes to our strategy.",
      "Some of these may seem surprising at first.",
      "But I'm confident that, once you've seen the figures, they'll make sense.",
      "I'll keep it brief, and leave plenty of time for questions at the end.",
    ],
  },
  {
    id: "opinion",
    title: "Giving a balanced opinion",
    level: "C1",
    tip: "Hedging phrases like \"to some extent\" are said quickly and softly.",
    lines: [
      "To some extent, I agree that remote work has improved our lives.",
      "It saves time, and it gives people more control over their day.",
      "That said, I'm not convinced it suits everyone equally.",
      "Younger staff, in particular, can miss out on learning from colleagues.",
      "So I'd argue that a mix of both is probably the best approach.",
    ],
  },
  {
    id: "negotiation",
    title: "A difficult negotiation",
    level: "C2",
    tip: "Emphasis changes meaning. Stress exactly the words the teacher stresses.",
    lines: [
      "I appreciate the offer, but frankly, it falls short of what we discussed.",
      "We're not asking for anything unreasonable here.",
      "If you can move on the price, we'd be willing to commit to a longer contract.",
      "That way, both sides come away with something they genuinely value.",
      "Shall we take ten minutes and come back with a revised proposal?",
    ],
  },
  {
    id: "reflection",
    title: "Looking back",
    level: "C2",
    tip: "Let your voice fall at the end of each thought, and lift slightly before a contrast.",
    lines: [
      "Looking back, I'm struck by how little I understood when I first arrived.",
      "Everything that now feels routine once seemed utterly overwhelming.",
      "What made the difference wasn't talent, but sheer persistence.",
      "I made countless mistakes, and, oddly enough, I'm grateful for every one.",
      "They taught me far more than any of my successes ever did.",
    ],
  },
];

export const SLOW_RATE = 0.8;

export function findShadowPassage(id: string): ShadowPassage | undefined {
  return SHADOW_PASSAGES.find((passage) => passage.id === id);
}

export function shadowDrillId(passage: ShadowPassage): string {
  return `shadow-${passage.id}`;
}

/** How long to record after the teacher finishes a line: time to say it, plus a margin. */
export function shadowRecordMs(line: string, rate = 1): number {
  const words = line.split(/\s+/).filter(Boolean).length;
  return Math.min(Math.round((words * 550) / rate + 2500), 15_000);
}

/** Average of the learner's best score on each line tried, or null if none. */
export function passageBest(passage: ShadowPassage, best: Map<string, number>) {
  const scores = passage.lines.flatMap((line) => (best.has(line) ? [best.get(line)!] : []));
  return {
    tried: scores.length,
    average: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
  };
}

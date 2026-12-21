/**
 * Pronunciation drills: the sounds English learners most often mix up.
 *
 * Scored sentences are written so the wrong sound makes another real word
 * ("fan" / "pan"). The scorer listens with Whisper, which "fixes" a word when the
 * sentence makes the right one obvious; a real alternative word is what it can
 * catch. The word pairs are for listening and repeating, and are not scored:
 * single words are too short for Whisper to score reliably.
 */

import type { EnglishLevel } from "../auth/types";

export interface DrillSentence {
  text: string;
  level: EnglishLevel;
}

export interface Drill {
  id: string;
  title: string;
  /** The two sounds, as learners see them: "F and P". */
  sounds: string;
  summary: string;
  /** How to make the sound, step by step. */
  how: string[];
  /** Words that differ by just this sound: [target sound, the one it gets mixed with]. */
  pairs: [string, string][];
  sentences: DrillSentence[];
}

export const DRILLS: Drill[] = [
  {
    id: "f-p",
    title: "Fan or pan?",
    sounds: "F and P",
    summary: "F is a soft, long blow. P is a short pop.",
    how: [
      "For F, rest your top teeth lightly on your bottom lip.",
      "Blow air out slowly between your teeth and lip. You can make F as long as you like: ffff.",
      "For P, close both lips, then open them with a small pop of air.",
    ],
    pairs: [
      ["fan", "pan"],
      ["fast", "past"],
      ["fork", "pork"],
      ["coffee", "copy"],
      ["leaf", "leap"],
    ],
    sentences: [
      { text: "I need a new fan.", level: "A1" },
      { text: "My father drinks coffee.", level: "A1" },
      { text: "We walked fast to the park.", level: "A2" },
      { text: "Put the fork on the plate.", level: "A2" },
      { text: "My friend found a phone on the floor.", level: "B1" },
      { text: "The fifth floor has a perfect view of the forest.", level: "B2" },
    ],
  },
  {
    id: "v-b",
    title: "Very or berry?",
    sounds: "V and B",
    summary: "V buzzes through your teeth. B starts with closed lips.",
    how: [
      "For V, put your top teeth on your bottom lip, like F.",
      "Now use your voice. Touch your throat: you should feel a buzz, vvvv.",
      "For B, close both lips, then open them with your voice on.",
    ],
    pairs: [
      ["very", "berry"],
      ["vest", "best"],
      ["van", "ban"],
      ["vote", "boat"],
      ["curve", "curb"],
    ],
    sentences: [
      { text: "This is very good.", level: "A1" },
      { text: "He drives a van.", level: "A1" },
      { text: "I bought a new vest.", level: "A2" },
      { text: "We visit our families every summer.", level: "B1" },
      { text: "Everyone voted for the best idea.", level: "B1" },
      { text: "Victor visited a vineyard in November.", level: "C1" },
    ],
  },
  {
    id: "th-think",
    title: "Think, not sink",
    sounds: "TH as in think",
    summary: "A quiet TH: air between your tongue and teeth, no voice.",
    how: [
      "Put the tip of your tongue between your top and bottom teeth. A little of it can show.",
      "Blow air out gently over your tongue. Do not use your voice.",
      "Do not let your tongue tap like T, or hide behind your teeth like S.",
    ],
    pairs: [
      ["think", "sink"],
      ["three", "tree"],
      ["thin", "tin"],
      ["thank", "tank"],
      ["path", "pass"],
    ],
    sentences: [
      { text: "I have three brothers.", level: "A1" },
      { text: "Thank you for the gift.", level: "A1" },
      { text: "There are three tall trees.", level: "A2" },
      { text: "The path goes through the forest.", level: "B1" },
      { text: "I thought the theater was on Thursday.", level: "B2" },
      { text: "Both athletes thanked their enthusiastic fans.", level: "C1" },
    ],
  },
  {
    id: "th-this",
    title: "They, not day",
    sounds: "TH as in this",
    summary: "A buzzing TH: the same tongue place, with your voice on.",
    how: [
      "Put your tongue between your teeth, the same as for think.",
      "This time, use your voice. Your tongue should buzz a little.",
      "Small words like the, this, that, they and there all use this sound.",
    ],
    pairs: [
      ["they", "day"],
      ["then", "den"],
      ["those", "doze"],
      ["though", "dough"],
      ["breathe", "breeze"],
    ],
    sentences: [
      { text: "This is my brother.", level: "A1" },
      { text: "They live over there.", level: "A1" },
      { text: "My mother and father are there.", level: "A2" },
      { text: "Those are the clothes I bought.", level: "B1" },
      { text: "Breathe in, then breathe out slowly.", level: "B1" },
      { text: "Although the weather was bad, they gathered together.", level: "B2" },
    ],
  },
  {
    id: "s-sh",
    title: "Sea or she?",
    sounds: "S and SH",
    summary: "S is a thin hiss. SH is wider, with round lips.",
    how: [
      "For S, smile a little and keep your tongue close behind your top teeth: ssss.",
      "For SH, push your lips forward into a small circle and pull your tongue back a bit: shhh.",
      "SH is the sound you make to ask someone to be quiet.",
    ],
    pairs: [
      ["see", "she"],
      ["sip", "ship"],
      ["sell", "shell"],
      ["seat", "sheet"],
      ["mass", "mash"],
    ],
    sentences: [
      { text: "She is my sister.", level: "A1" },
      { text: "I wash my shirt on Sunday.", level: "A1" },
      { text: "She sells fresh fish.", level: "A2" },
      { text: "Please show me the shoes in the shop.", level: "B1" },
      { text: "She sells seashells by the seashore.", level: "B2" },
      { text: "The ship sailed slowly past the sharp rocks.", level: "C1" },
    ],
  },
  {
    id: "i-ee",
    title: "Ship or sheep?",
    sounds: "Short I and long EE",
    summary: "I in ship is short and relaxed. EE in sheep is long, with a smile.",
    how: [
      "For short I (ship, sit), keep your mouth relaxed and say it quickly.",
      "For long EE (sheep, seat), smile wide and hold the sound a little longer: eeee.",
      "Saying them the same changes the word: live and leave mean different things.",
    ],
    pairs: [
      ["ship", "sheep"],
      ["sit", "seat"],
      ["live", "leave"],
      ["fill", "feel"],
      ["hit", "heat"],
    ],
    sentences: [
      { text: "Please sit here.", level: "A1" },
      { text: "I live in a big city.", level: "A1" },
      { text: "We leave at six.", level: "A2" },
      { text: "Fill the glass with milk.", level: "A2" },
      { text: "The sheep eat green grass on the hill.", level: "B1" },
      { text: "Did you feel the heat in the kitchen this evening?", level: "B2" },
    ],
  },
  {
    id: "r-l",
    title: "Right or light?",
    sounds: "R and L",
    summary: "For L the tongue touches. For R it does not.",
    how: [
      "For L, touch the tip of your tongue to the bump behind your top teeth.",
      "For R, pull your tongue back a little so it touches nothing, and round your lips.",
      "Do not roll or tap the R: English R is smooth.",
    ],
    pairs: [
      ["right", "light"],
      ["rice", "lice"],
      ["read", "lead"],
      ["grass", "glass"],
      ["fry", "fly"],
    ],
    sentences: [
      { text: "Turn on the light.", level: "A1" },
      { text: "I eat rice every day.", level: "A1" },
      { text: "The glass is on the table.", level: "A2" },
      { text: "Please read the letter slowly.", level: "B1" },
      { text: "The red lorry rolled along the road.", level: "B2" },
      { text: "Laura really loves rural landscapes.", level: "C1" },
    ],
  },
  {
    id: "endings",
    title: "Walked, not walk",
    sounds: "Word endings: -s and -ed",
    summary: "Say the end of the word. It tells when, and how many.",
    how: [
      "Finish every word. Leaving off the end changes the meaning.",
      "-ed sounds like T after a quiet sound (walked, stopped), and like D after a voiced one (played, lived).",
      "After T or D, -ed is an extra syllable: wanted, needed.",
      "-s is a small hiss or buzz at the end: likes, works, plays.",
    ],
    pairs: [
      ["walked", "walk"],
      ["played", "play"],
      ["wanted", "want"],
      ["likes", "like"],
      ["cups", "cup"],
    ],
    sentences: [
      { text: "She likes green tea.", level: "A1" },
      { text: "They walked to the park.", level: "A1" },
      { text: "He works in a bank.", level: "A2" },
      { text: "We played games and watched films.", level: "B1" },
      { text: "The shops opened and the streets filled with people.", level: "B2" },
      { text: "She asked questions, listened carefully and wanted answers.", level: "C1" },
    ],
  },
];

export function findDrill(id: string): Drill | undefined {
  return DRILLS.find((drill) => drill.id === id);
}

/** What a score means, for its colour and label. */
export function scoreBand(score: number): "good" | "close" | "practice" {
  if (score >= 80) return "good";
  if (score >= 50) return "close";
  return "practice";
}

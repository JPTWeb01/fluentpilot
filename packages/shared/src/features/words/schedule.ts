import type { ReviewGrade, StudyWord } from "./types";

// Mirrors apps/api/src/modules/words/schedule.py, to label the review buttons.
const INTERVAL_DAYS = [0, 1, 3, 7, 16, 35, 80, 180];
const MAX_STAGE = INTERVAL_DAYS.length - 1;

/** How long until the word comes back after this grade: "10 min", "1 day", "2 weeks". */
export function waitLabel(stage: number, grade: ReviewGrade): string {
  if (grade === "again") return "10 min";
  let days: number;
  if (grade === "hard") days = Math.max(1, Math.ceil(INTERVAL_DAYS[Math.max(1, stage)] / 2));
  else days = INTERVAL_DAYS[Math.min(MAX_STAGE, stage + (grade === "good" ? 1 : 2))];
  return daysLabel(days);
}

function daysLabel(days: number): string {
  if (days < 14) return days === 1 ? "1 day" : `${days} days`;
  if (days < 60) return `${Math.round(days / 7)} weeks`;
  return `${Math.round(days / 30)} months`;
}

export function isDue(word: StudyWord, now = Date.now()): boolean {
  return new Date(word.due_at).getTime() <= now;
}

/** "Due now", "Tomorrow", "In 5 days". */
export function dueLabel(word: StudyWord, now = Date.now()): string {
  const ms = new Date(word.due_at).getTime() - now;
  if (ms <= 0) return "Due now";
  const hours = ms / 3_600_000;
  if (hours < 1) return `In ${Math.max(1, Math.round(ms / 60_000))} min`;
  if (hours < 24) return `In ${Math.round(hours)} h`;
  const days = Math.round(hours / 24);
  return days === 1 ? "Tomorrow" : `In ${days} days`;
}

/**
 * Words for the teacher to use in conversation: due words first, then the least
 * known. Learned words are left out once there are enough others.
 */
export function focusWords(words: StudyWord[], count = 8, now = Date.now()): string[] {
  const ranked = [...words].sort((a, b) => {
    const dueA = isDue(a, now) ? 0 : 1;
    const dueB = isDue(b, now) ? 0 : 1;
    return dueA - dueB || a.stage - b.stage || a.due_at.localeCompare(b.due_at);
  });
  const learning = ranked.filter((w) => !w.learned);
  const pool = learning.length >= count ? learning : ranked;
  return pool.slice(0, count).map((w) => w.word);
}

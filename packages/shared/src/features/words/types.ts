export type ReviewGrade = "again" | "hard" | "good" | "easy";

export interface StudyWord {
  id: string;
  word: string;
  meaning: string;
  example: string;
  /** A word set id, "practice" (saved from a conversation) or "own". */
  source: string;
  /** 0 = new; each stage waits longer before the next review. */
  stage: number;
  due_at: string;
  reviews: number;
  lapses: number;
  /** Remembered for two weeks or more. */
  learned: boolean;
}

export interface WordList {
  words: StudyWord[];
  due: number;
  learned: number;
}

export interface AddWordRequest {
  word: string;
  meaning: string;
  example?: string;
  source?: string;
}

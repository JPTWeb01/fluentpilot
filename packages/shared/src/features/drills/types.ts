export interface ScoreRequest {
  audio_base64: string;
  mime_type: string;
  /** The sentence read aloud. Leave out for free speech: the score is then how clearly it came through. */
  text?: string;
  /** Set for drill sentences so the score is saved; needs text. */
  drill_id?: string;
}

export interface WordResult {
  /** As written in the sentence. */
  word: string;
  /** What was heard there; null if the word was missed. */
  heard: string | null;
  score: number;
}

export interface ScoreResponse {
  score: number;
  transcript: string;
  words: WordResult[];
  /** Best score for this drill sentence so far; null when not saved. */
  best: number | null;
}

export interface SentenceProgress {
  drill_id: string;
  sentence: string;
  best: number;
  last: number;
  attempts: number;
}

export interface DrillProgress {
  sentences: SentenceProgress[];
}

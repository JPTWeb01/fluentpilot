import type { ProviderUsage } from "../voice/types";

export interface UsageRow {
  /** "chat" (text AI), "stt" (speech-to-text) or "tts" (text-to-speech). */
  kind: string;
  provider: string;
  model: string;
  /** e.g. "grammar"; empty for speech. */
  task: string;
  requests: number;
  tokens: number;
}

export interface DayUsage {
  /** Local date, YYYY-MM-DD. */
  date: string;
  rows: UsageRow[];
}

export interface UsageReport {
  /** Newest first; days[0] is today in the viewer's time zone. */
  days: DayUsage[];
  limits: Record<string, ProviderUsage>;
}

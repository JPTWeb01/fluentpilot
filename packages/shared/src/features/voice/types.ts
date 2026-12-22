import type { EnglishLevel } from "../auth/types";

export interface VoiceMessage {
  role: "user" | "assistant";
  content: string;
}

export interface VoiceTurnRequest {
  audio_base64: string;
  mime_type: string;
  history: VoiceMessage[];
  mode?: "conversation" | "interview";
  scenario?: string;
  /** Words the learner is studying, for the teacher to use. */
  focus_words?: string[];
}

export interface OpeningRequest {
  scenario: string;
  focus_words?: string[];
}

export interface OpeningResponse {
  reply_text: string;
  reply_audio_base64: string;
}

export interface SpeakResponse {
  audio_base64: string;
}

export interface LevelInfo {
  code: EnglishLevel;
  name: string;
  description: string;
}

export interface ScenarioInfo {
  id: string;
  title: string;
  description: string;
}

export interface LessonOptions {
  levels: LevelInfo[];
  scenarios: ScenarioInfo[];
}

export interface VoiceTurnResponse {
  transcript: string;
  reply_text: string;
  reply_audio_base64: string;
}

export interface RateLimitInfo {
  limit_requests: number | null;
  remaining_requests: number | null;
  reset_requests: string | null;
  limit_tokens: number | null;
  remaining_tokens: number | null;
  reset_tokens: string | null;
}

export interface ProviderUsage {
  chat: RateLimitInfo | null;
  stt: RateLimitInfo | null;
  tts: RateLimitInfo | null;
}

export interface UsageResponse {
  providers: Record<string, ProviderUsage>;
}

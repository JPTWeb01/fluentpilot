import { useMutation, useQuery } from "@tanstack/react-query";

import { apiRequest } from "../../api/client";

import type {
  LessonOptions,
  OpeningRequest,
  OpeningResponse,
  SpeakResponse,
  UsageResponse,
  VoiceTurnRequest,
  VoiceTurnResponse,
} from "./types";

export function useVoiceTurn() {
  return useMutation({
    mutationFn: (payload: VoiceTurnRequest) =>
      apiRequest<VoiceTurnResponse>("/voice/turns", { method: "POST", body: payload }),
  });
}

export function useVoiceUsage() {
  return useQuery({
    queryKey: ["voice", "usage"],
    queryFn: () => apiRequest<UsageResponse>("/voice/usage"),
  });
}

export function useLessonOptions() {
  return useQuery({
    queryKey: ["voice", "lessons"],
    queryFn: () => apiRequest<LessonOptions>("/voice/lessons"),
    staleTime: Infinity,
  });
}

export function useLessonOpening() {
  return useMutation({
    mutationFn: (payload: OpeningRequest) =>
      apiRequest<OpeningResponse>("/voice/opening", { method: "POST", body: payload }),
  });
}

export function useSpeak() {
  return useMutation({
    mutationFn: (text: string) =>
      apiRequest<SpeakResponse>("/voice/speak", { method: "POST", body: { text } }),
  });
}

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "../../api/client";
import type { EnglishLevel } from "../auth/types";

export interface WritingCorrection {
  original: string;
  corrected: string;
  explanation: string;
}

export interface WritingFeedback {
  /** Null when the teacher's reply couldn't be read as marks. */
  score: number | null;
  level: EnglishLevel | null;
  summary: string;
  corrections: WritingCorrection[];
  improved: string;
  tip: string;
}

export function useCheckWriting() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { task: string; text: string }) =>
      apiRequest<WritingFeedback>("/writing/check", { method: "POST", body: payload }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["progress", "activity"] }),
  });
}

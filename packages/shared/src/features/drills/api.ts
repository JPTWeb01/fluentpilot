import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "../../api/client";

import type { DrillProgress, ScoreRequest, ScoreResponse } from "./types";

const PROGRESS_KEY = ["drills", "progress"];

export function useScoreReading() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ScoreRequest) =>
      apiRequest<ScoreResponse>("/drills/score", { method: "POST", body: payload }),
    onSuccess: (result) => {
      if (result.best !== null) void queryClient.invalidateQueries({ queryKey: PROGRESS_KEY });
    },
  });
}

export function useDrillProgress() {
  return useQuery({
    queryKey: PROGRESS_KEY,
    queryFn: () => apiRequest<DrillProgress>("/drills/progress"),
  });
}

/** Best score for each sentence of a drill, keyed by sentence text. */
export function bestScores(progress: DrillProgress | undefined, drillId: string) {
  const best = new Map<string, number>();
  for (const s of progress?.sentences ?? []) {
    if (s.drill_id === drillId) best.set(s.sentence, s.best);
  }
  return best;
}

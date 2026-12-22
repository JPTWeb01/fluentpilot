import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "../../api/client";

import type { AddWordRequest, ReviewGrade, StudyWord, WordList } from "./types";

const WORDS_KEY = ["words"];

export function useWords() {
  return useQuery({ queryKey: WORDS_KEY, queryFn: () => apiRequest<WordList>("/words") });
}

export function useAddWords() {
  const queryClient = useQueryClient();
  return useMutation({
    // One request per word; a word already on the list keeps its progress.
    mutationFn: async (words: AddWordRequest[]) => {
      const added: StudyWord[] = [];
      for (const word of words) {
        added.push(await apiRequest<StudyWord>("/words", { method: "POST", body: word }));
      }
      return added;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: WORDS_KEY }),
  });
}

export function useReviewWord() {
  return useMutation({
    mutationFn: ({ id, grade }: { id: string; grade: ReviewGrade }) =>
      apiRequest<StudyWord>(`/words/${id}/review`, { method: "POST", body: { grade } }),
  });
}

export function useDeleteWord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest<void>(`/words/${id}`, { method: "DELETE" }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: WORDS_KEY }),
  });
}

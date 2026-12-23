import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { ClarityScore } from "./ScoredSentence";

it("shows the score and opens the word-by-word colours", () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ClarityScore
        result={{
          score: 72,
          transcript: "I went shopping",
          best: null,
          words: [
            { word: "I", heard: "i", score: 100 },
            { word: "went", heard: "went", score: 100 },
            { word: "shopping", heard: "shopping", score: 45 },
          ],
        }}
      />
    </QueryClientProvider>
  );

  const badge = screen.getByRole("button", { name: /Clear speech\s*72/ });
  expect(badge.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByText(/Heard:/)).toBeNull();

  fireEvent.click(badge);
  expect(badge.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByRole("button", { name: "Listen: shopping, score 45" })).toBeTruthy();
  expect(screen.getByText(/Heard: "I went shopping"/)).toBeTruthy();
});

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const say = vi.fn(async () => true);
const record = vi.fn();

vi.mock("@/features/lessons/useSayAloud", () => ({
  useSayAloud: () => ({ say, pending: false }),
  stopSaying: vi.fn(),
}));
vi.mock("@/components/layout/AppShell", () => ({ AppShell: ({ children }: { children: unknown }) => children }));
vi.mock("@fluentpilot/shared", async (original) => ({
  ...(await original<typeof import("@fluentpilot/shared")>()),
  useMe: () => ({ data: { english_level: "A1" } }),
  useRecordPractice: () => ({ mutate: record }),
}));

import { ListeningPage } from "./ListeningPage";

afterEach(cleanup);
beforeEach(() => {
  say.mockClear();
  record.mockClear();
});

it("checks a dictation word by word at the learner's level", () => {
  render(<ListeningPage />);
  fireEvent.click(screen.getByRole("button", { name: /Play the sentence/ }));
  expect(say).toHaveBeenCalledWith("My name is Anna and I am from Spain.", { rate: 1 });

  fireEvent.change(screen.getByLabelText("What you heard"), { target: { value: "my name is ana and I'm from spain" } });
  fireEvent.click(screen.getByRole("button", { name: "Check" }));
  expect(screen.getByText("you: ana")).toBeTruthy();
  expect(screen.getByText("88")).toBeTruthy();
  expect(record).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "Next sentence" }));
  expect(screen.getByText(/Sentence 2 of 5/)).toBeTruthy();
});

it("marks a listening quiz, shows the talk and records the practice", () => {
  render(<ListeningPage />);
  fireEvent.click(screen.getByRole("radio", { name: "Listening quiz" }));
  const check = screen.getByRole("button", { name: "Check my answers" });
  expect(check.hasAttribute("disabled")).toBe(true);

  fireEvent.click(screen.getByRole("radio", { name: "In the city centre" }));
  fireEvent.click(screen.getByRole("radio", { name: "The bedroom" }));
  fireEvent.click(screen.getByRole("radio", { name: "He walks" }));
  fireEvent.click(check);

  expect(screen.getByText(/2 of 3 right/)).toBeTruthy();
  expect(screen.getByText(/I live in a new flat in the city centre\.$/)).toBeTruthy();
  expect(record).toHaveBeenCalledWith("listening");
});

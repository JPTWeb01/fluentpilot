import type { LessonQuestion } from "@fluentpilot/shared";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { LessonQuiz } from "./LessonQuiz";

const questions: LessonQuestion[] = [
  { kind: "choice", prompt: "The milk is ___ the fridge.", options: ["in", "on"], answer: "in", why: "Inside." },
  { kind: "order", prompt: "Say it.", words: ["She", "walks", "home."], why: "Who, action, where." },
];

it("marks choice and word-order answers and shows the score", () => {
  render(<LessonQuiz questions={questions} />);

  fireEvent.click(screen.getByRole("button", { name: "on" }));
  expect(screen.getByText(/The answer is: in/)).toBeTruthy();

  for (const word of ["She", "walks", "home."]) {
    fireEvent.click(screen.getByRole("button", { name: word }));
  }
  fireEvent.click(screen.getByRole("button", { name: "Check" }));
  expect(screen.getByText("Correct!")).toBeTruthy();
  expect(screen.getByText("You got 1 of 2.")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.queryByText(/You got/)).toBeNull();
  expect(screen.queryByText("Correct!")).toBeNull();
});

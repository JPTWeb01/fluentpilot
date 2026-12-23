import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const check = vi.fn();

vi.mock("@/components/layout/AppShell", () => ({ AppShell: ({ children }: { children: unknown }) => children }));
vi.mock("@fluentpilot/shared", async (original) => ({
  ...(await original<typeof import("@fluentpilot/shared")>()),
  useCheckWriting: () => ({ mutateAsync: check, isPending: false }),
}));

import { WritingTaskPage } from "./WritingTaskPage";

function renderTask(id: string) {
  const router = createMemoryRouter(
    [
      { path: "/writing/:taskId", element: <WritingTaskPage /> },
      { path: "/writing", element: <p>task list</p> },
    ],
    { initialEntries: [`/writing/${id}`] },
  );
  render(<RouterProvider router={router} />);
}

afterEach(cleanup);
beforeEach(() => {
  check.mockReset();
  localStorage.clear();
});

it("helps write, keeps the draft and shows the teacher's marks", async () => {
  check.mockResolvedValue({
    score: 74,
    level: "A2",
    summary: "Nice start! Watch your past tenses.",
    corrections: [{ original: "I go", corrected: "I went", explanation: "Use the past for last weekend." }],
    improved: "Last weekend I went to the beach.",
    tip: "Check every verb.",
  });
  window.HTMLElement.prototype.scrollIntoView = vi.fn();
  renderTask("last-weekend");

  fireEvent.click(screen.getByRole("button", { name: "On Saturday, I…" }));
  const area = screen.getByLabelText("Your writing") as HTMLTextAreaElement;
  expect(area.value).toBe("On Saturday, I ");
  fireEvent.change(area, { target: { value: "On Saturday, I go to the beach with my sister." } });
  expect(screen.getByText(/10 words · aim for 50–90/)).toBeTruthy();
  expect(localStorage.getItem("fluentpilot:writing:last-weekend")).toContain("beach");

  fireEvent.click(screen.getByRole("button", { name: "Get feedback" }));
  expect(await screen.findByText("74")).toBeTruthy();
  expect(check).toHaveBeenCalledWith({
    task: expect.stringContaining("last weekend"),
    text: "On Saturday, I go to the beach with my sister.",
  });
  expect(screen.getByText("I went")).toBeTruthy();
  expect(screen.getByText("Last weekend I went to the beach.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Check my new version" })).toBeTruthy();
});

it("sends an unknown task back to the list", () => {
  renderTask("nope");
  expect(screen.getByText("task list")).toBeTruthy();
});

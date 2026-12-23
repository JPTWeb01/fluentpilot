import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const say = vi.fn<(text: string, options?: { rate?: number }) => Promise<boolean>>();
const score = vi.fn();
let onDone: ((audio: Blob, mime: string) => void) | undefined;
const recorder = { recording: false, start: vi.fn(async () => true), stop: vi.fn() };

vi.mock("@/features/lessons/useSayAloud", () => ({
  useSayAloud: () => ({ say, pending: false }),
  stopSaying: vi.fn(),
}));
vi.mock("@/features/voice/useRecorder", () => ({
  useRecorder: (done: (audio: Blob, mime: string) => void) => {
    onDone = done;
    return recorder;
  },
}));
vi.mock("@/features/voice/audio", () => ({ blobToBase64: async () => "QUJD" }));
vi.mock("@/components/layout/AppShell", () => ({ AppShell: ({ children }: { children: unknown }) => children }));
vi.mock("@fluentpilot/shared", async (original) => ({
  ...(await original<typeof import("@fluentpilot/shared")>()),
  useDrillProgress: () => ({ data: { sentences: [] } }),
  useScoreReading: () => ({ mutateAsync: score, isPending: false }),
}));

import { ShadowPassagePage } from "./ShadowPassagePage";

afterEach(cleanup);

beforeEach(() => {
  say.mockReset().mockResolvedValue(true);
  score.mockReset().mockImplementation(async ({ text }: { text: string }) => ({
    score: 84,
    transcript: text,
    best: 84,
    words: [{ word: "Hello!", heard: "hello", score: 84 }],
  }));
  recorder.start.mockClear();
});

it("plays a line, records right after, scores it and moves on", async () => {
  render(
    <MemoryRouter initialEntries={["/shadowing/cafe"]}>
      <Routes>
        <Route path="/shadowing/:passageId" element={<ShadowPassagePage />} />
      </Routes>
    </MemoryRouter>
  );

  fireEvent.click(screen.getByLabelText("Slower teacher"));
  fireEvent.click(screen.getByRole("button", { name: /Play, then repeat/ }));
  await waitFor(() => expect(recorder.start).toHaveBeenCalled());
  expect(say).toHaveBeenCalledWith("Hello! Can I have a coffee, please?", { rate: 0.8 });
  expect(screen.getByText(/Your turn/)).toBeTruthy();

  await act(async () => onDone!(new Blob(["x"]), "audio/webm"));
  expect(score).toHaveBeenCalledWith({
    audio_base64: "QUJD",
    mime_type: "audio/webm",
    text: "Hello! Can I have a coffee, please?",
    drill_id: "shadow-cafe",
  });
  expect(await screen.findByText(/Heard:/)).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Next line" }));
  expect(screen.getByText("A small one, with milk.")).toBeTruthy();
  expect(screen.getByText("Line 2 of 5")).toBeTruthy();
});

it("doesn't record when the audio is interrupted", async () => {
  say.mockResolvedValue(false);
  render(
    <MemoryRouter initialEntries={["/shadowing/cafe"]}>
      <Routes>
        <Route path="/shadowing/:passageId" element={<ShadowPassagePage />} />
      </Routes>
    </MemoryRouter>
  );
  fireEvent.click(screen.getByRole("button", { name: /Play, then repeat/ }));
  await waitFor(() => expect(screen.getByRole("button", { name: /Play, then repeat/ }).hasAttribute("disabled")).toBe(false));
  expect(recorder.start).not.toHaveBeenCalled();
});

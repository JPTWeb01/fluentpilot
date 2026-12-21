import { expect, it } from "vitest";

import { wordNotes } from "./wordNotes";

it("explains which words need work in plain words", () => {
  expect(
    wordNotes([
      { word: "I", heard: "i", score: 100 },
      { word: "need", heard: "need", score: 60 },
      { word: "a", heard: null, score: 0 },
      { word: "fan.", heard: "pan", score: 20 },
    ])
  ).toEqual(['"need" was not clear.', '"a" was not heard.', '"fan" sounded like "pan".']);
});

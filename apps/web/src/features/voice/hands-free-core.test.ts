import { describe, expect, it } from "vitest";

import { SpeechGate, downsample, encodeWav, rms } from "./hands-free-core";

const BLOCK = 4096 / 48_000; // ~85 ms

function feed(gate: SpeechGate, level: number, blocks: number) {
  let step = gate.push(level);
  for (let i = 1; i < blocks; i++) step = gate.push(level);
  return step;
}

describe("SpeechGate", () => {
  it("ignores quiet rooms and single clicks", () => {
    const gate = new SpeechGate(BLOCK);
    expect(feed(gate, 0.002, 20).speech).toBe(false);
    expect(gate.push(0.2).started).toBe(false); // one loud block is a click
    expect(gate.push(0.002).speech).toBe(false);
  });

  it("starts on speech and counts the silence after it", () => {
    const gate = new SpeechGate(BLOCK);
    feed(gate, 0.002, 10);
    gate.push(0.1);
    const start = gate.push(0.1);
    expect(start).toMatchObject({ speech: true, started: true });
    const quiet = feed(gate, 0.002, 24); // ~2 s
    expect(quiet.speech).toBe(false);
    expect(quiet.silent).toBeGreaterThanOrEqual(2);
  });

  it("treats a steady sound longer than 20 s as the room, not speech", () => {
    const gate = new SpeechGate(BLOCK);
    const after = feed(gate, 0.05, Math.ceil(21 / BLOCK));
    expect(after.speech).toBe(false);
  });
});

describe("audio helpers", () => {
  it("measures loudness", () => {
    expect(rms(new Float32Array([0.5, -0.5, 0.5, -0.5]))).toBeCloseTo(0.5);
    expect(rms(new Float32Array())).toBe(0);
  });

  it("downsamples 48 kHz to 16 kHz", () => {
    expect(downsample(new Float32Array(48_000), 48_000)).toHaveLength(16_000);
  });

  it("writes a valid 16 kHz mono WAV header", () => {
    const wav = encodeWav(new Float32Array([0, 1, -1]));
    const view = new DataView(wav.buffer);
    const tag = (at: number) => String.fromCharCode(...wav.slice(at, at + 4));
    expect(tag(0)).toBe("RIFF");
    expect(tag(8)).toBe("WAVE");
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint32(24, true)).toBe(16_000);
    expect(view.getUint32(40, true)).toBe(6);
    expect(view.getInt16(46, true)).toBe(0x7fff);
    expect(view.getInt16(48, true)).toBe(-0x8000);
  });
});

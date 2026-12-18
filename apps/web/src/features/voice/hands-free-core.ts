/**
 * Hands-free voice without browser APIs, so it can be unit-tested in plain Node.
 *
 * `SpeechGate` tells speech from silence by loudness, block by block, so only speech is ever
 * sent to the API. Ported from Syrion's hands-free mode (ADR-0051 amendment there), minus the
 * wake word: on a practice page the learner is already talking to FluentPilot.
 */

/** Speech is at least this loud (RMS of samples in -1..1), and well above the room's noise. */
const MIN_SPEECH = 0.015;
const ABOVE_NOISE = 3;
/** Once speaking, quieter sounds still count, so a soft syllable doesn't end the speech. */
const KEEP_SPEAKING = 0.6;
/** Blocks in a row that must be loud before speech starts: a click or a knock is not speech. */
const START_BLOCKS = 2;
/** People pause for breath: a steady sound this long is the room (a fan, music), not speech. */
const LONGEST_SPEECH = 20;

export type GateStep = {
  /** Speech is going on now. */
  speech: boolean;
  /** Speech started with this block. */
  started: boolean;
  /** How long it has been quiet since the last speech, in seconds (0 while speaking). */
  silent: number;
};

export class SpeechGate {
  private noise = 0.003;
  private loud = 0;
  private speaking = false;
  private quiet = 0;
  private spoken = 0;

  constructor(private readonly blockSeconds: number) {}

  push(level: number): GateStep {
    const threshold = Math.max(MIN_SPEECH, this.noise * ABOVE_NOISE);
    const isLoud = level >= (this.speaking ? threshold * KEEP_SPEAKING : threshold);
    // The noise level follows quieter sounds quickly and louder ones very slowly (about 40 s),
    // so a fan that starts up stops counting as speech, but a sentence doesn't.
    this.noise =
      level < this.noise
        ? Math.max(0.001, this.noise * 0.9 + level * 0.1)
        : this.noise + (level - this.noise) * 0.002;
    let started = false;
    if (isLoud) {
      this.loud += 1;
      if (!this.speaking && this.loud >= START_BLOCKS) {
        this.speaking = true;
        started = true;
      }
      if (this.speaking) {
        this.quiet = 0;
        this.spoken += this.blockSeconds;
        if (this.spoken >= LONGEST_SPEECH) {
          // Learn the steady sound as the room's noise, so it no longer counts.
          this.noise = Math.max(this.noise, level);
          this.speaking = false;
          this.loud = 0;
          this.spoken = 0;
        }
      }
    } else {
      this.loud = 0;
      this.quiet += this.blockSeconds;
      // A short gap inside a sentence is still speech; the caller decides when it has ended.
      if (this.speaking && this.quiet >= 0.3) {
        this.speaking = false;
        this.spoken = 0;
      }
    }
    return { speech: this.speaking, started, silent: this.speaking ? 0 : this.quiet };
  }

  /** Forget the speech in progress (the room's noise level is kept). */
  reset() {
    this.loud = 0;
    this.speaking = false;
    this.quiet = 0;
    this.spoken = 0;
  }
}

/** The loudness of one block of samples. */
export function rms(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (const s of samples) sum += s * s;
  return Math.sqrt(sum / samples.length);
}

export const TARGET_RATE = 16_000;

/** Averages samples down to 16 kHz, the rate speech-to-text wants; smaller to upload too. */
export function downsample(samples: Float32Array, fromRate: number): Float32Array {
  if (fromRate <= TARGET_RATE) return samples;
  const ratio = fromRate / TARGET_RATE;
  const out = new Float32Array(Math.floor(samples.length / ratio));
  for (let i = 0; i < out.length; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(samples.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    for (let j = start; j < end; j++) sum += samples[j];
    out[i] = sum / Math.max(1, end - start);
  }
  return out;
}

/** A mono 16-bit PCM WAV file of the samples. */
export function encodeWav(samples: Float32Array, rate = TARGET_RATE): Uint8Array {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  const text = (at: number, value: string) => {
    for (let i = 0; i < value.length; i++) view.setUint8(at + i, value.charCodeAt(i));
  };
  text(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true); // fmt chunk size
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true); // bytes per second
  view.setUint16(32, 2, true); // bytes per frame
  view.setUint16(34, 16, true); // bits per sample
  text(36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return bytes;
}

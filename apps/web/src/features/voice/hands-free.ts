/**
 * Hands-free practice: the learner just talks, and what they said is sent after their chosen
 * pause. The microphone is open only while hands-free is on, and it is not heard while
 * FluentPilot thinks or reads its reply aloud. Nothing is recorded continuously: the page keeps
 * the last third of a second (so the first word isn't clipped) and the speech in progress, and
 * only speech is sent to the API.
 */

import { SpeechGate, downsample, encodeWav, rms } from "./hands-free-core";

export type HandsFreeState =
  | "starting"
  | "listening" // waiting for the learner to speak
  | "hearing" // speech in progress
  | "paused"; // while FluentPilot thinks or speaks

/** Speech kept from before it was loud enough to count, so the first sound isn't lost. */
const PRE_ROLL_SECONDS = 0.35;
/** Anything shorter is a cough or a click, not something to send. */
const SHORTEST_SECONDS = 0.5;
/** A turn is sent at this length even without a pause, like a long recording. */
const LONGEST_SECONDS = 60;
const BLOCK = 4096;

export type HandsFreeEvents = {
  onState: (state: HandsFreeState) => void;
  /** A finished turn, as a 16 kHz mono WAV file. */
  onUtterance: (wav: Blob) => void;
};

export class HandsFree {
  private stream: MediaStream | null = null;
  private context: AudioContext | null = null;
  private node: AudioWorkletNode | null = null;
  private gate: SpeechGate | null = null;
  private rate = 48_000;
  private preRoll: Float32Array[] = [];
  private speech: Float32Array[] | null = null;
  private stopped = false;
  private state: HandsFreeState = "starting";

  constructor(
    private pauseSeconds: number,
    private paused: boolean,
    private readonly events: HandsFreeEvents,
  ) {}

  /** Opens the microphone. Call from a click, so the browser lets the page use sound. */
  async start() {
    this.set("starting");
    const stream = await navigator.mediaDevices.getUserMedia({
      // Echo cancellation keeps FluentPilot's own voice out, should it play while listening.
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    if (this.stopped) {
      for (const track of stream.getTracks()) track.stop();
      return;
    }
    this.stream = stream;
    try {
      const context = new AudioContext();
      this.context = context;
      await context.audioWorklet.addModule("/voice-capture.js");
      if (this.stopped) return;
      this.rate = context.sampleRate;
      this.gate = new SpeechGate(BLOCK / this.rate);
      const node = new AudioWorkletNode(context, "voice-capture", {
        numberOfInputs: 1,
        numberOfOutputs: 0,
        channelCount: 1,
        channelCountMode: "explicit",
      });
      node.port.onmessage = (event: MessageEvent<unknown>) => {
        if (event.data instanceof Float32Array) this.block(event.data);
      };
      context.createMediaStreamSource(stream).connect(node);
      this.node = node;
      this.set(this.paused ? "paused" : "listening");
    } catch (error) {
      this.stop();
      throw error;
    }
  }

  /** Turns hands-free off and releases the microphone. */
  stop() {
    this.stopped = true;
    for (const track of this.stream?.getTracks() ?? []) track.stop();
    if (this.node) {
      this.node.port.onmessage = null;
      this.node.disconnect();
    }
    void this.context?.close();
    this.stream = null;
    this.node = null;
    this.context = null;
    this.preRoll = [];
    this.speech = null;
  }

  setPauseSeconds(seconds: number) {
    this.pauseSeconds = seconds;
  }

  /** While FluentPilot thinks or speaks, the microphone is not heard. */
  setPaused(paused: boolean) {
    if (paused === this.paused) return;
    this.paused = paused;
    // Start fresh either way: half a sentence, or the tail of the reply, isn't a turn.
    this.speech = null;
    this.preRoll = [];
    this.gate?.reset();
    if (this.node) this.set(paused ? "paused" : "listening");
  }

  private set(state: HandsFreeState) {
    if (state === this.state) return;
    this.state = state;
    this.events.onState(state);
  }

  private seconds(blocks: Float32Array[]) {
    return blocks.reduce((sum, b) => sum + b.length, 0) / this.rate;
  }

  private block(samples: Float32Array) {
    if (this.stopped || !this.gate || this.paused) return;
    const step = this.gate.push(rms(samples));
    const preRoll = this.preRoll;
    this.preRoll = [...preRoll, samples];
    while (this.preRoll.length > 1 && this.seconds(this.preRoll) > PRE_ROLL_SECONDS)
      this.preRoll.shift();

    if (this.speech === null) {
      if (!step.started) return;
      this.speech = [...preRoll, samples];
      this.set("hearing");
      return;
    }
    this.speech.push(samples);
    if (step.silent >= this.pauseSeconds || this.seconds(this.speech) >= LONGEST_SECONDS) {
      this.finish(this.speech);
    }
  }

  private finish(blocks: Float32Array[]) {
    this.speech = null;
    this.gate?.reset();
    this.set("listening");
    const length = blocks.reduce((sum, b) => sum + b.length, 0);
    if (length / this.rate < SHORTEST_SECONDS) return;
    const all = new Float32Array(length);
    let at = 0;
    for (const block of blocks) {
      all.set(block, at);
      at += block.length;
    }
    const wav = encodeWav(downsample(all, this.rate));
    this.events.onUtterance(new Blob([wav.buffer as ArrayBuffer], { type: "audio/wav" }));
  }
}

/** The status line under the mic button while hands-free is on. */
export function handsFreeLabel(
  state: HandsFreeState,
  thinking: boolean,
  speaking: boolean,
  pauseSeconds: number,
): string {
  if (thinking) return "Thinking...";
  if (speaking) return "Replying... I'll listen again when I'm done";
  switch (state) {
    case "starting":
      return "Opening the microphone...";
    case "hearing":
      return `Hearing you... pause for ${pauseSeconds} s to send`;
    case "paused":
      return "Waiting...";
    case "listening":
      return "Listening. Just start talking";
  }
}

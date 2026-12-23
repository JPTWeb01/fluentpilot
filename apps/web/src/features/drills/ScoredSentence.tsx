import type { ScoreResponse } from "@fluentpilot/shared";
import { scoreBand, useScoreReading } from "@fluentpilot/shared";
import { useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";
import { toast } from "sonner";

import { SpeakButton } from "@/features/lessons/SpeakButton";
import { useSayAloud } from "@/features/lessons/useSayAloud";
import { blobToBase64 } from "@/features/voice/audio";
import { useRecorder } from "@/features/voice/useRecorder";

import { clean, wordNotes } from "./wordNotes";

const BAND_STYLES = {
  good: "border-emerald-300 bg-emerald-50 text-emerald-800",
  close: "border-amber-300 bg-amber-50 text-amber-800",
  practice: "border-red-300 bg-red-50 text-red-800",
} as const;

const BAND_MESSAGES = {
  good: "Great! That was clear.",
  close: "Close. Listen again, then repeat the yellow and red words.",
  practice: "Keep practising. Listen to the teacher, then try slowly.",
} as const;

function ScoreBadge({ score }: { score: number }) {
  return (
    <span
      className={`inline-flex h-8 min-w-12 items-center justify-center rounded-full border px-2 text-sm font-semibold ${BAND_STYLES[scoreBand(score)]}`}
    >
      {score}
    </span>
  );
}

/** The score, word colours and tips for one reading. */
export function Result({ result }: { result: ScoreResponse }) {
  const { say } = useSayAloud();
  const notes = wordNotes(result.words);

  return (
    <div className="flex flex-col gap-2 rounded-md bg-muted/50 p-3" role="status">
      <div className="flex items-center gap-2">
        <ScoreBadge score={result.score} />
        <p className="text-sm font-medium">{BAND_MESSAGES[scoreBand(result.score)]}</p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {result.words.map((w, index) => (
          <button
            key={index}
            type="button"
            onClick={() => void say(clean(w.word))}
            aria-label={`Listen: ${clean(w.word)}, score ${w.score}`}
            className={`rounded border px-2 py-0.5 text-sm ${BAND_STYLES[scoreBand(w.score)]}`}
          >
            {w.word}
          </button>
        ))}
      </div>
      {notes.length > 0 && (
        <ul className="list-disc pl-5 text-xs text-muted-foreground">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      <p className="text-xs text-muted-foreground">
        {result.transcript ? `Heard: "${result.transcript}". ` : "Nothing was heard. "}
        Tap a word to hear it.
      </p>
    </div>
  );
}

/** A sentence to read aloud: listen, record, and see the score word by word. */
export function ScoredSentence({
  text,
  drillId,
  best,
  tag,
}: {
  text: string;
  drillId?: string;
  best?: number;
  tag?: string;
}) {
  const [result, setResult] = useState<ScoreResponse | null>(null);
  const scoreReading = useScoreReading();

  const recorder = useRecorder(async (audio, mimeType) => {
    try {
      const audio_base64 = await blobToBase64(audio);
      setResult(
        await scoreReading.mutateAsync({ audio_base64, mime_type: mimeType, text, drill_id: drillId })
      );
    } catch {
      toast.error("Couldn't score that recording. Please try again.");
    }
  });

  const busy = scoreReading.isPending;

  return (
    <div className="flex flex-col gap-2 rounded-md border border-border p-3">
      <div className="flex items-start gap-2">
        <SpeakButton text={text} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{text}</p>
          <p className="text-xs text-muted-foreground">
            {tag}
            {tag && best !== undefined && " · "}
            {best !== undefined && `Your best: ${best}`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void (recorder.recording ? recorder.stop() : recorder.start())}
          disabled={busy}
          aria-label={recorder.recording ? "Stop and score" : `Record: ${text}`}
          className={`flex size-9 shrink-0 items-center justify-center rounded-full text-white transition-colors disabled:opacity-60 ${
            recorder.recording ? "bg-red-600 hover:bg-red-700" : "bg-primary hover:bg-primary/90"
          }`}
        >
          {busy ? (
            <Loader2 className="size-4 animate-spin" />
          ) : recorder.recording ? (
            <Square className="size-4" />
          ) : (
            <Mic className="size-4" />
          )}
        </button>
      </div>
      {recorder.recording && (
        <p className="text-xs text-red-700">Recording… read the sentence, then tap stop.</p>
      )}
      {result && !recorder.recording && <Result result={result} />}
    </div>
  );
}

/**
 * How clearly a spoken practice message came through: a small badge that opens
 * the word-by-word colours. Free speech has no target sentence, so this is a
 * clarity signal, not a check against the "right" words.
 */
export function ClarityScore({ result }: { result: ScoreResponse }) {
  const [open, setOpen] = useState(false);
  const band = scoreBand(result.score);

  return (
    <div className="mt-1 flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs ${BAND_STYLES[band]}`}
      >
        <span>Clear speech</span>
        <span className="font-semibold">{result.score}</span>
      </button>
      {open && (
        <div className="w-full text-left">
          <Result result={result} />
        </div>
      )}
    </div>
  );
}

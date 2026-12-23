import type { ScoreResponse, ShadowPassage } from "@fluentpilot/shared";
import {
  bestScores,
  findShadowPassage,
  scoreBand,
  SHADOW_PASSAGES,
  shadowDrillId,
  shadowRecordMs,
  SLOW_RATE,
  useDrillProgress,
  useScoreReading,
} from "@fluentpilot/shared";
import { ArrowLeft, Ear, Loader2, Mic, Play, Square, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Result } from "@/features/drills/ScoredSentence";
import { stopSaying, useSayAloud } from "@/features/lessons/useSayAloud";
import { blobToBase64 } from "@/features/voice/audio";
import { useRecorder } from "@/features/voice/useRecorder";

type Phase = "ready" | "listening" | "speaking" | "scoring" | "result";

const BAND_TEXT = { good: "text-emerald-700", close: "text-amber-700", practice: "text-red-700" } as const;

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-primary" />
      {label}
    </label>
  );
}

function Summary({ passage, results, onAgain }: { passage: ShadowPassage; results: (ScoreResponse | undefined)[]; onAgain: () => void }) {
  const scores = results.flatMap((r) => (r ? [r.score] : []));
  const average = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  const next = SHADOW_PASSAGES[SHADOW_PASSAGES.indexOf(passage) + 1];

  return (
    <div className="flex flex-col gap-4" role="status">
      <p className="text-sm">
        {average === null
          ? "Passage finished."
          : `Passage finished. Your average this time: `}
        {average !== null && <span className={`font-semibold ${BAND_TEXT[scoreBand(average)]}`}>{average}</span>}
      </p>
      <ol className="flex flex-col gap-1.5">
        {passage.lines.map((line, i) => (
          <li key={line} className="flex items-start justify-between gap-3 rounded-xl border border-border px-3 py-2 text-sm">
            <span>{line}</span>
            <span className={`shrink-0 font-semibold ${results[i] ? BAND_TEXT[scoreBand(results[i]!.score)] : "text-muted-foreground"}`}>
              {results[i]?.score ?? "–"}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">
        Tip: do the same passage again tomorrow. Shadowing works best when you repeat a passage until it feels easy.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button onClick={onAgain}>Do it again</Button>
        {next && (
          <Link
            to={`/shadowing/${next.id}`}
            className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-background px-4 text-sm font-medium hover:bg-muted"
          >
            Next: {next.title} ({next.level})
          </Link>
        )}
      </div>
    </div>
  );
}

function Session({ passage }: { passage: ShadowPassage }) {
  const drillId = shadowDrillId(passage);
  const best = bestScores(useDrillProgress().data, drillId);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [slow, setSlow] = useState(false);
  const [hideText, setHideText] = useState(false);
  const [results, setResults] = useState<(ScoreResponse | undefined)[]>([]);
  const { say } = useSayAloud();
  const scoreReading = useScoreReading();
  const mounted = useRef(true);
  const rate = slow ? SLOW_RATE : 1;
  const line = passage.lines[index] ?? "";

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stopSaying();
    };
  }, []);

  const recorder = useRecorder(async (audio, mimeType) => {
    if (!mounted.current) return;
    setPhase("scoring");
    try {
      const audio_base64 = await blobToBase64(audio);
      const result = await scoreReading.mutateAsync({ audio_base64, mime_type: mimeType, text: line, drill_id: drillId });
      setResults((previous) => {
        const copy = [...previous];
        copy[index] = result;
        return copy;
      });
      setPhase("result");
    } catch {
      toast.error("Couldn't score that recording. Please try again.");
      setPhase("ready");
    }
  }, shadowRecordMs(line, rate));

  const playAndRepeat = async () => {
    setPhase("listening");
    const ended = await say(line, { rate });
    if (!mounted.current) return;
    if (!ended) {
      setPhase("ready");
      return;
    }
    setPhase("speaking");
    if (!(await recorder.start())) setPhase("ready");
  };

  const goTo = (next: number) => {
    stopSaying();
    setIndex(next);
    setPhase("ready");
  };

  if (index >= passage.lines.length) {
    return (
      <Summary
        passage={passage}
        results={results}
        onAgain={() => {
          setResults([]);
          goTo(0);
        }}
      />
    );
  }

  const result = results[index];
  const showText = !hideText || phase === "result";
  const busy = phase === "listening" || phase === "speaking" || phase === "scoring";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <Toggle checked={slow} onChange={setSlow} label="Slower teacher" />
        <Toggle checked={hideText} onChange={setHideText} label="Hide the words (ear only)" />
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Line {index + 1} of {passage.lines.length}
          </span>
          {best.has(line) && <span>Your best: {best.get(line)}</span>}
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
          <div className="h-full bg-primary transition-all" style={{ width: `${(index / passage.lines.length) * 100}%` }} />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-background p-4">
        <p className={`text-lg font-medium ${showText ? "" : "select-none text-muted-foreground"}`} aria-live="polite">
          {showText ? line : "Words hidden. Listen carefully, then copy what you hear."}
        </p>
        <p className="mt-2 min-h-5 text-sm" role="status">
          {phase === "listening" && (
            <span className="inline-flex items-center gap-1.5 text-primary">
              <Ear className="size-4" /> Listen…
            </span>
          )}
          {phase === "speaking" && (
            <span className="inline-flex items-center gap-1.5 font-medium text-red-700">
              <Mic className="size-4" /> Your turn: say it now, just like the teacher.
            </span>
          )}
          {phase === "scoring" && (
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Scoring…
            </span>
          )}
        </p>
      </div>

      {phase === "result" && result && <Result result={result} />}

      <div className="flex flex-col gap-2 sm:flex-row">
        {phase === "speaking" ? (
          <Button onClick={recorder.stop} className="bg-red-600 hover:bg-red-700">
            <Square className="mr-2 size-4" /> I'm done
          </Button>
        ) : phase === "result" ? (
          <>
            <Button onClick={() => goTo(index + 1)}>{index + 1 < passage.lines.length ? "Next line" : "See my results"}</Button>
            <Button variant="outline" onClick={() => void playAndRepeat()}>
              <Play className="mr-2 size-4" /> Try again
            </Button>
          </>
        ) : (
          <Button onClick={() => void playAndRepeat()} disabled={busy}>
            {phase === "listening" ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Play className="mr-2 size-4" />}
            Play, then repeat
          </Button>
        )}
        <Button variant="outline" onClick={() => void say(line, { rate })} disabled={busy}>
          <Volume2 className="mr-2 size-4" /> Just listen
        </Button>
        {phase !== "result" && index + 1 < passage.lines.length && (
          <Button variant="ghost" onClick={() => goTo(index + 1)} disabled={busy}>
            Skip line
          </Button>
        )}
      </div>
    </div>
  );
}

export function ShadowPassagePage() {
  const { passageId = "" } = useParams();
  const passage = findShadowPassage(passageId);
  if (!passage) return <Navigate to="/shadowing" replace />;

  return (
    <AppShell>
      <Link to="/shadowing" className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" />
        All passages
      </Link>
      <Card>
        <CardHeader>
          <p className="text-xs text-muted-foreground">Shadowing · {passage.level}</p>
          <CardTitle>{passage.title}</CardTitle>
          <p className="text-sm text-muted-foreground">
            Press play. When the teacher stops, the microphone turns on: say the same line right away. Tip:{" "}
            {passage.tip}
          </p>
        </CardHeader>
        <CardContent>
          <Session key={passage.id} passage={passage} />
        </CardContent>
      </Card>
    </AppShell>
  );
}

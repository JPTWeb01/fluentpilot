import type { WritingFeedback, WritingTask } from "@fluentpilot/shared";
import { ApiError, countWords, findWritingTask, scoreBand, useCheckWriting, WRITING_TASKS } from "@fluentpilot/shared";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { loadDraft, saveDraft } from "@/features/writing/drafts";

const BAND_STYLES = {
  good: "border-emerald-300 bg-emerald-50 text-emerald-800",
  close: "border-amber-300 bg-amber-50 text-amber-800",
  practice: "border-red-300 bg-red-50 text-red-800",
} as const;

function Feedback({ feedback }: { feedback: WritingFeedback }) {
  return (
    <div className="flex flex-col gap-4" role="status">
      <div className="flex flex-wrap items-center gap-2">
        {feedback.score !== null && (
          <span
            className={`inline-flex h-9 min-w-12 items-center justify-center rounded-full border px-3 text-base font-semibold ${BAND_STYLES[scoreBand(feedback.score)]}`}
          >
            {feedback.score}
          </span>
        )}
        {feedback.level && (
          <span className="rounded-full border border-border px-2.5 py-1 text-xs">Writes at about {feedback.level}</span>
        )}
      </div>
      <p className="text-sm">{feedback.summary}</p>

      {feedback.corrections.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">Fix these</h3>
          <ul className="flex flex-col gap-2">
            {feedback.corrections.map((c, i) => (
              <li key={i} className="rounded-md border border-border p-3 text-sm">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-red-700 line-through">{c.original}</span>
                  <span aria-hidden>→</span>
                  <span className="sr-only">should be</span>
                  <span className="font-medium text-emerald-700">{c.corrected}</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{c.explanation}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {feedback.improved && (
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">A stronger version</h3>
          <p className="whitespace-pre-line rounded-md bg-muted/50 p-3 text-sm">{feedback.improved}</p>
          <p className="text-xs text-muted-foreground">
            Compare it with yours. Pick two or three phrases you like and use them in your next draft.
          </p>
        </section>
      )}

      {feedback.tip && (
        <p className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm">
          <span className="font-semibold">Next time: </span>
          {feedback.tip}
        </p>
      )}
    </div>
  );
}

function Editor({ task }: { task: WritingTask }) {
  const [text, setText] = useState(() => loadDraft(task.id));
  const [feedback, setFeedback] = useState<WritingFeedback | null>(null);
  const check = useCheckWriting();
  const area = useRef<HTMLTextAreaElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const words = countWords(text);
  const [min, max] = task.words;

  useEffect(() => saveDraft(task.id, text), [task.id, text]);

  const addPhrase = (phrase: string) => {
    const start = phrase.replace(/…$/, "").trimEnd();
    setText((current) => (current && !/\s$/.test(current) ? `${current} ${start} ` : `${current}${start} `));
    area.current?.focus();
  };

  const submit = async () => {
    try {
      setFeedback(await check.mutateAsync({ task: task.task, text }));
      requestAnimationFrame(() => feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (error) {
      toast.error(error instanceof ApiError && error.status === 429 ? "Too many checks. Wait a minute, then try again." : "Couldn't get feedback. Please try again.");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground">Ideas</h3>
          <ul className="mt-1 list-disc pl-5 text-sm">
            {task.ideas.map((idea) => (
              <li key={idea}>{idea}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground">Useful phrases (tap to add)</h3>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {task.phrases.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => addPhrase(phrase)}
                className="rounded-full border border-border bg-background px-2.5 py-1 text-xs hover:bg-muted"
              >
                {phrase}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <textarea
          ref={area}
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={2000}
          rows={9}
          aria-label="Your writing"
          placeholder="Start writing here…"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <p className={`text-xs ${words > 0 && (words < min || words > max) ? "text-amber-700" : "text-muted-foreground"}`}>
          {words} {words === 1 ? "word" : "words"} · aim for {min}–{max}
          {words > 0 && words < min && ". A little more, if you can."}
          {words > max && ". Try to say it more briefly."}
          {" "}Your draft is saved on this device.
        </p>
      </div>

      <Button className="self-start" onClick={() => void submit()} disabled={check.isPending || text.trim().length < 10}>
        {check.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
        {check.isPending ? "The teacher is reading…" : feedback ? "Check my new version" : "Get feedback"}
      </Button>

      <div ref={feedbackRef}>{feedback && <Feedback feedback={feedback} />}</div>
    </div>
  );
}

export function WritingTaskPage() {
  const { taskId = "" } = useParams();
  const task = findWritingTask(taskId);
  if (!task) return <Navigate to="/writing" replace />;
  const sameLevel = WRITING_TASKS.filter((t) => t.level === task.level);
  const next = sameLevel[(sameLevel.indexOf(task) + 1) % sameLevel.length];

  return (
    <AppShell>
      <div className="mb-3 flex items-center justify-between gap-3 text-sm">
        <Link to="/writing" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" />
          All tasks
        </Link>
        <Link to={`/writing/${next.id}`} className="text-primary hover:underline">
          Another {task.level} task
        </Link>
      </div>
      <Card>
        <CardHeader>
          <p className="text-xs text-muted-foreground">Writing · {task.level}</p>
          <CardTitle>{task.title}</CardTitle>
          <p className="text-sm">{task.task}</p>
        </CardHeader>
        <CardContent>
          <Editor key={task.id} task={task} />
        </CardContent>
      </Card>
    </AppShell>
  );
}

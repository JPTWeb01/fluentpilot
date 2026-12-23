import {
  currentStreak,
  dailyActivity,
  dailyPlan,
  stepComplete,
  useActivity,
  useDrillProgress,
  useLessonOptions,
  useMe,
  useWords,
  type DailyStep,
} from "@fluentpilot/shared";
import { Check, Loader2 } from "lucide-react";
import { Link } from "react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const UNITS: Record<DailyStep["id"], string> = { words: "words", sound: "sentences", talk: "turns" };

function Step({ step, number, current }: { step: DailyStep; number: number; current: boolean }) {
  const complete = stepComplete(step);
  return (
    <li
      className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${
        current ? "border-primary/40 bg-primary-soft/60" : "border-border/70 bg-card"
      }`}
    >
      <span
        className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
          complete ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
        }`}
        aria-hidden
      >
        {complete ? <Check className="size-4" /> : number}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">
          {step.title}
          {complete && <span className="sr-only"> (done)</span>}
        </p>
        <p className="text-xs text-muted-foreground">{step.detail}</p>
        {step.goal > 1 && (
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden>
              <div
                className={`h-full ${complete ? "bg-sun" : "bg-primary"}`}
                style={{ width: `${(step.done / step.goal) * 100}%` }}
              />
            </div>
            <span className="shrink-0 text-xs text-muted-foreground">
              {step.done} of {step.goal} {UNITS[step.id]}
            </span>
          </div>
        )}
      </div>
      <Link
        to={step.to}
        className={`inline-flex h-9 shrink-0 items-center justify-center rounded-full px-4 text-sm font-medium transition-colors ${
          current
            ? "bg-primary text-primary-foreground shadow-button hover:bg-primary/90"
            : "border border-input bg-card hover:bg-accent hover:text-accent-foreground"
        }`}
      >
        {complete ? (step.goal > 0 ? "Do more" : "Open") : step.done > 0 ? "Continue" : "Start"}
      </Link>
    </li>
  );
}

export function TodayPage() {
  const activity = useActivity(30);
  const words = useWords();
  const drills = useDrillProgress();
  const { data: user } = useMe(true);
  const { data: options } = useLessonOptions();

  if (activity.isLoading || words.isLoading || drills.isLoading) {
    return (
      <AppShell>
        <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />
      </AppShell>
    );
  }

  const days = dailyActivity(activity.data?.items ?? [], 30);
  const streak = currentStreak(days);
  const steps = dailyPlan({
    level: user?.english_level ?? null,
    words: words.data?.words ?? [],
    drills: drills.data,
    today: days[days.length - 1],
    scenarioTitle: (id) => options?.scenarios.find((s) => s.id === id)?.title,
  });
  const doneCount = steps.filter(stepComplete).length;
  const currentIndex = steps.findIndex((s) => !stepComplete(s));

  return (
    <AppShell>
      <Card>
        <CardHeader>
          <CardTitle>Today's lesson</CardTitle>
          <p className="text-sm text-muted-foreground">
            About 15 minutes, built from what you need most. {doneCount} of {steps.length} done
            {streak > 0 && ` · ${streak} ${streak === 1 ? "day" : "days"} in a row`}.
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {currentIndex === -1 && (
            <p className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800" role="status">
              Well done, today's lesson is finished! Come back tomorrow to keep your streak going. You can still do
              more of any step.
            </p>
          )}
          {!user?.english_level && (
            <Link to="/placement" className="text-sm text-primary hover:underline">
              Take the level test first, so the lesson fits your level.
            </Link>
          )}
          <ol className="flex flex-col gap-3">
            {steps.map((step, index) => (
              <Step key={step.id} step={step} number={index + 1} current={index === currentIndex} />
            ))}
          </ol>
        </CardContent>
      </Card>
    </AppShell>
  );
}

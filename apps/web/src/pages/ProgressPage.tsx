import {
  bestScores,
  currentStreak,
  dailyActivity,
  DRILLS,
  scoreBand,
  useActivity,
  useDrillProgress,
  useLessonOptions,
  useMe,
  useWords,
} from "@fluentpilot/shared";
import { Loader2 } from "lucide-react";
import { Link } from "react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PracticeCalendar } from "@/features/progress/PracticeCalendar";
import { ScoreChart } from "@/features/progress/ScoreChart";

const BAND_TEXT = { good: "text-emerald-700", close: "text-amber-700", practice: "text-red-700" } as const;

function Stat({ value, label, to }: { value: string | number; label: string; to?: string }) {
  const body = (
    <>
      <span className="block text-2xl font-semibold">{value}</span>
      <span className="block text-xs text-muted-foreground">{label}</span>
    </>
  );
  const className = "rounded-md border border-border bg-background px-3 py-2.5 text-center";
  return to ? (
    <Link to={to} className={`${className} transition-colors hover:bg-muted`}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

export function ProgressPage() {
  const activity = useActivity(90);
  const { data: drills } = useDrillProgress();
  const { data: words } = useWords();
  const { data: user } = useMe(true);
  const { data: options } = useLessonOptions();

  if (activity.isLoading) {
    return (
      <AppShell>
        <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />
      </AppShell>
    );
  }

  const days = dailyActivity(activity.data?.items ?? [], 84);
  const streak = currentStreak(days);
  const lastWeek = days.slice(-7).flatMap((d) => (d.score === null ? [] : Array<number>(d.readings).fill(d.score)));
  const weekScore = lastWeek.length ? Math.round(lastWeek.reduce((a, b) => a + b, 0) / lastWeek.length) : null;
  const level = user?.english_level ?? null;
  const levelName = options?.levels.find((l) => l.code === level)?.name;

  const sounds = DRILLS.map((drill) => {
    const scores = bestScores(drills, drill.id);
    const best = drill.sentences.flatMap((s) => (scores.has(s.text) ? [scores.get(s.text)!] : []));
    return {
      drill,
      tried: best.length,
      average: best.length ? Math.round(best.reduce((a, b) => a + b, 0) / best.length) : null,
    };
  });
  const tried = sounds.filter((s) => s.average !== null).sort((a, b) => a.average! - b.average!);
  const untried = sounds.filter((s) => s.average === null);
  const next = tried.find((s) => s.average! < 80) ?? untried[0] ?? tried[0];

  return (
    <AppShell>
      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Your progress</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat value={streak} label={streak === 1 ? "day in a row" : "days in a row"} />
            <Stat value={words?.learned ?? 0} label="words learned" to="/words" />
            <Stat value={weekScore ?? "–"} label="pronunciation, last 7 days" to="/sounds" />
            <Stat value={level ?? "?"} label={levelName ? `level (${levelName})` : "take the level test"} to="/placement" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pronunciation score</CardTitle>
            <p className="text-sm text-muted-foreground">Your average score each day.</p>
          </CardHeader>
          <CardContent>
            <ScoreChart days={days} />
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Practice days</CardTitle>
              <p className="text-sm text-muted-foreground">
                Talking with the teacher, reading aloud and reviewing words all count. A little every day
                works better than a lot once a week.
              </p>
            </CardHeader>
            <CardContent>
              <PracticeCalendar days={days} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sounds</CardTitle>
              <p className="text-sm text-muted-foreground">Your average best score for each sound, weakest first.</p>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {next && (
                <Link
                  to={`/sounds/${next.drill.id}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm transition-colors hover:bg-primary/10"
                >
                  <span>
                    Practise next: <span className="font-medium">{next.drill.sounds}</span>
                  </span>
                  <span className="shrink-0 font-medium text-primary">Go</span>
                </Link>
              )}
              <ul className="flex flex-col divide-y divide-border text-sm">
                {[...tried, ...untried].map(({ drill, tried: count, average }) => (
                  <li key={drill.id} className="flex items-center justify-between gap-3 py-1.5">
                    <Link to={`/sounds/${drill.id}`} className="hover:underline">
                      {drill.sounds}
                    </Link>
                    <span className="text-xs text-muted-foreground">
                      {average === null ? (
                        "Not tried"
                      ) : (
                        <>
                          <span className={`font-semibold ${BAND_TEXT[scoreBand(average)]}`}>{average}</span> ·{" "}
                          {count} of {drill.sentences.length}
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

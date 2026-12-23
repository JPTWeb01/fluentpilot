import {
  currentStreak,
  dailyActivity,
  dailyPlan,
  stepComplete,
  useActivity,
  useDrillProgress,
  useMe,
  useWords,
} from "@fluentpilot/shared";
import { ArrowRight, BookOpenText, Check, Flame, Gauge, Target } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

import { ActivityTile } from "@/components/ActivityTile";
import { AppShell } from "@/components/layout/AppShell";
import { ACTIVITIES } from "@/lib/activities";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

function greeting(now: Date) {
  const hour = now.getHours();
  if (hour < 5) return "Up late";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function Stat({ icon, value, label, to, tone }: { icon: ReactNode; value: ReactNode; label: string; to: string; tone: string }) {
  return (
    <Link
      to={to}
      className="flex flex-col items-start gap-2.5 rounded-2xl border border-border/70 bg-card p-3.5 shadow-card transition-shadow hover:shadow-lift sm:flex-row sm:items-center sm:gap-3 sm:p-4"
    >
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", tone)}>{icon}</span>
      <span className="min-w-0">
        <span className="block font-display text-2xl font-semibold leading-none">{value}</span>
        <span className="mt-1 block text-xs leading-snug text-muted-foreground sm:text-sm">{label}</span>
      </span>
    </Link>
  );
}

export function DashboardPage() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const { data: user, isLoading } = useMe(!!accessToken);
  const words = useWords().data;
  const wordsDue = words?.due ?? 0;
  const drills = useDrillProgress().data;
  const activity = useActivity(30).data?.items ?? [];
  const days = dailyActivity(activity, 30);
  const streak = currentStreak(days);
  const plan = dailyPlan({
    level: user?.english_level ?? null,
    words: words?.words ?? [],
    drills,
    today: days[days.length - 1],
  });
  const planDone = plan.filter(stepComplete).length;
  const finished = planDone === plan.length;
  const lastScore = [...activity].reverse().find((item) => item.score !== null)?.score ?? null;
  const now = new Date();
  const firstName = user?.full_name?.trim().split(/\s+/)[0];

  return (
    <AppShell>
      <header className="mb-6 sm:mb-8">
        <p className="text-sm font-medium text-muted-foreground">
          {now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {greeting(now)}
          {firstName ? `, ${firstName}` : ""}.
        </h1>
        <p className="mt-1.5 text-[15px] text-muted-foreground">
          {streak > 1
            ? `${streak} days in a row. Keep the streak alive!`
            : finished
              ? "You've finished today's lesson. Nice work."
              : "A few minutes of speaking today makes a real difference."}
        </p>
      </header>

      {!isLoading && !user?.english_level && (
        <Link
          to="/placement"
          className="mb-5 flex items-center gap-3 rounded-2xl border border-sun/40 bg-sun-soft p-4 transition-colors hover:border-sun"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sun text-amber-950">
            <Gauge className="size-5" />
          </span>
          <span className="min-w-0 flex-1 text-sm">
            <span className="block font-semibold text-amber-950">New here? Take the 3-minute level test</span>
            <span className="block text-amber-900/80">So the teacher speaks at the right level for you.</span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-amber-900" />
        </Link>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <section
          aria-labelledby="today-title"
          className="relative overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground shadow-lift sm:p-7 lg:col-span-2"
        >
          <div aria-hidden className="absolute -right-16 -top-20 size-64 rounded-full bg-white/[0.06]" />
          <div aria-hidden className="absolute -bottom-24 right-24 size-48 rounded-full bg-sun/20" />
          <div className="relative">
            <p className="text-sm font-medium text-primary-foreground/75">Today's lesson · about 15 minutes</p>
            <h2 id="today-title" className="mt-1 font-display text-2xl font-semibold sm:text-3xl">
              {finished ? "All done for today" : `${planDone} of ${plan.length} done`}
            </h2>
            <ol className="mt-5 flex flex-col gap-2.5">
              {plan.map((step) => {
                const complete = stepComplete(step);
                return (
                  <li key={step.id} className="flex items-center gap-3 text-sm">
                    <span
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-full border",
                        complete ? "border-sun bg-sun text-amber-950" : "border-white/35",
                      )}
                    >
                      {complete && <Check className="size-3.5" strokeWidth={3} />}
                    </span>
                    <span className={cn("min-w-0 truncate", complete && "text-primary-foreground/70 line-through decoration-white/40")}>
                      {step.title}
                    </span>
                    {complete && <span className="sr-only">(done)</span>}
                  </li>
                );
              })}
            </ol>
            <Link
              to="/today"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-primary shadow-sm transition-transform hover:translate-x-0.5"
            >
              {finished ? "Open today's lesson" : planDone ? "Continue the lesson" : "Start today's lesson"}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        <div className="grid grid-cols-3 gap-3 lg:grid-cols-1 lg:gap-4">
          <Stat
            to="/progress"
            tone="bg-sun-soft text-amber-700"
            icon={<Flame className="size-5" />}
            value={streak}
            label="day streak"
          />
          <Stat
            to={wordsDue ? "/words/review" : "/words"}
            tone="bg-primary-soft text-primary"
            icon={<BookOpenText className="size-5" />}
            value={wordsDue}
            label={wordsDue === 1 ? "word to review" : "words to review"}
          />
          <Stat
            to="/progress"
            tone="bg-rose-100 text-rose-700"
            icon={<Target className="size-5" />}
            value={lastScore ?? "–"}
            label="last score"
          />
        </div>
      </div>

      <section aria-labelledby="more-title" className="mt-10">
        <h2 id="more-title" className="font-display text-xl font-semibold">
          Practise something else
        </h2>
        <ul className="mt-4 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
          {[
            ACTIVITIES.practice,
            ACTIVITIES.sounds,
            ACTIVITIES.words,
            ACTIVITIES.shadowing,
            ACTIVITIES.listening,
            ACTIVITIES.writing,
            ACTIVITIES.interview,
            ACTIVITIES.progress,
          ].map((activity) => (
            <li key={activity.to}>
              <ActivityTile
                activity={activity}
                note={activity === ACTIVITIES.words && wordsDue ? `${wordsDue} due` : undefined}
              />
            </li>
          ))}
        </ul>
      </section>
    </AppShell>
  );
}

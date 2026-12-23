import { currentStreak, dailyActivity, useActivity, useMe, useWords } from "@fluentpilot/shared";
import { Link } from "react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthStore } from "@/stores/auth-store";

export function DashboardPage() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const { data: user, isLoading } = useMe(!!accessToken);
  const wordsDue = useWords().data?.due ?? 0;
  const activity = useActivity(30).data?.items ?? [];
  const streak = currentStreak(dailyActivity(activity, 30));
  const lastScore = [...activity].reverse().find((item) => item.score !== null)?.score ?? null;

  return (
    <AppShell>
      <Card>
        <CardHeader>
          <CardTitle>Welcome{user?.full_name ? `, ${user.full_name}` : ""}</CardTitle>
          <CardDescription className="break-words">
            {isLoading ? "Loading your profile..." : `Signed in as ${user?.email}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground">
          <p>Ready to practice speaking English out loud?</p>
          {!isLoading && !user?.english_level && (
            <Link
              to="/placement"
              className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-foreground transition-colors hover:bg-primary/10"
            >
              New here? <span className="font-medium text-primary">Take the 3-minute level test</span> so the
              teacher speaks at the right level for you.
            </Link>
          )}
          {(streak > 0 || lastScore !== null || wordsDue > 0) && (
            <Link to="/progress" className="flex flex-wrap gap-x-4 gap-y-1 text-foreground hover:underline">
              <span>
                <span className="font-semibold">{streak}</span> {streak === 1 ? "day" : "days"} in a row
              </span>
              <span>
                <span className="font-semibold">{wordsDue}</span> {wordsDue === 1 ? "word" : "words"} to review
              </span>
              {lastScore !== null && (
                <span>
                  Last score <span className="font-semibold">{lastScore}</span>
                </span>
              )}
            </Link>
          )}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Link
              to="/practice"
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
            >
              Start practicing
            </Link>
            <Link
              to="/learn"
              className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Learn the basics
            </Link>
            <Link
              to="/sounds"
              className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Pronunciation score
            </Link>
            <Link
              to="/words"
              className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              {wordsDue ? `Review words (${wordsDue})` : "Vocabulary"}
            </Link>
            <Link
              to="/interview"
              className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Try a mock interview
            </Link>
            <Link
              to="/progress"
              className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              My progress
            </Link>
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}

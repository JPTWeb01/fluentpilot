import { useMe, useWords } from "@fluentpilot/shared";
import { Link } from "react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthStore } from "@/stores/auth-store";

export function DashboardPage() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const { data: user, isLoading } = useMe(!!accessToken);
  const wordsDue = useWords().data?.due ?? 0;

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
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}

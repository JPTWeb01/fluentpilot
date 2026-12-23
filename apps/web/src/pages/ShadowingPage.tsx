import { bestScores, passageBest, SHADOW_PASSAGES, shadowDrillId, useDrillProgress, useMe } from "@fluentpilot/shared";
import { Link } from "react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

export function ShadowingPage() {
  const { data: progress } = useDrillProgress();
  const { data: user } = useMe(true);

  return (
    <AppShell>
      <Card>
        <CardHeader>
          <CardTitle>Shadowing</CardTitle>
          <p className="text-sm text-muted-foreground">
            Hear a line, then say it straight after the teacher, copying the speed, the stress and the melody.
            It trains your mouth and your ear together, and is one of the fastest ways to sound natural. Each
            line gets a score.
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {LEVELS.map((level) => (
            <section key={level} className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold">
                {level}
                {user?.english_level === level && (
                  <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    Your level
                  </span>
                )}
              </h2>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SHADOW_PASSAGES.filter((p) => p.level === level).map((passage) => {
                  const { tried, average } = passageBest(passage, bestScores(progress, shadowDrillId(passage)));
                  return (
                    <li key={passage.id}>
                      <Link
                        to={`/shadowing/${passage.id}`}
                        className="flex h-full items-start justify-between gap-3 rounded-md border border-border bg-background px-3 py-2.5 transition-colors hover:bg-muted"
                      >
                        <span className="min-w-0">
                          <span className="block text-sm font-medium">{passage.title}</span>
                          <span className="block truncate text-xs text-muted-foreground">{passage.lines[0]}</span>
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {average === null ? `${passage.lines.length} lines` : `Best ${average} · ${tried}/${passage.lines.length}`}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </CardContent>
      </Card>
    </AppShell>
  );
}

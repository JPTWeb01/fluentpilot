import type { EnglishLevel } from "@fluentpilot/shared";
import { useMe, WRITING_TASKS } from "@fluentpilot/shared";
import { Link } from "react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { hasDraft } from "@/features/writing/drafts";

const LEVELS: EnglishLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export function WritingPage() {
  const { data: user } = useMe(true);

  return (
    <AppShell>
      <Card>
        <CardHeader>
          <CardTitle>Writing</CardTitle>
          <p className="text-sm text-muted-foreground">
            Pick a task and write a few sentences. The teacher marks it for your level, explains each mistake simply,
            and shows a stronger version you can learn from. Then fix it and check again.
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
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {WRITING_TASKS.filter((t) => t.level === level).map((task) => (
                  <li key={task.id}>
                    <Link
                      to={`/writing/${task.id}`}
                      className="flex h-full flex-col rounded-xl border border-border bg-background px-3 py-2.5 transition-colors hover:bg-muted"
                    >
                      <span className="text-sm font-medium">{task.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {task.words[0]}–{task.words[1]} words{hasDraft(task.id) && " · draft saved"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </CardContent>
      </Card>
    </AppShell>
  );
}

import { COURSES } from "@fluentpilot/shared";
import { Link } from "react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function LearnPage() {
  return (
    <AppShell>
      <div className="flex flex-col gap-4">
        {COURSES.map((course) => (
          <Card key={course.id}>
            <CardHeader>
              <CardTitle>{course.title}</CardTitle>
              <p className="text-sm text-muted-foreground">{course.description}</p>
            </CardHeader>
            <CardContent>
              <ol className="grid gap-2 sm:grid-cols-2">
                {course.lessons.map((lesson, index) => (
                  <li key={lesson.id}>
                    <Link
                      to={`/learn/${lesson.id}`}
                      className="flex h-full gap-3 rounded-md border border-border bg-background px-3 py-2.5 transition-colors hover:bg-muted"
                    >
                      <span className="text-sm font-semibold text-muted-foreground">{index + 1}</span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{lesson.title}</span>
                        <span className="block text-xs text-muted-foreground">{lesson.summary}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}

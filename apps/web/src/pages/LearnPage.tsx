import { COURSES } from "@fluentpilot/shared";
import { Link } from "react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function LearnPage() {
  return (
    <AppShell>
      <div className="flex flex-col gap-4">
        <Link
          to="/today"
          className="flex items-center justify-between gap-3 rounded-lg bg-primary px-4 py-3 text-primary-foreground transition-colors hover:opacity-90"
        >
          <span className="min-w-0">
            <span className="block text-sm font-semibold">Today's lesson</span>
            <span className="block text-xs opacity-90">
              About 15 minutes: review words, practise a sound, then talk with the teacher.
            </span>
          </span>
          <span className="shrink-0 text-sm font-medium">Start</span>
        </Link>
        <Link
          to="/placement"
          className="flex items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 transition-colors hover:bg-primary/10"
        >
          <span className="min-w-0">
            <span className="block text-sm font-semibold">Find your level</span>
            <span className="block text-xs text-muted-foreground">
              A short test, from beginner to advanced. The teacher then speaks at your level.
            </span>
          </span>
          <span className="shrink-0 text-sm font-medium text-primary">Start</span>
        </Link>
        <Link
          to="/sounds"
          className="flex items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 transition-colors hover:bg-primary/10"
        >
          <span className="min-w-0">
            <span className="block text-sm font-semibold">Pronunciation drills</span>
            <span className="block text-xs text-muted-foreground">
              Practise hard sounds like TH, V, R and L, and get a score for each sentence.
            </span>
          </span>
          <span className="shrink-0 text-sm font-medium text-primary">Start</span>
        </Link>
        <Link
          to="/shadowing"
          className="flex items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 transition-colors hover:bg-primary/10"
        >
          <span className="min-w-0">
            <span className="block text-sm font-semibold">Shadowing</span>
            <span className="block text-xs text-muted-foreground">
              Hear a line, then say it right after the teacher to copy natural speed and melody.
            </span>
          </span>
          <span className="shrink-0 text-sm font-medium text-primary">Start</span>
        </Link>
        <Link
          to="/listening"
          className="flex items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 transition-colors hover:bg-primary/10"
        >
          <span className="min-w-0">
            <span className="block text-sm font-semibold">Listening</span>
            <span className="block text-xs text-muted-foreground">
              Dictation and short talks with questions, to understand fast, natural English.
            </span>
          </span>
          <span className="shrink-0 text-sm font-medium text-primary">Start</span>
        </Link>
        <Link
          to="/writing"
          className="flex items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 transition-colors hover:bg-primary/10"
        >
          <span className="min-w-0">
            <span className="block text-sm font-semibold">Writing</span>
            <span className="block text-xs text-muted-foreground">
              Write for a task and get marked: mistakes explained simply, plus a stronger version.
            </span>
          </span>
          <span className="shrink-0 text-sm font-medium text-primary">Start</span>
        </Link>
        <Link
          to="/words"
          className="flex items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 transition-colors hover:bg-primary/10"
        >
          <span className="min-w-0">
            <span className="block text-sm font-semibold">Vocabulary</span>
            <span className="block text-xs text-muted-foreground">
              Learn useful words by topic and review them at the right time, so you remember them.
            </span>
          </span>
          <span className="shrink-0 text-sm font-medium text-primary">Start</span>
        </Link>
        <Link
          to="/progress"
          className="flex items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 transition-colors hover:bg-primary/10"
        >
          <span className="min-w-0">
            <span className="block text-sm font-semibold">Your progress</span>
            <span className="block text-xs text-muted-foreground">
              Your practice streak, pronunciation scores over time, and the sounds to work on next.
            </span>
          </span>
          <span className="shrink-0 text-sm font-medium text-primary">Start</span>
        </Link>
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

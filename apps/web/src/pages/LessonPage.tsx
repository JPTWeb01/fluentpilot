import { findLesson } from "@fluentpilot/shared";
import type { PropsWithChildren } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, Navigate, useParams } from "react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LessonQuiz } from "@/features/lessons/LessonQuiz";
import { SpeakButton } from "@/features/lessons/SpeakButton";

function Section({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function LessonPage() {
  const { lessonId = "" } = useParams();
  const found = findLesson(lessonId);
  if (!found) return <Navigate to="/learn" replace />;

  const { course, lesson, next } = found;

  return (
    <AppShell>
      <Link
        to="/learn"
        className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        All lessons
      </Link>
      {/* Keyed so the quiz starts fresh when moving to the next lesson. */}
      <Card key={lesson.id}>
        <CardHeader>
          <p className="text-xs text-muted-foreground">{course.title}</p>
          <CardTitle>{lesson.title}</CardTitle>
          <p className="text-sm text-muted-foreground">{lesson.summary}</p>
        </CardHeader>
        <CardContent className="flex flex-col gap-8">
          <Section title="The easy rule">
            <ul className="list-disc space-y-1.5 pl-5 text-sm">
              {lesson.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
            <p className="rounded-xl bg-primary/10 px-3 py-2 text-sm">
              <span className="font-medium">Tip:</span> {lesson.trick}
            </p>
          </Section>

          <Section title="Listen and repeat out loud">
            <ul className="space-y-3">
              {lesson.examples.map((example) => (
                <li key={example.text} className="flex items-center gap-3">
                  <SpeakButton text={example.text} />
                  <span className="min-w-0 text-sm">
                    <span className="block font-medium">{example.text}</span>
                    {example.note && (
                      <span className="block text-xs text-muted-foreground">{example.note}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Common mistakes">
            <ul className="space-y-3">
              {lesson.mistakes.map((mistake) => (
                <li key={mistake.wrong} className="flex items-center gap-3">
                  <SpeakButton text={mistake.right} />
                  <span className="min-w-0 text-sm">
                    <span className="block text-muted-foreground">
                      <span className="sr-only">Wrong: </span>
                      <del>{mistake.wrong}</del>
                    </span>
                    <span className="block font-medium">
                      <span className="sr-only">Right: </span>
                      {mistake.right}
                    </span>
                    <span className="block text-xs text-muted-foreground">{mistake.why}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Quick quiz">
            <LessonQuiz questions={lesson.quiz} />
          </Section>

          <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row">
            <Link
              to={`/practice?scenario=${course.scenario}`}
              className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-button hover:bg-primary/90"
            >
              Practise speaking with the teacher
            </Link>
            {next && (
              <Link
                to={`/learn/${next.id}`}
                onClick={() => window.scrollTo(0, 0)}
                className="inline-flex min-h-10 items-center justify-center rounded-full border border-border bg-background px-4 py-2 text-center text-sm font-medium hover:bg-muted"
              >
                Next: {next.title}
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}

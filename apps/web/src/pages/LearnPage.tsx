import { COURSES } from "@fluentpilot/shared";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { Link } from "react-router";

import { ActivityTile } from "@/components/ActivityTile";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { ACTIVITIES } from "@/lib/activities";

const SKILLS = [
  ACTIVITIES.sounds,
  ACTIVITIES.shadowing,
  ACTIVITIES.listening,
  ACTIVITIES.writing,
  ACTIVITIES.words,
  ACTIVITIES.placement,
];

export function LearnPage() {
  return (
    <AppShell>
      <PageHeader
        title="Learn"
        description="Short lessons that explain English simply, and practice for every skill: speaking, listening and writing."
      />

      <Link
        to="/today"
        className="group flex items-center gap-4 rounded-3xl bg-primary p-5 text-primary-foreground shadow-lift transition-transform hover:-translate-y-0.5 sm:p-6"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/15">
          <CalendarCheck className="size-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-semibold sm:text-xl">Today's lesson</span>
          <span className="block text-sm text-primary-foreground/80">
            About 15 minutes: review words, practise a sound, then talk with the teacher.
          </span>
        </span>
        <span className="hidden h-10 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-primary sm:inline-flex">
          Start <ArrowRight className="size-4" />
        </span>
        <ArrowRight className="size-5 shrink-0 sm:hidden" />
      </Link>

      <section aria-labelledby="skills-title" className="mt-10">
        <h2 id="skills-title" className="font-display text-xl font-semibold">
          Practise a skill
        </h2>
        <ul className="mt-4 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3">
          {SKILLS.map((activity) => (
            <li key={activity.to}>
              <ActivityTile activity={activity} />
            </li>
          ))}
        </ul>
      </section>

      {COURSES.map((course) => (
        <section key={course.id} aria-labelledby={`course-${course.id}`} className="mt-10">
          <h2 id={`course-${course.id}`} className="font-display text-xl font-semibold">
            {course.title}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{course.description}</p>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2">
            {course.lessons.map((lesson, index) => (
              <li key={lesson.id}>
                <Link
                  to={`/learn/${lesson.id}`}
                  className="group flex h-full items-start gap-3.5 rounded-2xl border border-border/70 bg-card p-4 shadow-card transition-[box-shadow,border-color] hover:border-input hover:shadow-lift"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted font-display text-sm font-semibold text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    {index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{lesson.title}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{lesson.summary}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </AppShell>
  );
}

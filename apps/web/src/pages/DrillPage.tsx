import { bestScores, DRILLS, findDrill, useDrillProgress, useMe } from "@fluentpilot/shared";
import type { PropsWithChildren } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, Navigate, useParams } from "react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoredSentence } from "@/features/drills/ScoredSentence";
import { SpeakButton } from "@/features/lessons/SpeakButton";

function Section({ title, hint, children }: PropsWithChildren<{ title: string; hint?: string }>) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

export function DrillPage() {
  const { drillId = "" } = useParams();
  const { data: user } = useMe(true);
  const { data: progress } = useDrillProgress();
  const drill = findDrill(drillId);
  if (!drill) return <Navigate to="/sounds" replace />;

  const best = bestScores(progress, drill.id);
  const next = DRILLS[DRILLS.indexOf(drill) + 1];
  const level = user?.english_level;

  return (
    <AppShell>
      <Link
        to="/sounds"
        className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        All sounds
      </Link>
      <Card key={drill.id}>
        <CardHeader>
          <p className="text-xs text-muted-foreground">{drill.sounds}</p>
          <CardTitle>{drill.title}</CardTitle>
          <p className="text-sm text-muted-foreground">{drill.summary}</p>
        </CardHeader>
        <CardContent className="flex flex-col gap-8">
          <Section title="How to say it">
            <ol className="list-decimal space-y-1.5 pl-5 text-sm">
              {drill.how.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </Section>

          <Section
            title="Listen and compare"
            hint="Play each pair and hear the difference. Then say both out loud."
          >
            <ul className="grid gap-2 sm:grid-cols-2">
              {drill.pairs.map(([target, other]) => (
                <li
                  key={target}
                  className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm"
                >
                  <SpeakButton text={target} />
                  <span className="font-medium">{target}</span>
                  <span className="px-1 text-muted-foreground">or</span>
                  <SpeakButton text={other} />
                  <span>{other}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section
            title="Read aloud and get a score"
            hint="Listen first. Then tap the microphone, read the sentence, and tap stop. Easy ones come first."
          >
            <div className="flex flex-col gap-2">
              {drill.sentences.map((sentence) => (
                <ScoredSentence
                  key={sentence.text}
                  text={sentence.text}
                  drillId={drill.id}
                  best={best.get(sentence.text)}
                  tag={sentence.level === level ? `${sentence.level} · your level` : sentence.level}
                />
              ))}
            </div>
          </Section>

          {next && (
            <div className="border-t border-border pt-4">
              <Link
                to={`/sounds/${next.id}`}
                onClick={() => window.scrollTo(0, 0)}
                className="inline-flex min-h-10 items-center justify-center rounded-full border border-border bg-background px-4 py-2 text-center text-sm font-medium hover:bg-muted"
              >
                Next: {next.sounds}
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}

import { bestScores, DRILLS, scoreBand, useDrillProgress } from "@fluentpilot/shared";
import { useState, type FormEvent } from "react";
import { Link } from "react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScoredSentence } from "@/features/drills/ScoredSentence";

const BAND_TEXT = {
  good: "text-emerald-700",
  close: "text-amber-700",
  practice: "text-red-700",
} as const;

function OwnSentence() {
  const [draft, setDraft] = useState("");
  const [text, setText] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setText(draft.trim());
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your own sentence</CardTitle>
        <p className="text-sm text-muted-foreground">
          Type anything you want to say well, like a line for a meeting. These scores are not saved.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={200}
            placeholder="I would like to order a coffee, please."
            aria-label="Your sentence"
          />
          <Button type="submit" disabled={!draft.trim()}>
            Practise it
          </Button>
        </form>
        {text && <ScoredSentence key={text} text={text} />}
      </CardContent>
    </Card>
  );
}

export function SoundsPage() {
  const { data: progress } = useDrillProgress();

  return (
    <AppShell>
      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Pronunciation</CardTitle>
            <p className="text-sm text-muted-foreground">
              Pick a sound. Learn how to make it, listen to the teacher, then read sentences aloud.
              Each reading gets a score from 0 to 100, word by word: green is clear, yellow is close,
              red needs practice.
            </p>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-2 sm:grid-cols-2">
              {DRILLS.map((drill) => {
                const best = [...bestScores(progress, drill.id).values()];
                const average = best.length
                  ? Math.round(best.reduce((sum, s) => sum + s, 0) / best.length)
                  : null;
                return (
                  <li key={drill.id}>
                    <Link
                      to={`/sounds/${drill.id}`}
                      className="flex h-full items-start justify-between gap-3 rounded-md border border-border bg-background px-3 py-2.5 transition-colors hover:bg-muted"
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{drill.sounds}</span>
                        <span className="block text-xs text-muted-foreground">{drill.summary}</span>
                      </span>
                      <span className="shrink-0 text-right text-xs text-muted-foreground">
                        {average === null ? (
                          "Not tried"
                        ) : (
                          <>
                            <span className={`block text-sm font-semibold ${BAND_TEXT[scoreBand(average)]}`}>
                              {average}
                            </span>
                            {best.length} of {drill.sentences.length}
                          </>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
        <OwnSentence />
      </div>
    </AppShell>
  );
}

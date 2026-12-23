import {
  PASS_MARK,
  PLACEMENT_LEVELS,
  PLACEMENT_READING,
  placementLevel,
  questionsFor,
  useLessonOptions,
  useMe,
  useUpdateProfile,
  type PlacementQuestion,
} from "@fluentpilot/shared";
import { Check, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoredSentence } from "@/features/drills/ScoredSentence";

interface Answer {
  question: PlacementQuestion;
  /** Index of the chosen option, or null for "I don't know". */
  chosen: number | null;
}

function fill(prompt: string, word: string) {
  return prompt.replace("___", word);
}

export function PlacementPage() {
  const [started, setStarted] = useState(false);
  const [levelIndex, setLevelIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [correctByLevel, setCorrectByLevel] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const { data: user } = useMe(true);
  const { data: options } = useLessonOptions();
  const updateProfile = useUpdateProfile();

  const questions = questionsFor(PLACEMENT_LEVELS[levelIndex]);
  const question = questions[questionIndex];
  const total = PLACEMENT_LEVELS.length * 4;
  const answered = answers.length;

  function restart() {
    setStarted(true);
    setLevelIndex(0);
    setQuestionIndex(0);
    setAnswers([]);
    setCorrectByLevel([]);
    setDone(false);
  }

  function answer(chosen: number | null) {
    const next = [...answers, { question, chosen }];
    setAnswers(next);
    if (questionIndex < questions.length - 1) {
      setQuestionIndex(questionIndex + 1);
      return;
    }
    const level = PLACEMENT_LEVELS[levelIndex];
    const correct = next.filter((a) => a.question.level === level && a.chosen === a.question.answer).length;
    const scores = [...correctByLevel, correct];
    setCorrectByLevel(scores);
    if (correct < PASS_MARK || levelIndex === PLACEMENT_LEVELS.length - 1) {
      setDone(true);
    } else {
      setLevelIndex(levelIndex + 1);
      setQuestionIndex(0);
    }
  }

  if (!started) {
    return (
      <AppShell>
        <Card>
          <CardHeader>
            <CardTitle>Find your level</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <p>
              Choose the word that fills the gap. The questions start easy and get harder. When a level gets too
              hard, the test stops, so it takes two to five minutes.
            </p>
            <p className="text-muted-foreground">
              Don't guess. If you don't know, press <span className="font-medium">I don't know</span>, so the
              result fits you.
            </p>
            {user?.english_level && (
              <p className="text-muted-foreground">Your level now: {user.english_level}.</p>
            )}
            <Button className="self-start" onClick={restart}>
              Start the test
            </Button>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  if (done) {
    const level = placementLevel(correctByLevel);
    const info = options?.levels.find((l) => l.code === level);
    const mistakes = answers.filter((a) => a.chosen !== a.question.answer);
    const isCurrent = user?.english_level === level;

    return (
      <AppShell>
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>
                Your level: {level}
                {info ? ` (${info.name})` : ""}
              </CardTitle>
              {info && <p className="text-sm text-muted-foreground">{info.description}</p>}
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <ul className="flex flex-wrap gap-2 text-xs" aria-label="Right answers at each level">
                {correctByLevel.map((correct, i) => (
                  <li key={PLACEMENT_LEVELS[i]} className="rounded-full border border-border px-2.5 py-1">
                    {PLACEMENT_LEVELS[i]}: {correct} of 4 {correct >= PASS_MARK ? "✓" : ""}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2">
                {isCurrent ? (
                  <p className="text-sm text-muted-foreground">This is already your level.</p>
                ) : (
                  <Button
                    disabled={updateProfile.isPending}
                    onClick={() =>
                      updateProfile.mutate(
                        { english_level: level },
                        {
                          onSuccess: () => toast.success(`Your level is now ${level}. The teacher will speak to match it.`),
                          onError: () => toast.error("Couldn't save your level. Please try again."),
                        }
                      )
                    }
                  >
                    Use {level} as my level
                  </Button>
                )}
                <Button variant="outline" onClick={restart}>
                  Take it again
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Now read this aloud</CardTitle>
              <p className="text-sm text-muted-foreground">
                Press the microphone and read the sentence. You get a pronunciation score from 0 to 100, and it
                shows on your progress page.
              </p>
            </CardHeader>
            <CardContent>
              <ScoredSentence text={PLACEMENT_READING[level]} drillId="placement" />
            </CardContent>
          </Card>

          {mistakes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Learn from your mistakes</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col divide-y divide-border text-sm">
                  {mistakes.map(({ question: q, chosen }) => (
                    <li key={q.prompt} className="flex flex-col gap-1 py-2">
                      <span className="text-xs text-muted-foreground">{q.level}</span>
                      {chosen !== null && (
                        <span className="flex items-start gap-1.5 text-red-800">
                          <X className="mt-0.5 size-4 shrink-0" aria-label="Your answer" />
                          <span className="line-through">{fill(q.prompt, q.options[chosen])}</span>
                        </span>
                      )}
                      <span className="flex items-start gap-1.5 text-emerald-800">
                        <Check className="mt-0.5 size-4 shrink-0" aria-label="Right answer" />
                        {fill(q.prompt, q.options[q.answer])}
                      </span>
                      <span className="text-muted-foreground">{q.why}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          <div className="flex flex-wrap gap-2">
            <Link to="/learn" className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground">
              Lessons for my level
            </Link>
            <Link to="/progress" className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground">
              My progress
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>Level {PLACEMENT_LEVELS[levelIndex]}</span>
            <span>
              Question {answered + 1} of up to {total}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
            <div className="h-full bg-primary transition-all" style={{ width: `${(answered / total) * 100}%` }} />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-lg font-medium" aria-live="polite">
            {question.prompt.split("___").map((part, i, parts) => (
              <span key={i}>
                {part}
                {i < parts.length - 1 && (
                  <span className="mx-1 inline-block w-16 border-b-2 border-foreground align-baseline" aria-label="gap" />
                )}
              </span>
            ))}
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {question.options.map((option, index) => (
              <Button key={option} variant="outline" className="h-auto whitespace-normal py-2.5" onClick={() => answer(index)}>
                {option}
              </Button>
            ))}
          </div>
          <Button variant="ghost" className="self-start" onClick={() => answer(null)}>
            I don't know
          </Button>
        </CardContent>
      </Card>
    </AppShell>
  );
}

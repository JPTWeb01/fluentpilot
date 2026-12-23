import type { ReviewGrade, StudyWord } from "@fluentpilot/shared";
import { isDue, useReviewWord, useWords, waitLabel } from "@fluentpilot/shared";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoredSentence } from "@/features/drills/ScoredSentence";
import { SpeakButton } from "@/features/lessons/SpeakButton";

const GRADES: { grade: ReviewGrade; label: string; hint: string; className: string }[] = [
  { grade: "again", label: "Forgot", hint: "I didn't know it", className: "border-red-300 text-red-800 hover:bg-red-50" },
  { grade: "hard", label: "Hard", hint: "I needed time", className: "border-amber-300 text-amber-800 hover:bg-amber-50" },
  { grade: "good", label: "Good", hint: "I knew it", className: "border-emerald-300 text-emerald-800 hover:bg-emerald-50" },
  { grade: "easy", label: "Easy", hint: "Too easy", className: "border-sky-300 text-sky-800 hover:bg-sky-50" },
];

const LINK_BUTTON =
  "inline-flex h-10 items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors";

function Session({ initial }: { initial: StudyWord[] }) {
  const queryClient = useQueryClient();
  const review = useReviewWord();
  const [queue, setQueue] = useState(initial);
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState({ remembered: 0, forgot: 0 });
  const word = queue[0];

  // The list page shows fresh numbers when the learner goes back.
  useEffect(() => () => void queryClient.invalidateQueries({ queryKey: ["words"] }), [queryClient]);

  const grade = async (g: ReviewGrade) => {
    if (!word || review.isPending) return;
    try {
      const updated = await review.mutateAsync({ id: word.id, grade: g });
      // A forgotten word comes back at the end of this session.
      setQueue((q) => (g === "again" ? [...q.slice(1), updated] : q.slice(1)));
      setDone((d) => (g === "again" ? { ...d, forgot: d.forgot + 1 } : { ...d, remembered: d.remembered + 1 }));
      setRevealed(false);
    } catch {
      toast.error("Couldn't save that answer. Please try again.");
    }
  };

  // Keyboard: space shows the meaning, 1-4 answer.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (!revealed && event.key === " ") {
        event.preventDefault();
        setRevealed(true);
      } else if (revealed && ["1", "2", "3", "4"].includes(event.key)) {
        void grade(GRADES[Number(event.key) - 1].grade);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!word) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>All done for now</CardTitle>
          <p className="text-sm text-muted-foreground">
            {initial.length === 0
              ? "No words are waiting for review. Come back later, or add new words."
              : `You remembered ${done.remembered} and practised ${done.forgot} again. Each word will come back at the right time.`}
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 sm:flex-row">
          <Link to="/practice?scenario=my_words" className={`${LINK_BUTTON} bg-primary text-primary-foreground shadow-button hover:bg-primary/90`}>
            Use them with the teacher
          </Link>
          <Link to="/words" className={`${LINK_BUTTON} border border-input bg-card hover:bg-accent hover:text-accent-foreground`}>
            Back to my words
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <p className="text-xs text-muted-foreground">
          {queue.length} left · <Link to="/words" className="underline">Stop</Link>
        </p>
        <div className="flex items-center gap-3 pt-2">
          <CardTitle className="text-2xl">{word.word}</CardTitle>
          <SpeakButton text={word.word} label={`Listen: ${word.word}`} />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {!revealed ? (
          <>
            <p className="text-sm text-muted-foreground">
              What does it mean? Try to say a sentence with it out loud, then check.
            </p>
            <Button onClick={() => setRevealed(true)} className="self-start">
              Show meaning
            </Button>
          </>
        ) : (
          <>
            <p className="text-base">{word.meaning}</p>
            {word.example && (
              <div className="flex flex-col gap-1">
                <p className="text-xs text-muted-foreground">Read the example aloud for a score:</p>
                <ScoredSentence key={word.id} text={word.example} />
              </div>
            )}
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">Did you know it?</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {GRADES.map((g, index) => (
                  <button
                    key={g.grade}
                    type="button"
                    onClick={() => void grade(g.grade)}
                    disabled={review.isPending}
                    title={`${g.hint} (key ${index + 1})`}
                    className={`flex flex-col items-center rounded-xl border bg-background px-2 py-2 text-sm font-medium transition-colors disabled:opacity-60 ${g.className}`}
                  >
                    {g.label}
                    <span className="text-xs font-normal opacity-80">{waitLabel(word.stage, g.grade)}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function WordReviewPage() {
  const { data, isLoading } = useWords();

  return (
    <AppShell>
      {isLoading || !data ? (
        <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />
      ) : (
        <Session initial={data.words.filter((w) => isDue(w))} />
      )}
    </AppShell>
  );
}

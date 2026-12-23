import type { StudyWord } from "@fluentpilot/shared";
import {
  dueLabel,
  isDue,
  useAddWords,
  useDeleteWord,
  useWords,
  WORD_SETS,
} from "@fluentpilot/shared";
import { Loader2, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SpeakButton } from "@/features/lessons/SpeakButton";
import { saveableWord } from "@/features/words/saveableWord";

const LINK_BUTTON =
  "inline-flex h-10 items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors";

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-xl border border-border bg-background px-3 py-2 text-center">
      <span className="block text-xl font-semibold">{value}</span>
      <span className="block text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

function Summary({ words, due, learned }: { words: StudyWord[]; due: number; learned: number }) {
  const next = words.find((w) => !isDue(w));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Vocabulary</CardTitle>
        <p className="text-sm text-muted-foreground">
          Add words to learn, then review a few each day. A word you remember comes back after a
          longer break each time: 1 day, 3 days, a week, and so on. A word you forget comes back
          soon. This is spaced repetition, the most effective way to remember words for good.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-2">
          <Stat value={due} label="To review" />
          <Stat value={words.length - learned} label="Learning" />
          <Stat value={learned} label="Learned" />
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          {due > 0 ? (
            <Link to="/words/review" className={`${LINK_BUTTON} bg-primary text-primary-foreground shadow-button hover:bg-primary/90`}>
              Review {due} {due === 1 ? "word" : "words"}
            </Link>
          ) : (
            <p className="self-center text-sm text-muted-foreground">
              {words.length === 0
                ? "Add a word set below to start."
                : `Nothing to review now. Next review: ${next ? dueLabel(next).toLowerCase() : "soon"}.`}
            </p>
          )}
          {words.length > 0 && (
            <Link
              to="/practice?scenario=my_words"
              className={`${LINK_BUTTON} border border-input bg-card hover:bg-accent hover:text-accent-foreground`}
            >
              Use them with the teacher
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function WordSets({ known }: { known: Set<string> }) {
  const addWords = useAddWords();
  const [adding, setAdding] = useState<string | null>(null);

  const addSet = async (setId: string) => {
    const set = WORD_SETS.find((s) => s.id === setId);
    if (!set) return;
    setAdding(setId);
    try {
      const missing = set.words.filter((w) => !known.has(w.word));
      await addWords.mutateAsync(missing.map((w) => ({ ...w, source: set.id })));
      toast.success(`Added ${missing.length} words from ${set.title}.`);
    } catch {
      toast.error("Couldn't add all the words. Please try again.");
    } finally {
      setAdding(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Word sets</CardTitle>
        <p className="text-sm text-muted-foreground">
          Useful words by topic, from beginner (A1) to advanced (C1). Add a set to start learning it.
        </p>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-2 sm:grid-cols-2">
          {WORD_SETS.map((set) => {
            const added = set.words.filter((w) => known.has(w.word)).length;
            const all = added === set.words.length;
            return (
              <li
                key={set.id}
                className="flex flex-col gap-2 rounded-xl border border-border bg-background px-3 py-2.5"
              >
                <span className="min-w-0">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium">{set.title}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{set.level}</span>
                  </span>
                  <span className="block text-xs text-muted-foreground">{set.summary}</span>
                  <span className="mt-1 block text-xs">{set.words.map((w) => w.word).join(", ")}</span>
                </span>
                <Button
                  variant={all ? "ghost" : "outline"}
                  size="sm"
                  disabled={all || adding !== null}
                  onClick={() => void addSet(set.id)}
                  className="self-start"
                >
                  {adding === set.id && <Loader2 className="mr-1 size-4 animate-spin" />}
                  {all ? "All added" : added ? `Add the other ${set.words.length - added}` : `Add ${set.words.length} words`}
                </Button>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}

function OwnWord() {
  const addWords = useAddWords();
  const [word, setWord] = useState("");
  const [meaning, setMeaning] = useState("");
  const [example, setExample] = useState("");
  const clean = saveableWord(word);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!clean) return;
    try {
      await addWords.mutateAsync([{ word: clean, meaning: meaning.trim(), example: example.trim() }]);
      toast.success(`"${clean}" is in your words.`);
      setWord("");
      setMeaning("");
      setExample("");
    } catch {
      toast.error("Couldn't add the word. Please try again.");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add your own word</CardTitle>
        <p className="text-sm text-muted-foreground">
          A word you heard or need, with its meaning in your own words.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-2">
          <Input value={word} onChange={(e) => setWord(e.target.value)} maxLength={40} placeholder="Word or phrase, like: take part in" aria-label="Word" />
          {word.trim() && !clean && (
            <p className="text-xs text-red-700">Use letters only (spaces, hyphens and apostrophes are fine).</p>
          )}
          <Input value={meaning} onChange={(e) => setMeaning(e.target.value)} maxLength={300} placeholder="Meaning, like: to join an activity" aria-label="Meaning" />
          <Input value={example} onChange={(e) => setExample(e.target.value)} maxLength={200} placeholder="Example (optional), like: I took part in the race." aria-label="Example" />
          <Button type="submit" disabled={!clean || !meaning.trim() || addWords.isPending} className="self-start">
            Add word
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function stageText(word: StudyWord) {
  if (word.learned) return "Learned";
  if (word.reviews === 0) return "New";
  return "Learning";
}

function MyWords({ words }: { words: StudyWord[] }) {
  const deleteWord = useDeleteWord();
  if (words.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>My words ({words.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col divide-y divide-border">
          {words.map((w) => (
            <li key={w.id} className="flex items-center gap-3 py-2">
              <SpeakButton text={w.word} label={`Listen: ${w.word}`} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{w.word}</span>
                <span className="block text-xs text-muted-foreground">{w.meaning}</span>
              </span>
              <span className="shrink-0 text-right text-xs text-muted-foreground">
                <span className={`block font-medium ${w.learned ? "text-emerald-700" : ""}`}>{stageText(w)}</span>
                {dueLabel(w)}
              </span>
              <button
                type="button"
                onClick={() => deleteWord.mutate(w.id)}
                aria-label={`Remove ${w.word}`}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export function WordsPage() {
  const { data, isLoading } = useWords();
  const words = data?.words ?? [];
  const known = new Set(words.map((w) => w.word));

  return (
    <AppShell>
      {isLoading ? (
        <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />
      ) : (
        <div className="flex flex-col gap-4">
          <Summary words={words} due={data?.due ?? 0} learned={data?.learned ?? 0} />
          <WordSets known={known} />
          <OwnWord />
          <MyWords words={words} />
        </div>
      )}
    </AppShell>
  );
}

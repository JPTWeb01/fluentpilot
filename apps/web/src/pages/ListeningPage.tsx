import type { DictationResult, EnglishLevel, ListeningQuiz } from "@fluentpilot/shared";
import { checkDictation, DICTATIONS, quizFor, scoreBand, SLOW_RATE, useMe, useRecordPractice } from "@fluentpilot/shared";
import { Check, Loader2, Square, Volume2, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { stopSaying, useSayAloud } from "@/features/lessons/useSayAloud";

const LEVELS: EnglishLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
const BAND_TEXT = { good: "text-emerald-700", close: "text-amber-700", practice: "text-red-700" } as const;

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={value === option.id}
          onClick={() => onChange(option.id)}
          className={`h-9 rounded-md border px-3 text-sm transition-colors ${
            value === option.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-muted"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function Marked({ result }: { result: DictationResult }) {
  return (
    <div className="flex flex-col gap-2 rounded-md bg-muted/50 p-3" role="status">
      <p className="text-sm font-medium">
        <span className={`mr-2 font-semibold ${BAND_TEXT[scoreBand(result.score)]}`}>{result.score}</span>
        {result.score === 100
          ? "Perfect! You caught every word."
          : "Red words were missed or misheard. Play it again and listen for them."}
      </p>
      <p className="flex flex-wrap gap-x-1.5 gap-y-2 text-base leading-tight">
        {result.words.map((w, index) =>
          w.ok ? (
            <span key={index} className="text-emerald-700">
              {w.word}
            </span>
          ) : (
            <span key={index} className="inline-flex flex-col">
              <span className="font-semibold text-red-700 underline decoration-dotted">{w.word}</span>
              <span className="text-[11px] text-muted-foreground">{w.typed ? `you: ${w.typed}` : "missed"}</span>
            </span>
          )
        )}
      </p>
      {result.extra.length > 0 && (
        <p className="text-xs text-muted-foreground">Not in the sentence: {result.extra.join(", ")}</p>
      )}
    </div>
  );
}

function Dictation({ level, slow, onFinish }: { level: EnglishLevel; slow: boolean; onFinish: () => void }) {
  const sentences = DICTATIONS[level];
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [results, setResults] = useState<DictationResult[]>([]);
  const { say, pending } = useSayAloud();
  const inputRef = useRef<HTMLInputElement>(null);
  const sentence = sentences[index];
  const result = results[index];

  const check = (event: FormEvent) => {
    event.preventDefault();
    if (!typed.trim() || result) return;
    const marked = checkDictation(sentence, typed);
    setResults([...results, marked]);
    if (index === sentences.length - 1) onFinish();
  };

  const next = () => {
    setIndex(index + 1);
    setTyped("");
    inputRef.current?.focus();
  };

  if (index >= sentences.length) {
    const average = Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length);
    return (
      <div className="flex flex-col gap-3" role="status">
        <p className="text-sm">
          Dictation finished. Your average:{" "}
          <span className={`font-semibold ${BAND_TEXT[scoreBand(average)]}`}>{average}</span>
        </p>
        <ol className="flex flex-col gap-1.5">
          {sentences.map((s, i) => (
            <li key={s} className="flex items-start justify-between gap-3 rounded-md border border-border px-3 py-2 text-sm">
              <span>{s}</span>
              <span className={`shrink-0 font-semibold ${BAND_TEXT[scoreBand(results[i].score)]}`}>{results[i].score}</span>
            </li>
          ))}
        </ol>
        <Button
          className="self-start"
          onClick={() => {
            setResults([]);
            setIndex(0);
            setTyped("");
          }}
        >
          Do it again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        Sentence {index + 1} of {sentences.length}. Play it as often as you like, then type exactly what you hear.
      </p>
      <Button variant="outline" className="self-start" onClick={() => void say(sentence, { rate: slow ? SLOW_RATE : 1 })} disabled={pending}>
        {pending ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Volume2 className="mr-2 size-4" />}
        Play the sentence
      </Button>
      <form onSubmit={check} className="flex flex-col gap-2 sm:flex-row">
        <Input
          ref={inputRef}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          readOnly={!!result}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={300}
          placeholder="Type what you hear…"
          aria-label="What you heard"
        />
        {!result && (
          <Button type="submit" disabled={!typed.trim()}>
            Check
          </Button>
        )}
      </form>
      {result && (
        <>
          <Marked result={result} />
          <Button className="self-start" onClick={next}>
            {index + 1 < sentences.length ? "Next sentence" : "See my results"}
          </Button>
        </>
      )}
    </div>
  );
}

function Quiz({ quiz, slow, onFinish }: { quiz: ListeningQuiz; slow: boolean; onFinish: () => void }) {
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [checked, setChecked] = useState(false);
  const [playingLine, setPlayingLine] = useState<number | null>(null);
  const [plays, setPlays] = useState(0);
  const { say } = useSayAloud();
  const stopped = useRef(false);

  useEffect(() => () => {
    stopped.current = true;
    stopSaying();
  }, []);

  const play = async () => {
    stopped.current = false;
    setPlays((n) => n + 1);
    for (let i = 0; i < quiz.lines.length; i++) {
      setPlayingLine(i);
      const ended = await say(quiz.lines[i], { rate: slow ? SLOW_RATE : 1 });
      if (!ended || stopped.current) break;
    }
    setPlayingLine(null);
  };

  const stop = () => {
    stopped.current = true;
    stopSaying();
    setPlayingLine(null);
  };

  const right = quiz.questions.filter((q, i) => answers[i] === q.answer).length;
  const allAnswered = quiz.questions.every((_, i) => answers[i] !== undefined);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-semibold">{quiz.title}</h3>
        <p className="text-xs text-muted-foreground">
          Listen to the whole talk without reading it, then answer. You can play it again before you check.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {playingLine === null ? (
          <Button variant="outline" onClick={() => void play()}>
            <Volume2 className="mr-2 size-4" />
            {plays === 0 ? "Play the talk" : "Play it again"}
          </Button>
        ) : (
          <Button variant="outline" onClick={stop}>
            <Square className="mr-2 size-4" /> Stop
          </Button>
        )}
        {playingLine !== null && (
          <span className="text-xs text-muted-foreground" role="status">
            Playing part {playingLine + 1} of {quiz.lines.length}…
          </span>
        )}
      </div>

      <ol className="flex flex-col gap-4">
        {quiz.questions.map((q, qi) => (
          <li key={q.question} className="flex flex-col gap-2">
            <p className="text-sm font-medium">
              {qi + 1}. {q.question}
            </p>
            <div role="radiogroup" aria-label={q.question} className="flex flex-col gap-1.5">
              {q.options.map((option, oi) => {
                const chosen = answers[qi] === oi;
                const style = !checked
                  ? chosen
                    ? "border-primary bg-primary/10"
                    : "border-border bg-background hover:bg-muted"
                  : oi === q.answer
                    ? "border-emerald-400 bg-emerald-50"
                    : chosen
                      ? "border-red-300 bg-red-50"
                      : "border-border bg-background opacity-70";
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={chosen}
                    disabled={checked}
                    onClick={() => setAnswers(Object.assign([...answers], { [qi]: oi }))}
                    className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-sm transition-colors ${style}`}
                  >
                    {option}
                    {checked && oi === q.answer && <Check className="size-4 shrink-0 text-emerald-700" aria-label="right answer" />}
                    {checked && chosen && oi !== q.answer && <X className="size-4 shrink-0 text-red-700" aria-label="your answer" />}
                  </button>
                );
              })}
            </div>
            {checked && <p className="text-xs text-muted-foreground">{q.why}</p>}
          </li>
        ))}
      </ol>

      {!checked ? (
        <Button
          className="self-start"
          disabled={!allAnswered}
          onClick={() => {
            setChecked(true);
            onFinish();
          }}
        >
          Check my answers
        </Button>
      ) : (
        <div className="flex flex-col gap-3" role="status">
          <p className="text-sm font-medium">
            {right} of {quiz.questions.length} right.{" "}
            {right === quiz.questions.length ? "Excellent listening!" : "Read the talk below, then play it again and follow along."}
          </p>
          <div className="rounded-md border border-border bg-muted/40 p-3 text-sm">
            <p className="mb-1 text-xs font-semibold text-muted-foreground">What the teacher said</p>
            {quiz.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ListeningPage() {
  const { data: user } = useMe(true);
  const [level, setLevel] = useState<EnglishLevel | null>(null);
  const [mode, setMode] = useState<"dictation" | "quiz">("dictation");
  const [slow, setSlow] = useState(false);
  const recordPractice = useRecordPractice();
  const current = level ?? user?.english_level ?? "A2";

  const finished = () => recordPractice.mutate("listening");

  return (
    <AppShell>
      <Card>
        <CardHeader>
          <CardTitle>Listening</CardTitle>
          <p className="text-sm text-muted-foreground">
            Train your ear for real English. In dictation you type what you hear, word by word. In a listening quiz
            you hear a short talk and answer questions about it.
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-3">
            <Choice
              label="Activity"
              value={mode}
              onChange={setMode}
              options={[
                { id: "dictation", label: "Dictation" },
                { id: "quiz", label: "Listening quiz" },
              ]}
            />
            <Choice label="Level" value={current} onChange={setLevel} options={LEVELS.map((l) => ({ id: l, label: l }))} />
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} className="size-4 accent-primary" />
              Slower teacher
            </label>
          </div>
          {mode === "dictation" ? (
            <Dictation key={current} level={current} slow={slow} onFinish={finished} />
          ) : (
            <Quiz key={current} quiz={quizFor(current)} slow={slow} onFinish={finished} />
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}

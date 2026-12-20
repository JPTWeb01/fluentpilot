import type { LessonQuestion } from "@fluentpilot/shared";
import { shuffleWords } from "@fluentpilot/shared";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QuestionProps<K extends LessonQuestion["kind"]> {
  question: Extract<LessonQuestion, { kind: K }>;
  onAnswered: (correct: boolean) => void;
}

function Feedback({ correct, answer, why }: { correct: boolean; answer: string; why: string }) {
  return (
    <p
      role="status"
      className={cn(
        "text-sm",
        correct ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"
      )}
    >
      <span className="block font-medium">
        {correct ? "Correct!" : `Not quite. The answer is: ${answer}`}
      </span>
      {why}
    </p>
  );
}

function ChoiceQuestion({ question, onAnswered }: QuestionProps<"choice">) {
  const [picked, setPicked] = useState<string | null>(null);

  const pick = (option: string) => {
    setPicked(option);
    onAnswered(option === question.answer);
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {question.options.map((option) => (
          <button
            key={option}
            type="button"
            disabled={picked !== null}
            onClick={() => pick(option)}
            className={cn(
              "rounded-md border border-border bg-background px-3 py-2 text-left text-sm transition-colors enabled:hover:bg-muted",
              picked !== null && option === question.answer && "border-emerald-600 bg-emerald-600/10",
              picked === option && option !== question.answer && "border-amber-600 bg-amber-600/10"
            )}
          >
            {option}
          </button>
        ))}
      </div>
      {picked !== null && (
        <Feedback correct={picked === question.answer} answer={question.answer} why={question.why} />
      )}
    </>
  );
}

function OrderQuestion({ question, onAnswered }: QuestionProps<"order">) {
  const [bank] = useState(() => shuffleWords(question.words));
  const [chosen, setChosen] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);

  const answer = question.words.join(" ");
  const attempt = chosen.map((index) => question.words[index]).join(" ");
  const wordClass =
    "rounded-md border border-border bg-background px-3 py-2 text-sm transition-colors enabled:hover:bg-muted";

  return (
    <>
      <p className="text-xs text-muted-foreground">
        Tap the words in the right order. Tap a chosen word to put it back.
      </p>
      <div className="flex min-h-14 flex-wrap items-center gap-2 rounded-md border border-dashed border-border p-2">
        {chosen.map((index) => (
          <button
            key={index}
            type="button"
            disabled={checked}
            className={wordClass}
            onClick={() => setChosen((prev) => prev.filter((item) => item !== index))}
          >
            {question.words[index]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {bank
          .filter((index) => !chosen.includes(index))
          .map((index) => (
            <button
              key={index}
              type="button"
              className={wordClass}
              onClick={() => setChosen((prev) => [...prev, index])}
            >
              {question.words[index]}
            </button>
          ))}
      </div>
      {checked ? (
        <Feedback correct={attempt === answer} answer={answer} why={question.why} />
      ) : (
        <Button
          size="sm"
          className="self-start"
          disabled={chosen.length !== question.words.length}
          onClick={() => {
            setChecked(true);
            onAnswered(attempt === answer);
          }}
        >
          Check
        </Button>
      )}
    </>
  );
}

export function LessonQuiz({ questions }: { questions: LessonQuestion[] }) {
  const [round, setRound] = useState(0);
  const [results, setResults] = useState<Record<number, boolean>>({});

  const finished = Object.keys(results).length === questions.length;
  const score = Object.values(results).filter(Boolean).length;

  return (
    <div className="flex flex-col gap-6">
      {questions.map((question, index) => {
        const onAnswered = (correct: boolean) =>
          setResults((prev) => ({ ...prev, [index]: correct }));
        return (
          <div key={`${round}-${index}`} className="flex flex-col gap-2">
            <p className="text-sm font-medium">
              {index + 1}. {question.prompt}
            </p>
            {question.kind === "choice" ? (
              <ChoiceQuestion question={question} onAnswered={onAnswered} />
            ) : (
              <OrderQuestion question={question} onAnswered={onAnswered} />
            )}
          </div>
        );
      })}
      {finished && (
        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
          <p className="text-sm font-medium" role="status">
            You got {score} of {questions.length}.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setResults({});
              setRound((prev) => prev + 1);
            }}
          >
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}

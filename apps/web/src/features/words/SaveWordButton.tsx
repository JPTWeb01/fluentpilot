import { useAddWords } from "@fluentpilot/shared";
import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { saveableWord } from "./saveableWord";

/** Saves a word the teacher suggested to the learner's review list. */
export function SaveWordButton({ word, meaning }: { word: string; meaning: string }) {
  const addWords = useAddWords();
  const [saved, setSaved] = useState(false);
  const clean = saveableWord(word);
  if (!clean) return null;

  const save = async () => {
    try {
      await addWords.mutateAsync([{ word: clean, meaning: meaning.slice(0, 300), source: "practice" }]);
      setSaved(true);
      toast.success(`"${clean}" is in your words.`);
    } catch {
      toast.error("Couldn't save the word. Please try again.");
    }
  };

  return (
    <button
      type="button"
      onClick={() => void save()}
      disabled={saved || addWords.isPending}
      aria-label={saved ? `Saved: ${clean}` : `Save word: ${clean}`}
      className="ml-1 inline-flex items-center gap-0.5 rounded border border-current px-1 align-middle text-[11px] leading-4 disabled:opacity-60"
    >
      {saved ? <Check className="size-3" /> : <Plus className="size-3" />}
      {saved ? "Saved" : "Save"}
    </button>
  );
}

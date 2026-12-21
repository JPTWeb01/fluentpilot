import { Loader2, Volume2 } from "lucide-react";

import { useSayAloud } from "./useSayAloud";

/** Plays `text` in the teacher's voice. */
export function SpeakButton({ text, label }: { text: string; label?: string }) {
  const { say, pending } = useSayAloud();

  return (
    <button
      type="button"
      onClick={() => void say(text)}
      disabled={pending}
      aria-label={label ?? `Listen: ${text}`}
      className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background transition-colors hover:bg-muted"
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : <Volume2 className="size-4" />}
    </button>
  );
}

import { useSpeak } from "@fluentpilot/shared";
import { Loader2, Volume2 } from "lucide-react";
import { toast } from "sonner";

import { base64ToBlob } from "@/features/voice/audio";

// Kept for the visit, so replaying a sentence is instant.
const audioUrls = new Map<string, string>();
let playing: HTMLAudioElement | null = null;

async function play(url: string) {
  playing?.pause();
  playing = new Audio(url);
  await playing.play();
}

/** Plays `text` in the teacher's voice. */
export function SpeakButton({ text }: { text: string }) {
  const speak = useSpeak();

  const handleClick = async () => {
    try {
      let url = audioUrls.get(text);
      if (!url) {
        const { audio_base64 } = await speak.mutateAsync(text);
        url = URL.createObjectURL(base64ToBlob(audio_base64, "audio/wav"));
        audioUrls.set(text, url);
      }
      await play(url);
    } catch (error) {
      // Tapping another sentence stops this one; that isn't a failure.
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Couldn't play the audio. Please try again.");
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      disabled={speak.isPending}
      aria-label={`Listen: ${text}`}
      className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background transition-colors hover:bg-muted"
    >
      {speak.isPending ? <Loader2 className="size-4 animate-spin" /> : <Volume2 className="size-4" />}
    </button>
  );
}

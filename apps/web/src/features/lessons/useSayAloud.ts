import { useSpeak } from "@fluentpilot/shared";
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

/** `say(text)` plays text in the teacher's voice. */
export function useSayAloud() {
  const speak = useSpeak();

  const say = async (text: string) => {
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

  return { say, pending: speak.isPending };
}

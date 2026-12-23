import { useSpeak } from "@fluentpilot/shared";
import { toast } from "sonner";

import { base64ToBlob } from "@/features/voice/audio";

// Kept for the visit, so replaying a sentence is instant.
const audioUrls = new Map<string, string>();
let playing: HTMLAudioElement | null = null;
let interrupt: (() => void) | null = null;

/** Plays one clip at a time; resolves true when it ends, false if something else interrupts it. */
function play(url: string, rate: number): Promise<boolean> {
  interrupt?.();
  playing?.pause();
  const audio = new Audio(url);
  audio.playbackRate = rate;
  playing = audio;
  return new Promise((resolve, reject) => {
    const finish = (ended: boolean) => {
      if (playing === audio) interrupt = null;
      resolve(ended);
    };
    interrupt = () => finish(false);
    audio.onended = () => finish(true);
    audio.play().catch(reject);
  });
}

/** Stops whatever the teacher is saying. */
export function stopSaying() {
  interrupt?.();
  playing?.pause();
}

/**
 * `say(text)` plays text in the teacher's voice, slower with `{ rate: 0.8 }`.
 * It resolves true once the whole clip has played.
 */
export function useSayAloud() {
  const speak = useSpeak();

  const say = async (text: string, { rate = 1 }: { rate?: number } = {}): Promise<boolean> => {
    try {
      let url = audioUrls.get(text);
      if (!url) {
        const { audio_base64 } = await speak.mutateAsync(text);
        url = URL.createObjectURL(base64ToBlob(audio_base64, "audio/wav"));
        audioUrls.set(text, url);
      }
      return await play(url, rate);
    } catch (error) {
      // Tapping another sentence stops this one; that isn't a failure.
      if (error instanceof DOMException && error.name === "AbortError") return false;
      toast.error("Couldn't play the audio. Please try again.");
      return false;
    }
  };

  return { say, pending: speak.isPending };
}

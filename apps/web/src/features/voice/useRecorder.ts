import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { microphoneErrorMessage, pickSupportedMimeType } from "./microphone";

/**
 * Tap to record, tap to stop. Stops by itself after `maxMs` so a forgotten
 * recording doesn't run on. `onDone` gets the recording and its format.
 */
export function useRecorder(onDone: (audio: Blob, mimeType: string) => void, maxMs = 12_000) {
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const stop = () => {
    window.clearTimeout(timerRef.current);
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    setRecording(false);
  };

  /** Resolves true once recording has started, false if it couldn't. */
  const start = async (): Promise<boolean> => {
    if (!window.isSecureContext) {
      toast.error("Recording needs a secure connection (HTTPS or localhost).");
      return false;
    }
    const mimeType = pickSupportedMimeType();
    if (!mimeType) {
      toast.error("Your browser doesn't support any audio format this app can send.");
      return false;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      toast.error(microphoneErrorMessage(error));
      return false;
    }

    const chunks: Blob[] = [];
    const recorder = new MediaRecorder(stream, { mimeType });
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      onDoneRef.current(new Blob(chunks, { type: mimeType }), mimeType);
    };
    recorderRef.current = recorder;
    recorder.start();
    setRecording(true);
    timerRef.current = window.setTimeout(stop, maxMs);
    return true;
  };

  // Leaving the page mid-recording releases the microphone without scoring.
  useEffect(
    () => () => {
      window.clearTimeout(timerRef.current);
      const recorder = recorderRef.current;
      if (recorder?.state === "recording") {
        recorder.onstop = () => recorder.stream.getTracks().forEach((track) => track.stop());
        recorder.stop();
      }
    },
    []
  );

  return { recording, start, stop };
}

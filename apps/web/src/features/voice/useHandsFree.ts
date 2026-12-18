import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { HandsFree, type HandsFreeState } from "./hands-free";
import { microphoneErrorMessage } from "./microphone";

export const PAUSE_CHOICES = [1, 1.5, 2, 3] as const;
const PAUSE_KEY = "fluentpilot.handsFree.pauseSeconds";
const DEFAULT_PAUSE = 2;

function readPause(): number {
  const stored = Number(localStorage.getItem(PAUSE_KEY));
  return (PAUSE_CHOICES as readonly number[]).includes(stored) ? stored : DEFAULT_PAUSE;
}

type Options = {
  /** True while FluentPilot thinks or reads its reply aloud: the microphone isn't heard. */
  paused: boolean;
  onUtterance: (wav: Blob) => void;
};

/** Hands-free on/off for a practice page. The state is null while it is off. */
export function useHandsFree({ paused, onUtterance }: Options) {
  const [state, setState] = useState<HandsFreeState | null>(null);
  const [pauseSeconds, setPauseSecondsState] = useState(readPause);
  const engine = useRef<HandsFree | null>(null);
  const latest = useRef({ paused, onUtterance });

  useEffect(() => {
    latest.current = { paused, onUtterance };
    engine.current?.setPaused(paused);
  }, [paused, onUtterance]);

  // Release the microphone when the learner leaves the page.
  useEffect(() => () => engine.current?.stop(), []);

  const stop = useCallback(() => {
    engine.current?.stop();
    engine.current = null;
    setState(null);
  }, []);

  const start = useCallback(async () => {
    if (engine.current) return;
    if (!window.isSecureContext) {
      toast.error("Hands-free needs a secure connection (HTTPS or localhost).");
      return;
    }
    const handsFree = new HandsFree(pauseSeconds, latest.current.paused, {
      onState: setState,
      onUtterance: (wav) => latest.current.onUtterance(wav),
    });
    engine.current = handsFree;
    setState("starting");
    try {
      await handsFree.start();
    } catch (error) {
      if (engine.current === handsFree) stop();
      toast.error(microphoneErrorMessage(error));
    }
  }, [pauseSeconds, stop]);

  const setPauseSeconds = useCallback((seconds: number) => {
    setPauseSecondsState(seconds);
    localStorage.setItem(PAUSE_KEY, String(seconds));
    engine.current?.setPauseSeconds(seconds);
  }, []);

  return { state, active: state !== null, start, stop, pauseSeconds, setPauseSeconds };
}

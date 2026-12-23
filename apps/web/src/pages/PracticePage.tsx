import type {
  AccentTip,
  GrammarCorrection,
  ProviderUsage,
  PronunciationTip,
  ScoreResponse,
  VocabularySuggestion,
  VoiceMessage,
} from "@fluentpilot/shared";
import {
  focusWords,
  useAccentCheck,
  useGrammarCheck,
  useLessonOpening,
  usePronunciationCheck,
  useScoreReading,
  useVocabularyCheck,
  useVoiceTurn,
  useVoiceUsage,
  useWords,
} from "@fluentpilot/shared";
import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ClarityScore } from "@/features/drills/ScoredSentence";
import { LessonPicker } from "@/features/lessons/LessonPicker";
import { blobToBase64, base64ToBlob } from "@/features/voice/audio";
import { handsFreeLabel } from "@/features/voice/hands-free";
import { HandsFreeControls } from "@/features/voice/HandsFreeControls";
import { microphoneErrorMessage, pickSupportedMimeType } from "@/features/voice/microphone";
import { useHandsFree } from "@/features/voice/useHandsFree";
import { SaveWordButton } from "@/features/words/SaveWordButton";

type RecorderState = "idle" | "recording" | "processing";

function formatRemaining(info: ProviderUsage[keyof ProviderUsage]): string {
  if (!info || info.remaining_requests == null) return "—";
  return info.limit_requests != null
    ? `${info.remaining_requests}/${info.limit_requests}`
    : `${info.remaining_requests}`;
}

export function PracticePage() {
  // Lessons link here with ?scenario= so the teacher drills that topic.
  const [searchParams] = useSearchParams();
  const [state, setState] = useState<RecorderState>("idle");
  const [history, setHistory] = useState<VoiceMessage[]>([]);
  const [replyAudioUrl, setReplyAudioUrl] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [corrections, setCorrections] = useState<Record<number, GrammarCorrection[]>>({});
  const [vocabSuggestions, setVocabSuggestions] = useState<Record<number, VocabularySuggestion[]>>(
    {}
  );
  const [pronunciationTips, setPronunciationTips] = useState<Record<number, PronunciationTip[]>>(
    {}
  );
  const [accentCheckEnabled, setAccentCheckEnabled] = useState(false);
  const [accentTips, setAccentTips] = useState<Record<number, AccentTip[]>>({});
  const [clarity, setClarity] = useState<Record<number, ScoreResponse>>({});
  const scoreSpeech = useScoreReading();
  const [scenario, setScenario] = useState(searchParams.get("scenario") ?? "free_talk");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const historyScrollRef = useRef<HTMLDivElement>(null);
  const voiceTurn = useVoiceTurn();
  const lessonOpening = useLessonOpening();
  const studyWords = useWords();
  // The "My words" lesson has the teacher use the learner's study words.
  const focus = scenario === "my_words" ? focusWords(studyWords.data?.words ?? []) : undefined;
  const usage = useVoiceUsage();
  const grammarCheck = useGrammarCheck();
  const vocabularyCheck = useVocabularyCheck();
  const pronunciationCheck = usePronunciationCheck();
  const accentCheck = useAccentCheck();

  useEffect(() => {
    const el = historyScrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [history]);

  const startRecording = async () => {
    if (!window.isSecureContext) {
      toast.error("Voice practice requires a secure connection (HTTPS or localhost).");
      return;
    }

    const mimeType = pickSupportedMimeType();
    if (!mimeType) {
      toast.error("Your browser doesn't support any audio format this app can send.");
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      toast.error(microphoneErrorMessage(error));
      return;
    }

    const recorder = new MediaRecorder(stream, { mimeType });
    chunksRef.current = [];

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };

    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      void handleRecordingComplete(new Blob(chunksRef.current, { type: mimeType }), mimeType);
    };

    mediaRecorderRef.current = recorder;
    recorder.start();
    setState("recording");
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setState("processing");
  };

  const handsFree = useHandsFree({
    paused: state === "processing" || speaking,
    onUtterance: (wav) => {
      setState("processing");
      void handleRecordingComplete(wav, "audio/wav");
    },
  });

  const playReply = (audioBase64: string) => {
    const replyBlob = base64ToBlob(audioBase64, "audio/wav");
    const url = URL.createObjectURL(replyBlob);
    setReplyAudioUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return url;
    });
    const reply = new Audio(url);
    setSpeaking(true);
    reply.onended = () => setSpeaking(false);
    reply.onerror = () => setSpeaking(false);
    reply.play().catch(() => setSpeaking(false));
  };

  const chooseScenario = (id: string) => {
    if (id === scenario) return;
    setScenario(id);
    setHistory([]);
    setCorrections({});
    setVocabSuggestions({});
    setPronunciationTips({});
    setAccentTips({});
    setClarity({});
  };

  const startLesson = async () => {
    setState("processing");
    try {
      const response = await lessonOpening.mutateAsync({ scenario, focus_words: focus });
      setHistory([{ role: "assistant", content: response.reply_text }]);
      playReply(response.reply_audio_base64);
      void usage.refetch();
    } catch {
      toast.error("The teacher couldn't start the lesson. Please try again.");
    } finally {
      setState("idle");
    }
  };

  const handleRecordingComplete = async (audioBlob: Blob, mimeType: string) => {
    try {
      const audioBase64 = await blobToBase64(audioBlob);
      const response = await voiceTurn.mutateAsync({
        audio_base64: audioBase64,
        mime_type: mimeType,
        history,
        scenario,
        focus_words: focus,
      });

      const userMessageIndex = history.length;
      setHistory((prev) => [
        ...prev,
        { role: "user", content: response.transcript },
        { role: "assistant", content: response.reply_text },
      ]);

      grammarCheck
        .mutateAsync({ text: response.transcript })
        .then((result) => {
          if (result.corrections.length) {
            setCorrections((prev) => ({ ...prev, [userMessageIndex]: result.corrections }));
          }
        })
        .catch(() => {});

      vocabularyCheck
        .mutateAsync({ text: response.transcript })
        .then((result) => {
          if (result.suggestions.length) {
            setVocabSuggestions((prev) => ({ ...prev, [userMessageIndex]: result.suggestions }));
          }
        })
        .catch(() => {});

      pronunciationCheck
        .mutateAsync({ text: response.transcript })
        .then((result) => {
          if (result.tips.length) {
            setPronunciationTips((prev) => ({ ...prev, [userMessageIndex]: result.tips }));
          }
        })
        .catch(() => {});

      if (accentCheckEnabled) {
        accentCheck
          .mutateAsync({ text: response.transcript })
          .then((result) => {
            if (result.tips.length) {
              setAccentTips((prev) => ({ ...prev, [userMessageIndex]: result.tips }));
            }
          })
          .catch(() => {});
      }

      // A pronunciation score for the message, from the same recording. It runs
      // after the reply so it never slows the conversation. Very short answers
      // ("yes", "okay") are too short to score fairly.
      if (response.transcript.trim().split(/\s+/).length >= 3) {
        scoreSpeech
          .mutateAsync({ audio_base64: audioBase64, mime_type: mimeType })
          .then((result) => {
            if (result.words.length) setClarity((prev) => ({ ...prev, [userMessageIndex]: result }));
          })
          .catch(() => {});
      }

      playReply(response.reply_audio_base64);
      void usage.refetch();
    } catch {
      toast.error("Something went wrong processing your turn. Please try again.");
    } finally {
      setState("idle");
    }
  };

  return (
    <AppShell>
      <Card>
        <CardHeader>
          <CardTitle>Practice speaking</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <LessonPicker
            scenario={scenario}
            onScenarioChange={chooseScenario}
            disabled={state !== "idle"}
          />

          <div className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              id="accent-check-toggle"
              checked={accentCheckEnabled}
              onChange={(event) => setAccentCheckEnabled(event.target.checked)}
              className="size-4 rounded border-input"
            />
            <Label htmlFor="accent-check-toggle" className="font-normal text-muted-foreground">
              Also check my accent clarity (opt-in)
            </Label>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-amber-600 dark:bg-amber-400" />
              Grammar
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-sky-600 dark:bg-sky-400" />
              Vocabulary
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-violet-600 dark:bg-violet-400" />
              Pronunciation
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              Accent
            </span>
          </div>

          <div
            ref={historyScrollRef}
            className="max-h-[50vh] min-h-[160px] overflow-y-auto rounded-xl border bg-background/50 p-3"
          >
            {history.length === 0 ? (
              <div className="flex h-full min-h-[130px] flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground">
                <Button
                  variant="outline"
                  disabled={state !== "idle" || handsFree.active}
                  onClick={() => void startLesson()}
                >
                  {lessonOpening.isPending && <Loader2 className="size-4 animate-spin" />}
                  Let FluentPilot start the lesson
                </Button>
                <p>or tap the mic below and start speaking.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((message, index) => (
                  <div
                    key={index}
                    className={message.role === "user" ? "ml-auto max-w-[85%] sm:max-w-[80%]" : "mr-auto max-w-[85%] sm:max-w-[80%]"}
                  >
                    <div
                      className={
                        message.role === "user"
                          ? "break-words rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-sm text-primary-foreground"
                          : "break-words rounded-2xl rounded-bl-md bg-muted px-3.5 py-2.5 text-sm"
                      }
                    >
                      {message.content}
                    </div>
                    {clarity[index] && <ClarityScore result={clarity[index]} />}
                    {corrections[index] && (
                      <div className="mt-1 space-y-1 text-xs text-amber-600 dark:text-amber-400">
                        {corrections[index].map((correction, correctionIndex) => (
                          <p key={correctionIndex}>
                            <del>{correction.original}</del> → {correction.corrected} —{" "}
                            {correction.explanation}
                          </p>
                        ))}
                      </div>
                    )}
                    {vocabSuggestions[index] && (
                      <div className="mt-1 space-y-1 text-xs text-sky-600 dark:text-sky-400">
                        {vocabSuggestions[index].map((suggestion, suggestionIndex) => (
                          <p key={suggestionIndex}>
                            "{suggestion.original}" → "{suggestion.suggestion}" —{" "}
                            {suggestion.explanation}
                            <SaveWordButton word={suggestion.suggestion} meaning={suggestion.explanation} />
                          </p>
                        ))}
                      </div>
                    )}
                    {pronunciationTips[index] && (
                      <div className="mt-1 space-y-1 text-xs text-violet-600 dark:text-violet-400">
                        {pronunciationTips[index].map((tip, tipIndex) => (
                          <p key={tipIndex}>
                            "{tip.word}" — {tip.tip}
                          </p>
                        ))}
                      </div>
                    )}
                    {accentTips[index] && (
                      <div className="mt-1 space-y-1 text-xs text-emerald-600 dark:text-emerald-400">
                        {accentTips[index].map((tip, tipIndex) => (
                          <p key={tipIndex}>
                            "{tip.phrase}" — {tip.tip}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col items-center gap-3">
            <Button
              size="default"
              className="size-20 rounded-full"
              disabled={state === "processing" || handsFree.active}
              onClick={state === "recording" ? stopRecording : startRecording}
            >
              {state === "processing" && <Loader2 className="size-8 animate-spin" />}
              {state === "recording" && <Square className="size-8" />}
              {state === "idle" && <Mic className="size-8" />}
            </Button>
            <p className="text-center text-sm text-muted-foreground" aria-live="polite">
              {handsFree.state !== null
                ? handsFreeLabel(handsFree.state, state === "processing", speaking, handsFree.pauseSeconds)
                : state === "idle"
                  ? "Tap to start speaking, or turn on hands-free"
                  : state === "recording"
                    ? "Listening... tap to stop"
                    : "Thinking..."}
            </p>
            <HandsFreeControls
              active={handsFree.active}
              disabled={state === "recording"}
              pauseSeconds={handsFree.pauseSeconds}
              onToggle={handsFree.active ? handsFree.stop : handsFree.start}
              onPauseSecondsChange={handsFree.setPauseSeconds}
            />

            {replyAudioUrl && (
              <audio controls src={replyAudioUrl} className="w-full max-w-sm">
                <track kind="captions" />
              </audio>
            )}
          </div>

          {usage.data && Object.keys(usage.data.providers).length > 0 && (
            <div className="w-full space-y-1 border-t pt-4 text-xs text-muted-foreground">
              <p className="font-medium">API quota remaining (this server session)</p>
              {Object.entries(usage.data.providers).map(([name, providerUsage]) => (
                <div key={name} className="flex justify-between gap-4">
                  <span className="capitalize">{name}</span>
                  <span className="text-right">
                    chat {formatRemaining(providerUsage.chat)} · stt{" "}
                    {formatRemaining(providerUsage.stt)} · tts {formatRemaining(providerUsage.tts)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}

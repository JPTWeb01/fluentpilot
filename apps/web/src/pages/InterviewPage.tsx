import type { ProviderUsage, VoiceMessage } from "@fluentpilot/shared";
import { useVoiceTurn, useVoiceUsage } from "@fluentpilot/shared";
import { useRef, useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { blobToBase64, base64ToBlob } from "@/features/voice/audio";
import { handsFreeLabel } from "@/features/voice/hands-free";
import { HandsFreeControls } from "@/features/voice/HandsFreeControls";
import { microphoneErrorMessage } from "@/features/voice/microphone";
import { useHandsFree } from "@/features/voice/useHandsFree";

type RecorderState = "idle" | "recording" | "processing";

const CANDIDATE_MIME_TYPES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
];

function pickSupportedMimeType(): string | null {
  return CANDIDATE_MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? null;
}

function formatRemaining(info: ProviderUsage[keyof ProviderUsage]): string {
  if (!info || info.remaining_requests == null) return "—";
  return info.limit_requests != null
    ? `${info.remaining_requests}/${info.limit_requests}`
    : `${info.remaining_requests}`;
}

export function InterviewPage() {
  const [state, setState] = useState<RecorderState>("idle");
  const [history, setHistory] = useState<VoiceMessage[]>([]);
  const [replyAudioUrl, setReplyAudioUrl] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const voiceTurn = useVoiceTurn();
  const usage = useVoiceUsage();

  const startRecording = async () => {
    if (!window.isSecureContext) {
      toast.error("Mock interviews require a secure connection (HTTPS or localhost).");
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

  const handleRecordingComplete = async (audioBlob: Blob, mimeType: string) => {
    try {
      const audioBase64 = await blobToBase64(audioBlob);
      const response = await voiceTurn.mutateAsync({
        audio_base64: audioBase64,
        mime_type: mimeType,
        history,
        mode: "interview",
      });

      setHistory((prev) => [
        ...prev,
        { role: "user", content: response.transcript },
        { role: "assistant", content: response.reply_text },
      ]);

      const replyBlob = base64ToBlob(response.reply_audio_base64, "audio/wav");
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
          <CardTitle>Mock interview</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6 py-6 sm:py-8">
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
                ? "Tap to answer, or turn on hands-free"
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

          <div className="w-full space-y-3">
            {history.map((message, index) => (
              <div key={index} className={message.role === "user" ? "ml-auto max-w-[85%] sm:max-w-[80%]" : "mr-auto max-w-[85%] sm:max-w-[80%]"}>
                <div
                  className={
                    message.role === "user"
                      ? "break-words rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-sm text-primary-foreground"
                      : "break-words rounded-2xl rounded-bl-md bg-muted px-3.5 py-2.5 text-sm"
                  }
                >
                  {message.content}
                </div>
              </div>
            ))}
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

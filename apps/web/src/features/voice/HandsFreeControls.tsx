import { AudioLines } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { PAUSE_CHOICES } from "./useHandsFree";

type Props = {
  active: boolean;
  disabled?: boolean;
  pauseSeconds: number;
  onToggle: () => void;
  onPauseSecondsChange: (seconds: number) => void;
};

/** The Hands-free switch, and how long a pause sends what was said. */
export function HandsFreeControls({
  active,
  disabled,
  pauseSeconds,
  onToggle,
  onPauseSecondsChange,
}: Props) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
      <Button
        variant={active ? "default" : "outline"}
        size="sm"
        aria-pressed={active}
        disabled={disabled}
        onClick={onToggle}
        className={cn("gap-2", active && "ring-2 ring-primary/30")}
      >
        <AudioLines />
        {active ? "Hands-free on" : "Hands-free"}
      </Button>
      <label className="flex items-center gap-2 text-muted-foreground">
        Send after a pause of
        <select
          value={pauseSeconds}
          onChange={(event) => onPauseSecondsChange(Number(event.target.value))}
          className="rounded-md border border-input bg-background px-2 py-1 text-base text-foreground sm:text-sm"
        >
          {PAUSE_CHOICES.map((seconds) => (
            <option key={seconds} value={seconds}>
              {seconds} s
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

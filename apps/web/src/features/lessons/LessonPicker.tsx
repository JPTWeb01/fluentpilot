import type { EnglishLevel } from "@fluentpilot/shared";
import { useLessonOptions, useMe, useUpdateProfile } from "@fluentpilot/shared";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

interface LessonPickerProps {
  scenario: string;
  onScenarioChange: (id: string) => void;
  disabled?: boolean;
}

/** Level (A1-C2, saved to the account) and conversation scenario for a lesson. */
export function LessonPicker({ scenario, onScenarioChange, disabled }: LessonPickerProps) {
  const { data: options } = useLessonOptions();
  const { data: user } = useMe(true);
  const updateProfile = useUpdateProfile();

  if (!options) return null;

  const level = user?.english_level ?? null;
  const levelInfo = options.levels.find((item) => item.code === level);

  const chooseLevel = (code: EnglishLevel) => {
    if (code === level) return;
    updateProfile.mutate(
      { english_level: code },
      {
        onSuccess: () => {
          const info = options.levels.find((item) => item.code === code);
          toast.success(`Level set to ${code} ${info?.name ?? ""}`.trim());
        },
        onError: () => toast.error("Couldn't save your level. Please try again."),
      }
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-2" aria-labelledby="level-heading">
        <h3 id="level-heading" className="text-sm font-medium">
          Your level
        </h3>
        <div className="grid grid-cols-6 gap-1.5" role="radiogroup" aria-labelledby="level-heading">
          {options.levels.map((item) => (
            <button
              key={item.code}
              type="button"
              role="radio"
              aria-checked={item.code === level}
              title={`${item.name}: ${item.description}`}
              disabled={updateProfile.isPending}
              onClick={() => chooseLevel(item.code)}
              className={cn(
                "flex flex-col items-center rounded-xl border px-1 py-1.5 text-sm transition-colors",
                item.code === level
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background hover:bg-muted"
              )}
            >
              <span className="font-semibold">{item.code}</span>
              <span
                className={cn(
                  "hidden text-[11px] leading-tight sm:block",
                  item.code === level ? "text-primary-foreground/80" : "text-muted-foreground"
                )}
              >
                {item.name}
              </span>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {levelInfo
            ? `${levelInfo.name}: ${levelInfo.description} FluentPilot talks at this level.`
            : "Pick your level so FluentPilot teaches at the right pace. Until then it uses B1 (Intermediate). A1 is a complete beginner, C2 is near-native."}
        </p>
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="scenario-heading">
        <h3 id="scenario-heading" className="text-sm font-medium">
          Conversation
        </h3>
        <div
          className="grid grid-cols-2 gap-1.5 sm:grid-cols-3"
          role="radiogroup"
          aria-labelledby="scenario-heading"
        >
          {options.scenarios.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={item.id === scenario}
              disabled={disabled}
              onClick={() => onScenarioChange(item.id)}
              className={cn(
                "flex min-w-0 flex-col rounded-xl border px-2.5 py-2 text-left transition-colors disabled:opacity-60",
                item.id === scenario
                  ? "border-primary bg-primary/10"
                  : "border-border bg-background hover:bg-muted"
              )}
            >
              <span className="text-sm font-medium">{item.title}</span>
              <span className="text-xs text-muted-foreground">{item.description}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Choosing a different conversation starts a fresh lesson.
        </p>
      </section>
    </div>
  );
}

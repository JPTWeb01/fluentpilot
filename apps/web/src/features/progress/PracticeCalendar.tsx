import { practiceCount, type DayActivity } from "@fluentpilot/shared";

const SHADES = ["bg-muted", "bg-primary/30", "bg-primary/60", "bg-primary"];

function shade(day: DayActivity) {
  const count = practiceCount(day);
  if (count === 0) return 0;
  if (count < 5) return 1;
  if (count < 15) return 2;
  return 3;
}

function label(day: DayActivity) {
  const date = new Date(`${day.day}T12:00:00`).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const parts = [
    day.speaking && `${day.speaking} spoken`,
    day.readings && `${day.readings} read aloud`,
    day.reviews && `${day.reviews} words reviewed`,
    day.listening && `${day.listening} listening`,
    day.writing && `${day.writing} writing`,
  ].filter(Boolean);
  return `${date}: ${parts.length ? parts.join(", ") : "no practice"}`;
}

/** The last weeks of practice, one square per day, darker for more practice. */
export function PracticeCalendar({ days }: { days: DayActivity[] }) {
  // Pad the start so each column is a week starting on Monday.
  const first = new Date(`${days[0].day}T12:00:00`);
  const pad = (first.getDay() + 6) % 7;
  const cells: (DayActivity | null)[] = [...Array<null>(pad).fill(null), ...days];

  return (
    <div className="flex flex-col gap-2">
      <div className="grid w-fit grid-flow-col grid-rows-7 gap-[3px]" role="list" aria-label="Practice by day">
        {cells.map((day, i) =>
          day ? (
            <span key={day.day} role="listitem" title={label(day)} aria-label={label(day)} className={`size-3.5 rounded-[3px] ${SHADES[shade(day)]}`} />
          ) : (
            <span key={`pad-${i}`} className="size-3.5" />
          )
        )}
      </div>
      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
        Less
        {SHADES.map((s) => (
          <span key={s} className={`size-3 rounded-[3px] ${s}`} />
        ))}
        More
      </div>
    </div>
  );
}

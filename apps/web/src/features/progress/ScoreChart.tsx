import type { DayActivity } from "@fluentpilot/shared";
import { useState, useSyncExternalStore } from "react";

function shortDate(day: string) {
  return new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

const NARROW = "(max-width: 639px)";

function useNarrow() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(NARROW);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(NARROW).matches
  );
}

/**
 * Average pronunciation score per day: one bar per day, empty days left blank.
 * Phones show the last four weeks, so the bars stay wide enough to read.
 */
export function ScoreChart({ days: allDays }: { days: DayActivity[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const days = useNarrow() ? allDays.slice(-28) : allDays;
  const scored = days.filter((d) => d.score !== null);
  const shown = hover !== null ? days[hover] : null;

  if (scored.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No scores yet. Read a few sentences in the pronunciation drills and your scores will show here.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="h-5 text-sm" aria-live="polite">
        {shown ? (
          <>
            <span className="font-medium">{shortDate(shown.day)}:</span>{" "}
            {shown.score === null
              ? "no readings"
              : `average ${shown.score} from ${shown.readings} ${shown.readings === 1 ? "reading" : "readings"}`}
          </>
        ) : (
          <span className="text-muted-foreground">Point at a bar to see the day.</span>
        )}
      </p>
      <div className="flex gap-2">
        {/* Y axis: the score bands. */}
        <div className="relative h-40 w-6 shrink-0 text-right text-[10px] text-muted-foreground">
          {[100, 80, 50, 0].map((v) => (
            <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - v}%` }}>
              {v}
            </span>
          ))}
        </div>
        <div className="relative h-40 flex-1" onMouseLeave={() => setHover(null)}>
          {[80, 50].map((v) => (
            <div key={v} className="absolute inset-x-0 border-t border-dashed border-border" style={{ top: `${100 - v}%` }} />
          ))}
          <div className="absolute inset-x-0 bottom-0 border-t border-border" />
          <div className="absolute inset-0 flex items-end gap-[2px]">
            {days.map((d, i) => (
              <button
                key={d.day}
                type="button"
                className="flex h-full min-w-0 flex-1 items-end focus-visible:outline-none"
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                aria-label={`${shortDate(d.day)}: ${d.score === null ? "no readings" : `score ${d.score}`}`}
                tabIndex={d.score === null ? -1 : 0}
              >
                {d.score !== null && (
                  <span
                    className={`block w-full rounded-t-[4px] bg-primary transition-opacity ${hover !== null && hover !== i ? "opacity-50" : ""}`}
                    style={{ height: `${Math.max(d.score, 2)}%` }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="ml-8 flex justify-between text-[10px] text-muted-foreground">
        <span>{shortDate(days[0].day)}</span>
        <span>Today</span>
      </div>
      <details className="text-xs">
        <summary className="cursor-pointer text-muted-foreground">See the numbers</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="text-muted-foreground">
              <th className="font-normal">Day</th>
              <th className="font-normal">Average score</th>
              <th className="font-normal">Readings</th>
            </tr>
          </thead>
          <tbody>
            {scored.map((d) => (
              <tr key={d.day}>
                <td>{shortDate(d.day)}</td>
                <td>{d.score}</td>
                <td>{d.readings}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";

import { type Activity, TINTS } from "@/lib/activities";
import { cn } from "@/lib/utils";

export function ActivityIcon({ activity, className }: { activity: Activity; className?: string }) {
  const Icon = activity.icon;
  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", TINTS[activity.tint], className)}>
      <Icon className="size-5" strokeWidth={2.2} />
    </span>
  );
}

/** A tappable card for one activity, with an optional note such as "8 due". */
export function ActivityTile({ activity, note }: { activity: Activity; note?: string }) {
  return (
    <Link
      to={activity.to}
      className="group relative flex h-full flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-card transition-[box-shadow,transform,border-color] hover:-translate-y-0.5 hover:border-input hover:shadow-lift"
    >
      <span className="flex items-start justify-between gap-2">
        <ActivityIcon activity={activity} />
        {note ? (
          <span className="rounded-full bg-sun-soft px-2 py-0.5 text-xs font-semibold text-amber-900">{note}</span>
        ) : (
          <ArrowUpRight
            aria-hidden
            className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
          />
        )}
      </span>
      <span className="min-w-0">
        <span className="block font-display text-base font-semibold">{activity.title}</span>
        <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{activity.blurb}</span>
      </span>
    </Link>
  );
}

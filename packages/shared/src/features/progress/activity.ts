import { useQuery } from "@tanstack/react-query";

import { apiRequest } from "../../api/client";

export interface ActivityItem {
  kind: "speaking" | "review" | "reading";
  at: string;
  score: number | null;
  drill_id: string | null;
}

export interface ActivityResponse {
  since: string;
  items: ActivityItem[];
}

export function useActivity(days = 90) {
  return useQuery({
    queryKey: ["progress", "activity", days],
    queryFn: () => apiRequest<ActivityResponse>(`/progress/activity?days=${days}`),
  });
}

export interface DayActivity {
  /** Local date, YYYY-MM-DD. */
  day: string;
  speaking: number;
  reviews: number;
  readings: number;
  /** Average pronunciation score that day, or null with no readings. */
  score: number | null;
}

/** YYYY-MM-DD in the learner's own time zone. */
export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

/** One entry per day for the last ``count`` days, oldest first, ending today. */
export function dailyActivity(items: ActivityItem[], count: number, today = new Date()): DayActivity[] {
  const byDay = new Map<string, { speaking: number; reviews: number; scores: number[] }>();
  for (const item of items) {
    const key = dayKey(new Date(item.at));
    const entry = byDay.get(key) ?? { speaking: 0, reviews: 0, scores: [] };
    if (item.kind === "speaking") entry.speaking += 1;
    else if (item.kind === "review") entry.reviews += 1;
    else if (item.score !== null) entry.scores.push(item.score);
    byDay.set(key, entry);
  }
  return Array.from({ length: count }, (_, i) => {
    const day = dayKey(addDays(today, i - count + 1));
    const entry = byDay.get(day);
    const scores = entry?.scores ?? [];
    return {
      day,
      speaking: entry?.speaking ?? 0,
      reviews: entry?.reviews ?? 0,
      readings: scores.length,
      score: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
    };
  });
}

export function practised(day: DayActivity): boolean {
  return day.speaking + day.reviews + day.readings > 0;
}

/**
 * Days in a row with practice, up to today. A streak isn't broken until the
 * day is over, so with nothing yet today it counts up to yesterday.
 */
export function currentStreak(days: DayActivity[]): number {
  let index = days.length - 1;
  if (index >= 0 && !practised(days[index])) index -= 1;
  let streak = 0;
  while (index >= 0 && practised(days[index])) {
    streak += 1;
    index -= 1;
  }
  return streak;
}

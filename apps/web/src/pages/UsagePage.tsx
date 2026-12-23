import { useUsageReport, type DayUsage, type ProviderUsage, type UsageRow } from "@fluentpilot/shared";
import { Loader2 } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const KIND_LABELS: Record<string, string> = {
  chat: "Text AI",
  stt: "Speech-to-text",
  tts: "Voice",
  cache: "Repeated sentence, no AI request used",
};

const TASK_LABELS: Record<string, string> = {
  conversation: "Replies",
  grammar: "Grammar",
  vocabulary: "Vocabulary",
  pronunciation: "Pronunciation",
  accent: "Accent",
  writing: "Writing",
  interview_prep: "Interview",
};

/** Run on this PC, so they have no daily quota. */
const LOCAL_PROVIDERS = new Set(["ollama", "piper", "whisper"]);

const numberFormat = new Intl.NumberFormat();

function sumBy(rows: UsageRow[], key: (row: UsageRow) => string) {
  const totals = new Map<string, { requests: number; tokens: number }>();
  for (const row of rows) {
    const k = key(row);
    const total = totals.get(k) ?? { requests: 0, tokens: 0 };
    total.requests += row.requests;
    total.tokens += row.tokens;
    totals.set(k, total);
  }
  return [...totals.entries()].sort((a, b) => b[1].requests - a[1].requests);
}

function countKind(day: DayUsage, kind: string) {
  return day.rows.filter((r) => r.kind === kind).reduce((n, r) => n + r.requests, 0);
}

function formatDay(isoDate: string, index: number) {
  if (index === 0) return "Today";
  if (index === 1) return "Yesterday";
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function providerLabel(provider: string) {
  if (provider === "cache") return "Saved answers";
  return LOCAL_PROVIDERS.has(provider) ? `${provider} (this PC)` : provider;
}

function remainingText(info: ProviderUsage[keyof ProviderUsage]) {
  if (!info || info.remaining_requests == null) return null;
  const left = numberFormat.format(info.remaining_requests);
  return info.limit_requests != null
    ? `${left} of ${numberFormat.format(info.limit_requests)} left`
    : `${left} left`;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-xl font-semibold tabular-nums">{value}</div>
    </div>
  );
}

export function UsagePage() {
  const report = useUsageReport(7);

  if (report.isPending) {
    return (
      <AppShell>
        <div className="flex justify-center py-12 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" aria-label="Loading usage" />
        </div>
      </AppShell>
    );
  }

  if (report.isError) {
    return (
      <AppShell>
        <Card>
          <CardHeader>
            <CardTitle>Usage</CardTitle>
            <CardDescription className="break-words">{report.error.message}</CardDescription>
          </CardHeader>
        </Card>
      </AppShell>
    );
  }

  const { days, limits } = report.data;
  const today = days[0];
  const byService = sumBy(today.rows, (r) => [r.kind, r.provider, r.model].join("|"));
  const byTask = sumBy(
    today.rows.filter((r) => r.kind === "chat"),
    (r) => r.task,
  );
  const quotas = Object.entries(limits).flatMap(([provider, usage]) =>
    (["chat", "stt", "tts"] as const).flatMap((kind) => {
      const text = remainingText(usage[kind]);
      return text ? [{ provider, kind, text }] : [];
    }),
  );

  return (
    <AppShell>
      <div className="space-y-4 sm:space-y-6">
        <div>
          <h1 className="text-xl font-semibold sm:text-2xl">Usage</h1>
          <p className="text-sm text-muted-foreground">
            AI requests made by FluentPilot, counted in your time zone. Refreshes every minute.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          <Stat label="Text AI today" value={numberFormat.format(countKind(today, "chat"))} />
          <Stat label="Speech-to-text" value={numberFormat.format(countKind(today, "stt"))} />
          <Stat label="Voice" value={numberFormat.format(countKind(today, "tts"))} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Today by service</CardTitle>
            <CardDescription>Which provider and model answered.</CardDescription>
          </CardHeader>
          <CardContent>
            {byService.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing yet today.</p>
            ) : (
              <ul className="divide-y divide-border text-sm">
                {byService.map(([key, total]) => {
                  const [kind, provider, model] = key.split("|");
                  return (
                    <li key={key} className="flex items-start justify-between gap-3 py-2">
                      <div className="min-w-0">
                        <div className="font-medium break-words">{providerLabel(provider)}</div>
                        <div className="text-xs break-all text-muted-foreground">
                          {KIND_LABELS[kind] ?? kind}
                          {model ? ` · ${model}` : ""}
                        </div>
                      </div>
                      <div className="shrink-0 text-right tabular-nums">
                        <div>{numberFormat.format(total.requests)} requests</div>
                        {total.tokens > 0 && (
                          <div className="text-xs text-muted-foreground">
                            {numberFormat.format(total.tokens)} tokens
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Today by check</CardTitle>
              <CardDescription>Text AI requests per feature.</CardDescription>
            </CardHeader>
            <CardContent>
              {byTask.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nothing yet today.</p>
              ) : (
                <ul className="divide-y divide-border text-sm">
                  {byTask.map(([task, total]) => (
                    <li key={task} className="flex justify-between gap-3 py-2">
                      <span>{TASK_LABELS[task] ?? task}</span>
                      <span className="tabular-nums">{numberFormat.format(total.requests)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quota left</CardTitle>
              <CardDescription>
                As reported by each provider on its most recent call since the server started.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {quotas.length === 0 ? (
                <p className="text-sm text-muted-foreground">No provider has reported a limit yet.</p>
              ) : (
                <ul className="divide-y divide-border text-sm">
                  {quotas.map(({ provider, kind, text }) => (
                    <li key={`${provider}-${kind}`} className="flex justify-between gap-3 py-2">
                      <span className="min-w-0 break-words">
                        {provider} <span className="text-muted-foreground">· {KIND_LABELS[kind]}</span>
                      </span>
                      <span className="shrink-0 text-right tabular-nums">{text}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Last 7 days</CardTitle>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="pb-2 font-normal">Day</th>
                  <th className="pb-2 text-right font-normal">Text AI</th>
                  <th className="pb-2 text-right font-normal">
                    <span className="sm:hidden">STT</span>
                    <span className="hidden sm:inline">Speech-to-text</span>
                  </th>
                  <th className="pb-2 text-right font-normal">Voice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border tabular-nums">
                {days.map((day, index) => (
                  <tr key={day.date}>
                    <td className="py-2">{formatDay(day.date, index)}</td>
                    <td className="py-2 text-right">{numberFormat.format(countKind(day, "chat"))}</td>
                    <td className="py-2 text-right">{numberFormat.format(countKind(day, "stt"))}</td>
                    <td className="py-2 text-right">{numberFormat.format(countKind(day, "tts"))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

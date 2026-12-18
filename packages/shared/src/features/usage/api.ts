import { useQuery } from "@tanstack/react-query";

import { apiRequest } from "../../api/client";

import type { UsageReport } from "./types";

/** Requests per day for the last `days` days, in this device's time zone. */
export function useUsageReport(days = 7) {
  // getTimezoneOffset() is minutes *behind* UTC (300 at UTC-5); the API wants minutes ahead.
  const tzOffsetMinutes = -new Date().getTimezoneOffset();
  return useQuery({
    queryKey: ["usage", days, tzOffsetMinutes],
    queryFn: () =>
      apiRequest<UsageReport>(`/usage?days=${days}&tz_offset_minutes=${tzOffsetMinutes}`),
    refetchInterval: 60_000,
  });
}

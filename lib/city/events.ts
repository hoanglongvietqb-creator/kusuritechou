import type { CityEvent } from "@/lib/city/types";

/** The next ones first, going round the year from `month`. */
export function fromMonth(events: CityEvent[], month: number): CityEvent[] {
  const wait = (e: CityEvent) => (e.month - month + 12) % 12;
  return [...events].sort((a, b) => wait(a) - wait(b));
}

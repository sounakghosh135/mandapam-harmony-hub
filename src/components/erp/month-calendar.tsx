import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { iso } from "@/lib/erp-store";

export interface CalEvent {
  date: string;
  label: string;
  tone: "room" | "hall" | "checkin" | "checkout" | "blocked";
}

const toneCls: Record<CalEvent["tone"], string> = {
  room: "bg-[var(--info)] text-white",
  hall: "bg-gold text-maroon-deep",
  checkin: "bg-[var(--success)] text-white",
  checkout: "bg-primary text-primary-foreground",
  blocked: "bg-muted-foreground/70 text-white",
};

export const LEGEND: { tone: CalEvent["tone"]; label: string }[] = [
  { tone: "room", label: "Room booking" },
  { tone: "hall", label: "Hall booking" },
  { tone: "checkin", label: "Check-in" },
  { tone: "checkout", label: "Check-out" },
  { tone: "blocked", label: "Blocked" },
];

export function MonthCalendar({
  events,
  onSelectDate,
  selected,
}: {
  events: CalEvent[];
  onSelectDate?: (date: string) => void;
  selected?: string | undefined;
}) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const start = new Date(first);
    start.setDate(1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return { date: iso(d), inMonth: d.getMonth() === cursor.getMonth(), day: d.getDate() };
    });
  }, [cursor]);

  const byDate = useMemo(() => {
    const m: Record<string, CalEvent[]> = {};
    for (const e of events) (m[e.date] ??= []).push(e);
    return m;
  }, [events]);

  const todayIso = iso(new Date());

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          aria-label="Previous month"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-card"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <p className="font-display text-lg">
          {cursor.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
        </p>
        <button
          aria-label="Next month"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-card"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i} className="py-1">
            {d}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((c) => {
          const evs = byDate[c.date] ?? [];
          return (
            <button
              key={c.date}
              onClick={() => onSelectDate?.(c.date)}
              className={cn(
                "min-h-[62px] rounded-xl border p-1 text-left align-top transition sm:min-h-[92px] sm:p-2",
                c.inMonth ? "border-border bg-card" : "border-transparent bg-secondary/40",
                selected === c.date && "ring-2 ring-gold",
                c.date === todayIso && "border-primary",
              )}
            >
              <span
                className={cn(
                  "text-[11px] font-semibold sm:text-xs",
                  c.inMonth ? "text-foreground" : "text-muted-foreground/60",
                )}
              >
                {c.day}
              </span>
              <span className="mt-1 flex flex-wrap gap-0.5">
                {evs.slice(0, 3).map((e, i) => (
                  <span
                    key={i}
                    title={e.label}
                    className={cn(
                      "h-1.5 w-1.5 rounded-full sm:hidden",
                      toneCls[e.tone].split(" ")[0],
                    )}
                  />
                ))}
              </span>
              <span className="mt-1 hidden flex-col gap-1 sm:flex">
                {evs.slice(0, 2).map((e, i) => (
                  <span
                    key={i}
                    className={cn(
                      "truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                      toneCls[e.tone],
                    )}
                  >
                    {e.label}
                  </span>
                ))}
                {evs.length > 2 && (
                  <span className="text-[10px] text-muted-foreground">+{evs.length - 2} more</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        {LEGEND.map((l) => (
          <span key={l.tone} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={cn("h-2.5 w-2.5 rounded-full", toneCls[l.tone].split(" ")[0])} />
            {l.label}
          </span>
        ))}
      </div>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageIntro, Panel, Pill } from "@/components/erp/ui";
import { MonthCalendar, type CalEvent } from "@/components/erp/month-calendar";
import { inr, prettyDate, useErp } from "@/lib/erp-store";

export const Route = createFileRoute("/_authenticated/calendar")({
  head: () => ({
    meta: [
      { title: "Booking Calendar — Mandapam ERP" },
      {
        name: "description",
        content: "Monthly view of room bookings, hall events, arrivals, departures and blocked dates.",
      },
      { property: "og:title", content: "Booking Calendar — Mandapam ERP" },
      { property: "og:description", content: "One calendar for rooms, hall and blocked dates." },
    ],
  }),
  component: CalendarPage,
});

function CalendarPage() {
  const s = useErp();
  const [selected, setSelected] = useState<string | undefined>(undefined);

  const events: CalEvent[] = [
    ...s.roomBookings
      .filter((b) => b.status !== "cancelled")
      .flatMap((b) => [
        { date: b.checkIn, label: `In · ${b.customer.split(" ")[0]}`, tone: "checkin" as const },
        { date: b.checkOut, label: `Out · ${b.customer.split(" ")[0]}`, tone: "checkout" as const },
        { date: b.checkIn, label: `Room ${b.roomId.replace("R", "")}`, tone: "room" as const },
      ]),
    ...s.hallBookings
      .filter((b) => b.status !== "cancelled")
      .map((b) => ({ date: b.date, label: b.eventType, tone: "hall" as const })),
    ...s.blockedDates.map((d) => ({ date: d, label: "Blocked", tone: "blocked" as const })),
  ];

  const dayRooms = s.roomBookings.filter(
    (b) => selected && (b.checkIn === selected || b.checkOut === selected) && b.status !== "cancelled",
  );
  const dayHall = s.hallBookings.filter((b) => selected && b.date === selected);

  return (
    <div className="space-y-5">
      <PageIntro title="Calendar" subtitle="Rooms, hall events, arrivals and departures" />

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Panel>
          <MonthCalendar events={events} selected={selected} onSelectDate={setSelected} />
        </Panel>

        <Panel title={selected ? prettyDate(selected) : "Select a date"}>
          {!selected && (
            <p className="text-sm text-muted-foreground">
              Tap any date to see arrivals, departures and events for that day.
            </p>
          )}
          {selected && dayRooms.length === 0 && dayHall.length === 0 && (
            <p className="text-sm text-muted-foreground">Nothing scheduled on this date.</p>
          )}
          <div className="space-y-3">
            {dayHall.map((b) => (
              <div key={b.id} className="rounded-xl border border-border p-3">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <p className="truncate font-semibold">{b.eventType}</p>
                  <Pill status={b.status} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {b.customer} · {b.guests} guests · {inr(b.total)}
                </p>
              </div>
            ))}
            {dayRooms.map((b) => (
              <div key={b.id + b.checkIn} className="rounded-xl border border-border p-3">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <p className="truncate font-semibold">{b.customer}</p>
                  <Pill status={b.checkIn === selected ? "checked-in" : "checked-out"} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Room {b.roomId.replace("R", "")} · {b.checkIn === selected ? "arrival" : "departure"} ·{" "}
                  {inr(b.total)}
                </p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

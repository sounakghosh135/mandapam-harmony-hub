import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PartyPopper, Ban, CalendarPlus } from "lucide-react";
import { PageIntro, Panel, Pill, StatCard, Modal, Field, inputCls, btn, Empty } from "@/components/erp/ui";
import { MonthCalendar, type CalEvent } from "@/components/erp/month-calendar";
import { actions, inr, prettyDate, today, useErp, type PaymentMode } from "@/lib/erp-store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hall")({
  head: () => ({
    meta: [
      { title: "Banquet Hall — Mandapam ERP" },
      {
        name: "description",
        content: "Banquet hall availability, booking calendar, blocked dates and event pipeline.",
      },
      { property: "og:title", content: "Banquet Hall — Mandapam ERP" },
      { property: "og:description", content: "Manage the Mandapam banquet hall calendar and events." },
    ],
  }),
  component: HallPage,
});

function HallPage() {
  const s = useErp();
  const t = today();
  const [selected, setSelected] = useState(t);
  const [openForm, setOpenForm] = useState(false);

  const active = s.hallBookings.filter((b) => b.status === "reserved");
  const todayBooking = active.find((b) => b.date === t);
  const upcoming = active.filter((b) => b.date >= t).sort((a, b) => a.date.localeCompare(b.date));
  const pending = active.reduce((sum, b) => sum + Math.max(0, b.total - b.advance), 0);

  const events: CalEvent[] = [
    ...active.map((b) => ({ date: b.date, label: b.eventType, tone: "hall" as const })),
    ...s.blockedDates.map((d) => ({ date: d, label: "Blocked", tone: "blocked" as const })),
  ];

  const selectedBooking = active.find((b) => b.date === selected);
  const isBlocked = s.blockedDates.includes(selected);

  return (
    <div className="space-y-5">
      <PageIntro
        title="Banquet Hall"
        subtitle="Mandapam Grand Hall · capacity 400 guests"
        action={
          <button onClick={() => setOpenForm(true)} className={btn.gold}>
            <CalendarPlus className="h-4 w-4" /> Book hall
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Today"
          value={todayBooking ? "Booked" : "Available"}
          hint={todayBooking?.eventType ?? "open for enquiry"}
          tone={todayBooking ? "danger" : "success"}
          icon={<PartyPopper className="h-4 w-4" />}
        />
        <StatCard label="Upcoming events" value={upcoming.length} tone="info" />
        <StatCard label="Blocked dates" value={s.blockedDates.length} />
        <StatCard label="Pending dues" value={inr(pending)} tone="gold" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Booking calendar">
          <MonthCalendar events={events} selected={selected} onSelectDate={setSelected} />
        </Panel>

        <div className="space-y-4">
          <Panel title={prettyDate(selected)}>
            {selectedBooking ? (
              <div className="space-y-2 text-sm">
                <p className="font-display text-lg">{selectedBooking.eventType}</p>
                <p className="text-muted-foreground">
                  {selectedBooking.customer} · {selectedBooking.guests} guests
                </p>
                <p>
                  {inr(selectedBooking.advance)} advance of {inr(selectedBooking.total)}
                </p>
                <Pill status={selectedBooking.status} />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                {isBlocked ? "This date is blocked for maintenance." : "Hall is free on this date."}
              </p>
            )}
            <button
              onClick={() => {
                actions.toggleBlockedDate(selected);
                toast.success(isBlocked ? "Date unblocked" : "Date blocked");
              }}
              className={cn(btn.ghost, "mt-4 w-full")}
            >
              <Ban className="h-4 w-4" /> {isBlocked ? "Unblock date" : "Block date"}
            </button>
          </Panel>

          <Panel title="Upcoming events">
            {upcoming.length === 0 ? (
              <Empty text="No upcoming hall bookings" />
            ) : (
              <ul className="space-y-2">
                {upcoming.map((b) => (
                  <li
                    key={b.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-secondary/60 px-3 py-2.5"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{b.eventType}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {prettyDate(b.date)} · {b.customer}
                      </span>
                    </span>
                    <span className="text-xs font-semibold">{inr(b.total)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>

      <HallBookingModal open={openForm} onClose={() => setOpenForm(false)} date={selected} />
    </div>
  );
}

export function HallBookingModal({
  open,
  onClose,
  date,
}: {
  open: boolean;
  onClose: () => void;
  date?: string;
}) {
  const s = useErp();
  const [form, setForm] = useState({
    customer: "",
    phone: "",
    aadhaar: "",
    eventType: "Wedding Reception",
    date: date ?? today(),
    guests: 150,
    total: s.settings.hallPrice,
    advance: 0,
    mode: "UPI" as PaymentMode,
  });

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.customer || !form.phone) {
      toast.error("Customer name and phone are required");
      return;
    }
    actions.addHallBooking(form);
    toast.success("Hall booking created");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="New hall booking" wide>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Customer name">
          <input
            className={inputCls}
            value={form.customer}
            onChange={(e) => set("customer", e.target.value)}
          />
        </Field>
        <Field label="Phone number">
          <input
            className={inputCls}
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
          />
        </Field>
        <Field label="Aadhaar number">
          <input
            className={inputCls}
            value={form.aadhaar}
            onChange={(e) => set("aadhaar", e.target.value)}
          />
        </Field>
        <Field label="Event type">
          <select
            className={inputCls}
            value={form.eventType}
            onChange={(e) => set("eventType", e.target.value)}
          >
            {["Wedding Reception", "Engagement", "Birthday", "Corporate Meet", "Conference", "Other"].map(
              (o) => (
                <option key={o}>{o}</option>
              ),
            )}
          </select>
        </Field>
        <Field label="Event date">
          <input
            type="date"
            className={inputCls}
            value={form.date}
            onChange={(e) => set("date", e.target.value)}
          />
        </Field>
        <Field label="Guest count">
          <input
            type="number"
            className={inputCls}
            value={form.guests}
            onChange={(e) => set("guests", Number(e.target.value))}
          />
        </Field>
        <Field label="Total amount">
          <input
            type="number"
            className={inputCls}
            value={form.total}
            onChange={(e) => set("total", Number(e.target.value))}
          />
        </Field>
        <Field label="Advance paid">
          <input
            type="number"
            className={inputCls}
            value={form.advance}
            onChange={(e) => set("advance", Number(e.target.value))}
          />
        </Field>
        <Field label="Payment mode">
          <select
            className={inputCls}
            value={form.mode}
            onChange={(e) => set("mode", e.target.value as PaymentMode)}
          >
            {["Cash", "UPI", "Card"].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </Field>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Pending after advance: {inr(Math.max(0, form.total - form.advance))}
      </p>
      <button onClick={submit} className={cn(btn.primary, "mt-4 w-full")}>
        Create booking
      </button>
    </Modal>
  );
}

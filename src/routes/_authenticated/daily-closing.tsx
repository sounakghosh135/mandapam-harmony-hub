import { createFileRoute } from "@tanstack/react-router";
import { PageIntro, Panel, StatCard, btn } from "@/components/erp/ui";
import { inr, prettyDate, today, useErp } from "@/lib/erp-store";
import { Printer } from "lucide-react";

export const Route = createFileRoute("/_authenticated/daily-closing")({
  head: () => ({
    meta: [
      { title: "Daily Closing — Mandapam ERP" },
      { name: "description", content: "End-of-day revenue summary across rooms, hall and restaurant with cash count." },
      { property: "og:title", content: "Daily Closing — Mandapam ERP" },
      { property: "og:description", content: "Close the day with a full revenue and collection summary." },
    ],
  }),
  component: ClosingPage,
});

function ClosingPage() {
  const s = useErp();
  const t = today();
  const todays = s.payments.filter((p) => p.date === t);
  const sum = (f: (p: (typeof todays)[number]) => boolean) =>
    todays.filter(f).reduce((x, p) => x + p.amount, 0);

  return (
    <div className="space-y-5">
      <PageIntro
        title="Daily closing"
        subtitle={prettyDate(t)}
        action={
          <button onClick={() => window.print()} className={btn.gold}>
            <Printer className="h-4 w-4" /> Print report
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Rooms" value={inr(sum((p) => p.source === "Room"))} />
        <StatCard label="Hall" value={inr(sum((p) => p.source === "Hall"))} tone="gold" />
        <StatCard label="Restaurant" value={inr(sum((p) => p.source === "Restaurant"))} tone="info" />
        <StatCard label="Total" value={inr(sum(() => true))} tone="success" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Collections by mode">
          <ul className="space-y-2 text-sm">
            {(["Cash", "UPI", "Card"] as const).map((m) => (
              <li key={m} className="flex items-center justify-between rounded-xl bg-secondary/60 px-3 py-2.5">
                <span className="font-medium">{m}</span>
                <span className="font-display text-lg">{inr(sum((p) => p.mode === m))}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Today's activity">
          <ul className="space-y-2 text-sm">
            <Row label="Payments recorded" value={String(todays.length)} />
            <Row label="Check-ins" value={String(s.roomBookings.filter((b) => b.checkIn === t).length)} />
            <Row label="Check-outs" value={String(s.roomBookings.filter((b) => b.checkOut === t).length)} />
            <Row label="Hall events" value={String(s.hallBookings.filter((b) => b.date === t).length)} />
            <Row label="Orders punched" value={String(s.orders.filter((o) => o.createdAt.slice(0, 10) === t).length)} />
            <Row label="Open bills" value={String(s.orders.filter((o) => !o.paid).length)} />
          </ul>
        </Panel>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center justify-between border-b border-border pb-2 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </li>
  );
}

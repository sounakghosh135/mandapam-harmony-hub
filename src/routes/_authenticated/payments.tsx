import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { PageIntro, Panel, Pill, StatCard, Modal, Field, inputCls, btn, Empty } from "@/components/erp/ui";
import { actions, inr, prettyDate, useErp, useMetrics, type PaymentMode } from "@/lib/erp-store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/payments")({
  head: () => ({
    meta: [
      { title: "Payments — Mandapam ERP" },
      {
        name: "description",
        content: "Track room, hall and restaurant collections by cash, UPI and card with pending dues.",
      },
      { property: "og:title", content: "Payments — Mandapam ERP" },
      { property: "og:description", content: "Collections, advances and pending dues in one ledger." },
    ],
  }),
  component: PaymentsPage,
});

const SOURCES = ["All", "Room", "Hall", "Restaurant"] as const;

function PaymentsPage() {
  const s = useErp();
  const m = useMetrics();
  const [src, setSrc] = useState<(typeof SOURCES)[number]>("All");
  const [collect, setCollect] = useState<null | {
    source: "Room" | "Hall";
    ref: string;
    customer: string;
    due: number;
  }>(null);
  const [amount, setAmount] = useState(0);
  const [mode, setMode] = useState<PaymentMode>("Cash");

  const list = s.payments.filter((p) => src === "All" || p.source === src);
  const byMode = (["Cash", "UPI", "Card"] as const).map((mm, i) => ({
    name: mm,
    value: s.payments.filter((p) => p.mode === mm).reduce((t, p) => t + p.amount, 0),
    fill: `var(--chart-${i + 1})`,
  }));

  const dues = [
    ...s.roomBookings
      .filter((b) => b.status === "reserved" || b.status === "checked-in")
      .map((b) => ({
        source: "Room" as const,
        ref: b.id,
        customer: b.customer,
        due: Math.max(0, b.total - b.advance),
      })),
    ...s.hallBookings
      .filter((b) => b.status === "reserved")
      .map((b) => ({
        source: "Hall" as const,
        ref: b.id,
        customer: b.customer,
        due: Math.max(0, b.total - b.advance),
      })),
  ].filter((d) => d.due > 0);

  return (
    <div className="space-y-5">
      <PageIntro title="Payments" subtitle="Advances, collections and outstanding dues" />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Collected today" value={inr(m.todayRevenue)} tone="success" />
        <StatCard label="Room dues" value={inr(m.pendingRooms)} tone="danger" />
        <StatCard label="Hall dues" value={inr(m.pendingHall)} tone="gold" />
        <StatCard label="Restaurant dues" value={inr(m.pendingRestaurant)} tone="info" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.6fr]">
        <Panel title="Method split">
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byMode} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                  {byMode.map((d) => (
                    <Cell key={d.name} fill={d.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => inr(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="space-y-1.5 text-sm">
            {byMode.map((d) => (
              <li key={d.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.fill }} />
                  {d.name}
                </span>
                <span className="font-semibold">{inr(d.value)}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Outstanding dues">
          {dues.length === 0 ? (
            <Empty text="No pending dues" />
          ) : (
            <div className="space-y-2">
              {dues.map((d) => (
                <div
                  key={d.ref}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-border px-3 py-2.5"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{d.customer}</span>
                    <span className="block text-xs text-muted-foreground">
                      {d.source} · {d.ref} · due {inr(d.due)}
                    </span>
                  </span>
                  <button
                    onClick={() => {
                      setCollect(d);
                      setAmount(d.due);
                    }}
                    className={btn.chip}
                  >
                    Collect
                  </button>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Payment history">
        <div className="no-scrollbar -mx-1 mb-3 flex gap-2 overflow-x-auto px-1">
          {SOURCES.map((f) => (
            <button
              key={f}
              onClick={() => setSrc(f)}
              className={cn(btn.chip, "shrink-0", src === f && "border-gold bg-accent")}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="space-y-2 lg:hidden">
          {list.map((p) => (
            <div key={p.id} className="rounded-xl border border-border p-3">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{p.customer}</span>
                  <span className="block text-xs text-muted-foreground">
                    {p.source} · {p.ref} · {prettyDate(p.date)}
                  </span>
                </span>
                <span className="text-right">
                  <span className="block font-semibold">{inr(p.amount)}</span>
                  <span className="text-xs text-muted-foreground">{p.mode}</span>
                </span>
              </div>
              <div className="mt-2">
                <Pill status={p.status} />
              </div>
            </div>
          ))}
        </div>

        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-secondary/70 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-3">Payment</th>
                <th className="px-3 py-3">Source</th>
                <th className="px-3 py-3">Customer</th>
                <th className="px-3 py-3">Date</th>
                <th className="px-3 py-3">Mode</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="border-t border-border">
                  <td className="px-3 py-3 font-semibold">{p.id}</td>
                  <td className="px-3 py-3">{p.source}</td>
                  <td className="px-3 py-3">{p.customer}</td>
                  <td className="px-3 py-3 text-muted-foreground">{prettyDate(p.date)}</td>
                  <td className="px-3 py-3">{p.mode}</td>
                  <td className="px-3 py-3">
                    <Pill status={p.status} />
                  </td>
                  <td className="px-3 py-3 text-right font-semibold">{inr(p.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal open={!!collect} onClose={() => setCollect(null)} title="Collect payment">
        {collect && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {collect.customer} · {collect.ref} · due {inr(collect.due)}
            </p>
            <Field label="Amount">
              <input
                type="number"
                className={inputCls}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
              />
            </Field>
            <Field label="Mode">
              <div className="grid grid-cols-3 gap-2">
                {(["Cash", "UPI", "Card"] as PaymentMode[]).map((mm) => (
                  <button
                    key={mm}
                    onClick={() => setMode(mm)}
                    className={cn(
                      "h-11 rounded-xl border text-sm font-semibold",
                      mode === mm ? "border-gold bg-accent" : "border-border",
                    )}
                  >
                    {mm}
                  </button>
                ))}
              </div>
            </Field>
            <button
              onClick={() => {
                actions.collectPayment({ ...collect, amount, mode });
                toast.success("Payment recorded");
                setCollect(null);
              }}
              className={cn(btn.primary, "w-full")}
            >
              Record payment
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

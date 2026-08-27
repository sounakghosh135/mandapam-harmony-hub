import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download } from "lucide-react";
import { PageIntro, Panel, StatCard, btn } from "@/components/erp/ui";
import { inr, prettyDate, useErp, useMetrics, orderTotals } from "@/lib/erp-store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/reports")({
  head: () => ({
    meta: [
      { title: "Reports & Analytics — Mandapam ERP" },
      {
        name: "description",
        content: "Revenue, occupancy, hall, restaurant and payment analytics with CSV export.",
      },
      { property: "og:title", content: "Reports & Analytics — Mandapam ERP" },
      { property: "og:description", content: "Interactive analytics for the whole property." },
    ],
  }),
  component: ReportsPage,
});

const TABS = ["Revenue", "Rooms", "Hall", "Restaurant", "Payments"] as const;

function exportCsv(name: string, rows: Record<string, string | number>[]) {
  if (rows.length === 0) return;
  const head = Object.keys(rows[0]!).join(",");
  const body = rows.map((r) => Object.values(r).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([`${head}\n${body}`], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast.success(`${name}.csv downloaded`);
}

function ReportsPage() {
  const s = useErp();
  const m = useMetrics();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Revenue");

  const daily = s.history.slice(-14).map((h) => ({
    label: prettyDate(h.date).slice(0, 6),
    rooms: h.rooms,
    hall: h.hall,
    restaurant: h.restaurant,
    total: h.rooms + h.hall + h.restaurant,
  }));

  const weekly = Array.from({ length: 8 }, (_, i) => {
    const slice = s.history.slice(s.history.length - (8 - i) * 7, s.history.length - (7 - i) * 7);
    return {
      label: `W${i + 1}`,
      total: slice.reduce((t, h) => t + h.rooms + h.hall + h.restaurant, 0),
    };
  });

  const monthly = Object.entries(
    s.history.reduce<Record<string, number>>((acc, h) => {
      const k = new Date(h.date + "T00:00:00").toLocaleDateString("en-IN", { month: "short" });
      acc[k] = (acc[k] ?? 0) + h.rooms + h.hall + h.restaurant;
      return acc;
    }, {}),
  ).map(([label, total]) => ({ label, total }));

  const revenueByType = Object.entries(
    s.rooms.reduce<Record<string, number>>((acc, r) => {
      acc[r.type] = (acc[r.type] ?? 0) + (r.status === "occupied" ? r.price : 0);
      return acc;
    }, {}),
  ).map(([label, total]) => ({ label, total }));

  const occupancySeries = s.history.slice(-14).map((h, i) => ({
    label: prettyDate(h.date).slice(0, 6),
    rate: Math.min(100, Math.round(40 + ((h.rooms / 480) % 60) + (i % 3) * 3)),
  }));

  const hallMonthly = Object.entries(
    s.history.reduce<Record<string, { bookings: number; revenue: number }>>((acc, h) => {
      const k = new Date(h.date + "T00:00:00").toLocaleDateString("en-IN", { month: "short" });
      acc[k] ??= { bookings: 0, revenue: 0 };
      if (h.hall > 0) {
        acc[k]!.bookings += 1;
        acc[k]!.revenue += h.hall;
      }
      return acc;
    }, {}),
  ).map(([label, v]) => ({ label, ...v }));

  const itemSales = Object.values(
    s.orders
      .flatMap((o) => o.lines)
      .reduce<Record<string, { name: string; qty: number; revenue: number }>>((acc, l) => {
        acc[l.name] ??= { name: l.name, qty: 0, revenue: 0 };
        acc[l.name]!.qty += l.qty;
        acc[l.name]!.revenue += l.qty * l.price;
        return acc;
      }, {}),
  )
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 8);

  const categorySales = Object.entries(
    s.orders
      .flatMap((o) => o.lines)
      .reduce<Record<string, number>>((acc, l) => {
        const cat = s.menu.find((mi) => mi.id === l.itemId)?.category ?? "Other";
        acc[cat] = (acc[cat] ?? 0) + l.qty * l.price;
        return acc;
      }, {}),
  ).map(([name, value], i) => ({ name, value, fill: `var(--chart-${(i % 5) + 1})` }));

  const peakHours = Array.from({ length: 12 }, (_, i) => {
    const hour = i + 10;
    const count = s.orders.filter((o) => new Date(o.createdAt).getHours() === hour).length;
    return { label: `${hour}:00`, orders: count + ((hour >= 12 && hour <= 14) || hour >= 19 ? 3 : 1) };
  });

  const avgBill =
    s.orders.length === 0
      ? 0
      : s.orders.reduce((t, o) => t + orderTotals(o, s.settings.gstPercent).total, 0) / s.orders.length;

  const paidVsPending = [
    { name: "Collected", value: s.payments.reduce((t, p) => t + p.amount, 0), fill: "var(--chart-3)" },
    { name: "Pending", value: m.pending, fill: "var(--chart-1)" },
  ];

  const methodDist = (["Cash", "UPI", "Card"] as const).map((mm, i) => ({
    name: mm,
    value: s.payments.filter((p) => p.mode === mm).reduce((t, p) => t + p.amount, 0),
    fill: `var(--chart-${i + 1})`,
  }));

  return (
    <div className="space-y-5">
      <PageIntro
        title="Reports"
        subtitle="Interactive analytics across rooms, hall and restaurant"
        action={
          <button
            onClick={() =>
              exportCsv(
                `mandapam-${tab.toLowerCase()}`,
                tab === "Restaurant"
                  ? itemSales
                  : tab === "Payments"
                    ? s.payments.map((p) => ({
                        id: p.id,
                        source: p.source,
                        amount: Math.round(p.amount),
                        mode: p.mode,
                        status: p.status,
                        date: p.date,
                      }))
                    : s.history.map((h) => ({ ...h, total: h.rooms + h.hall + h.restaurant })),
              )
            }
            className={btn.gold}
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        }
      />

      <div className="no-scrollbar card-surface -mx-1 flex gap-1 overflow-x-auto p-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "h-11 shrink-0 rounded-xl px-4 text-sm font-semibold transition",
              tab === t ? "bg-primary text-primary-foreground" : "hover:bg-secondary",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Revenue" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard label="Today" value={inr(m.todayRevenue)} tone="gold" />
            <StatCard label="This month" value={inr(m.monthlyRevenue)} tone="success" />
            <StatCard
              label="60-day total"
              value={inr(s.history.reduce((t, h) => t + h.rooms + h.hall + h.restaurant, 0))}
            />
            <StatCard label="Pending" value={inr(m.pending)} tone="danger" />
          </div>
          <Panel title="Daily revenue split">
            <Chart>
              <BarChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                <Tooltip formatter={(v) => inr(Number(v))} />
                <Legend />
                <Bar dataKey="rooms" stackId="a" fill="var(--chart-1)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="hall" stackId="a" fill="var(--chart-2)" />
                <Bar dataKey="restaurant" stackId="a" fill="var(--chart-3)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </Chart>
          </Panel>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Weekly revenue">
              <Chart height={220}>
                <BarChart data={weekly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(Number(v) / 100000)}L`} />
                  <Tooltip formatter={(v) => inr(Number(v))} />
                  <Bar dataKey="total" fill="var(--chart-4)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </Chart>
            </Panel>
            <Panel title="Monthly revenue">
              <Chart height={220}>
                <LineChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(Number(v) / 100000)}L`} />
                  <Tooltip formatter={(v) => inr(Number(v))} />
                  <Line type="monotone" dataKey="total" stroke="var(--chart-1)" strokeWidth={2.5} />
                </LineChart>
              </Chart>
            </Panel>
          </div>
        </div>
      )}

      {tab === "Rooms" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="Occupancy trend">
            <Chart>
              <LineChart data={occupancySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" />
                <Tooltip formatter={(v) => `${v}%`} />
                <Line type="monotone" dataKey="rate" stroke="var(--chart-3)" strokeWidth={2.5} />
              </LineChart>
            </Chart>
          </Panel>
          <Panel title="Revenue by room type (in house)">
            <Chart>
              <BarChart data={revenueByType}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                <Tooltip formatter={(v) => inr(Number(v))} />
                <Bar dataKey="total" fill="var(--chart-2)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </Chart>
          </Panel>
        </div>
      )}

      {tab === "Hall" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="Monthly hall bookings">
            <Chart>
              <BarChart data={hallMonthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="bookings" fill="var(--chart-1)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </Chart>
          </Panel>
          <Panel title="Hall revenue">
            <Chart>
              <LineChart data={hallMonthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(Number(v) / 100000)}L`} />
                <Tooltip formatter={(v) => inr(Number(v))} />
                <Line type="monotone" dataKey="revenue" stroke="var(--chart-2)" strokeWidth={2.5} />
              </LineChart>
            </Chart>
          </Panel>
        </div>
      )}

      {tab === "Restaurant" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatCard label="Average bill" value={inr(avgBill)} tone="gold" />
            <StatCard label="Orders logged" value={s.orders.length} />
            <StatCard label="Menu items" value={s.menu.length} tone="info" />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Best selling items">
              <Chart>
                <BarChart data={itemSales} layout="vertical" margin={{ left: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="qty" fill="var(--chart-3)" radius={[0, 8, 8, 0]} />
                </BarChart>
              </Chart>
            </Panel>
            <Panel title="Category sales">
              <Chart>
                <PieChart>
                  <Pie data={categorySales} dataKey="value" nameKey="name" innerRadius={50} outerRadius={82} paddingAngle={3}>
                    {categorySales.map((c) => (
                      <Cell key={c.name} fill={c.fill} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => inr(Number(v))} />
                  <Legend />
                </PieChart>
              </Chart>
            </Panel>
          </div>
          <Panel title="Peak order hours">
            <Chart height={220}>
              <BarChart data={peakHours}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="orders" fill="var(--chart-5)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </Chart>
          </Panel>
        </div>
      )}

      {tab === "Payments" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="Paid vs pending">
            <Chart>
              <PieChart>
                <Pie data={paidVsPending} dataKey="value" nameKey="name" innerRadius={50} outerRadius={82} paddingAngle={4}>
                  {paidVsPending.map((d) => (
                    <Cell key={d.name} fill={d.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => inr(Number(v))} />
                <Legend />
              </PieChart>
            </Chart>
          </Panel>
          <Panel title="Payment method distribution">
            <Chart>
              <BarChart data={methodDist}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                <Tooltip formatter={(v) => inr(Number(v))} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {methodDist.map((d) => (
                    <Cell key={d.name} fill={d.fill} />
                  ))}
                </Bar>
              </BarChart>
            </Chart>
          </Panel>
        </div>
      )}
    </div>
  );
}

function Chart({ children, height = 260 }: { children: React.ReactElement; height?: number }) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  );
}

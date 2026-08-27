import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BedDouble,
  CalendarCheck,
  CalendarX,
  IndianRupee,
  PartyPopper,
  UtensilsCrossed,
  Wrench,
  Clock,
  TrendingUp,
} from "lucide-react";
import { StatCard, Panel, Pill, PageIntro, Empty, btn } from "@/components/erp/ui";
import { useErp, useMetrics, inr, prettyDate, today, orderTotals } from "@/lib/erp-store";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Mandapam ERP" },
      {
        name: "description",
        content:
          "Live occupancy, hall status, restaurant orders, revenue and pending payments for Mandapam Grand.",
      },
      { property: "og:title", content: "Dashboard — Mandapam ERP" },
      {
        property: "og:description",
        content: "Rooms, banquet hall and restaurant performance in one control centre.",
      },
    ],
  }),
  component: Dashboard,
});

const CHART = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

function Dashboard() {
  const s = useErp();
  const m = useMetrics();

  const daily = s.history.slice(-14).map((h) => ({
    label: prettyDate(h.date).slice(0, 6),
    revenue: h.rooms + h.hall + h.restaurant,
    restaurant: h.restaurant,
  }));

  const monthly = Object.values(
    s.history.reduce<Record<string, { label: string; revenue: number }>>((acc, h) => {
      const key = h.date.slice(0, 7);
      const label = new Date(h.date + "T00:00:00").toLocaleDateString("en-IN", { month: "short" });
      acc[key] ??= { label, revenue: 0 };
      acc[key]!.revenue += h.rooms + h.hall + h.restaurant;
      return acc;
    }, {}),
  );

  const occupancy = [{ name: "Occupancy", value: m.occupancy, fill: "var(--chart-1)" }];

  const methodData = (["Cash", "UPI", "Card"] as const).map((mode, i) => ({
    name: mode,
    value: s.payments.filter((p) => p.mode === mode).reduce((sum, p) => sum + p.amount, 0),
    fill: CHART[i]!,
  }));

  return (
    <div className="space-y-5">
      <PageIntro
        title="Good day, Admin"
        subtitle={`${s.settings.business} · ${prettyDate(today())}`}
        action={
          <Link to="/bookings" className={btn.gold}>
            New booking
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Available"
          value={m.counts.available}
          hint="rooms ready"
          tone="success"
          icon={<BedDouble className="h-4 w-4" />}
        />
        <StatCard
          label="Occupied"
          value={m.counts.occupied}
          hint="in house"
          tone="danger"
          icon={<BedDouble className="h-4 w-4" />}
        />
        <StatCard
          label="Reserved"
          value={m.counts.reserved}
          hint="upcoming"
          tone="info"
          icon={<CalendarCheck className="h-4 w-4" />}
        />
        <StatCard
          label="Maintenance"
          value={m.counts.maintenance}
          hint="blocked rooms"
          icon={<Wrench className="h-4 w-4" />}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard
          label="Today revenue"
          value={inr(m.todayRevenue)}
          tone="gold"
          icon={<IndianRupee className="h-4 w-4" />}
        />
        <StatCard
          label="This month"
          value={inr(m.monthlyRevenue)}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <StatCard
          label="Pending dues"
          value={inr(m.pending)}
          tone="danger"
          icon={<IndianRupee className="h-4 w-4" />}
        />
        <StatCard
          label="Hall today"
          value={m.hallToday ? "Booked" : "Available"}
          hint={m.hallToday ? m.hallToday.eventType : "open for enquiry"}
          icon={<PartyPopper className="h-4 w-4" />}
        />
        <StatCard
          label="Active orders"
          value={m.activeOrders.length}
          hint="restaurant"
          icon={<UtensilsCrossed className="h-4 w-4" />}
        />
        <StatCard
          label="Occupancy"
          value={`${m.occupancy}%`}
          hint={`${s.rooms.length} keys`}
          icon={<BedDouble className="h-4 w-4" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Daily revenue (14 days)" className="lg:col-span-2">
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                <YAxis
                  tick={{ fontSize: 11 }}
                  stroke="var(--muted-foreground)"
                  tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
                />
                <Tooltip formatter={(v) => inr(Number(v))} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  fill="url(#rev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Occupancy rate">
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                data={occupancy}
                innerRadius="68%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
              >
                <RadialBar dataKey="value" cornerRadius={12} background />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <p className="-mt-[150px] text-center font-display text-3xl">{m.occupancy}%</p>
          <p className="mt-[110px] text-center text-xs text-muted-foreground">
            {m.counts.occupied + m.counts.reserved} of {s.rooms.length} rooms committed
          </p>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Monthly revenue">
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                <YAxis
                  tick={{ fontSize: 11 }}
                  stroke="var(--muted-foreground)"
                  tickFormatter={(v) => `${Math.round(Number(v) / 100000)}L`}
                />
                <Tooltip formatter={(v) => inr(Number(v))} />
                <Bar dataKey="revenue" fill="var(--chart-2)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Restaurant sales">
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                <YAxis
                  tick={{ fontSize: 11 }}
                  stroke="var(--muted-foreground)"
                  tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
                />
                <Tooltip formatter={(v) => inr(Number(v))} />
                <Line
                  type="monotone"
                  dataKey="restaurant"
                  stroke="var(--chart-3)"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Payment methods">
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={methodData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {methodData.map((d) => (
                    <Cell key={d.name} fill={d.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => inr(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4">
            {methodData.map((d) => (
              <span key={d.name} className="flex items-center gap-1.5 text-xs">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.fill }} />
                {d.name}
              </span>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Today's check-ins"
          action={
            <span className="text-xs text-muted-foreground">
              <CalendarCheck className="mr-1 inline h-3.5 w-3.5" />
              {m.todayCheckIns.length}
            </span>
          }
        >
          {m.todayCheckIns.length === 0 ? (
            <Empty text="No arrivals scheduled today" />
          ) : (
            <ul className="space-y-2">
              {m.todayCheckIns.map((b) => (
                <li
                  key={b.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-secondary/60 px-3 py-2.5"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{b.customer}</span>
                    <span className="block text-xs text-muted-foreground">
                      Room {b.roomId.replace("R", "")} · {b.guests} guests
                    </span>
                  </span>
                  <Pill status={b.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Today's check-outs"
          action={
            <span className="text-xs text-muted-foreground">
              <CalendarX className="mr-1 inline h-3.5 w-3.5" />
              {m.todayCheckOuts.length}
            </span>
          }
        >
          {m.todayCheckOuts.length === 0 ? (
            <Empty text="No departures scheduled today" />
          ) : (
            <ul className="space-y-2">
              {m.todayCheckOuts.map((b) => (
                <li
                  key={b.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-secondary/60 px-3 py-2.5"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{b.customer}</span>
                    <span className="block text-xs text-muted-foreground">
                      Due {inr(Math.max(0, b.total - b.advance))}
                    </span>
                  </span>
                  <Pill status={b.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Active orders"
          action={
            <Link to="/restaurant/orders" className={btn.chip}>
              Orders view
            </Link>
          }
        >
          {m.activeOrders.length === 0 ? (
            <Empty text="No active orders" />
          ) : (
            <ul className="space-y-2">
              {m.activeOrders.slice(0, 4).map((o) => (
                <li
                  key={o.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-secondary/60 px-3 py-2.5"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">
                      Table {o.tableId.replace("T-", "")} · {o.id}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      <Clock className="mr-1 inline h-3 w-3" />
                      {inr(orderTotals(o, s.settings.gstPercent).total)} · {o.lines.length} items
                    </span>
                  </span>
                  <Pill status={o.status} kind="order" />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Minus, StickyNote, Printer, Check } from "lucide-react";
import { PageIntro, Panel, Pill, Field, inputCls, btn, Empty } from "@/components/erp/ui";
import { printKot } from "@/components/erp/kot";
import {
  actions,
  inr,
  orderTotals,
  useErp,
  type Order,
  type OrderLine,
  type OrderStatus,
} from "@/lib/erp-store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/restaurant/orders")({
  head: () => ({
    meta: [
      { title: "Restaurant Orders — Mandapam ERP" },
      {
        name: "description",
        content: "Punch orders by table, confirm them and print the KOT for the kitchen.",
      },
      { property: "og:title", content: "Restaurant Orders — Mandapam ERP" },
      { property: "og:description", content: "Take orders and print kitchen order tickets." },
    ],
  }),
  component: OrdersPage,
});

const STATUSES: OrderStatus[] = ["new", "preparing", "ready", "served"];

function OrdersPage() {
  const s = useErp();
  const [tableId, setTableId] = useState(s.tables[0]?.id ?? "");
  const [lines, setLines] = useState<OrderLine[]>([]);
  const [notes, setNotes] = useState("");
  const [cat, setCat] = useState("All");
  const [lastId, setLastId] = useState<string | null>(null);

  const info = {
    business: s.settings.business,
    address: s.settings.address,
    phone: s.settings.phone,
  };
  const tableNo = (id: string) => s.tables.find((t) => t.id === id)?.number ?? id.replace("T-", "");

  const categories = ["All", ...Array.from(new Set(s.menu.map((m) => m.category)))];
  const available = s.menu.filter(
    (m) => m.enabled && !m.outOfStock && (cat === "All" || m.category === cat),
  );

  const add = (id: string) => {
    const item = s.menu.find((m) => m.id === id)!;
    setLines((ls) => {
      const found = ls.find((l) => l.itemId === id);
      return found
        ? ls.map((l) => (l.itemId === id ? { ...l, qty: l.qty + 1 } : l))
        : [...ls, { itemId: id, name: item.name, price: item.price, qty: 1 }];
    });
  };

  const step = (id: string, delta: number) =>
    setLines((ls) =>
      ls.map((l) => (l.itemId === id ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0),
    );

  const sub = lines.reduce((t, l) => t + l.price * l.qty, 0);

  const confirm = () => {
    if (!tableId || lines.length === 0) {
      toast.error("Pick a table and at least one item");
      return;
    }
    const order: Order = {
      id: "",
      tableId,
      lines: notes ? lines.map((l, i) => (i === 0 ? { ...l, notes } : l)) : lines,
      status: "new",
      createdAt: new Date().toISOString(),
      discount: 0,
      gst: true,
      paid: false,
    };
    const id = actions.saveOrder(order);
    setLastId(id);
    toast.success("Order confirmed — print the KOT");
    setLines([]);
    setNotes("");
  };

  const active = s.orders.filter((o) => !o.paid);
  const lastOrder = lastId ? s.orders.find((o) => o.id === lastId) : undefined;

  return (
    <div className="min-w-0 space-y-4 sm:space-y-5">
      <PageIntro title="Orders" subtitle={`${active.length} active orders on floor`} />

      {lastOrder && (
        <Panel className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-gold">
              <Check className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                Order {lastOrder.id} confirmed · Table {tableNo(lastOrder.tableId)}
              </p>
              <p className="text-xs text-muted-foreground">
                Print the KOT and hand it to the kitchen.
              </p>
            </div>
            <button
              onClick={() => printKot(lastOrder, tableNo(lastOrder.tableId), info)}
              className={cn(btn.primary, "w-full sm:w-auto")}
            >
              <Printer className="h-4 w-4" /> Print KOT
            </button>
          </div>
        </Panel>
      )}

      <div className="grid min-w-0 gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Panel title="Punch a new order" className="min-w-0">
          <div className="min-w-0 space-y-3">
            <Field label="Table">
              <select
                className={inputCls}
                value={tableId}
                onChange={(e) => setTableId(e.target.value)}
              >
                {s.tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    Table {t.number}
                  </option>
                ))}
              </select>
            </Field>

            <div className="no-scrollbar -mx-1 flex min-w-0 gap-2 overflow-x-auto px-1">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={cn(btn.chip, "shrink-0", cat === c && "border-gold bg-accent")}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="grid max-h-[320px] min-w-0 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {available.map((m) => (
                <button
                  key={m.id}
                  onClick={() => add(m.id)}
                  className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-border p-3 text-left transition hover:bg-secondary"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{m.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {m.category}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold">{inr(m.price)}</span>
                </button>
              ))}
            </div>
          </div>
        </Panel>

        <Panel title="Current order" className="min-w-0">
          {lines.length === 0 ? (
            <Empty text="Tap dishes to build the order" />
          ) : (
            <ul className="min-w-0 space-y-2">
              {lines.map((l) => (
                <li
                  key={l.itemId}
                  className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-secondary/60 px-3 py-2"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{l.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {inr(l.price)} × {l.qty} = {inr(l.price * l.qty)}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    <button
                      onClick={() => step(l.itemId, -1)}
                      aria-label="Decrease"
                      className="grid h-9 w-9 place-items-center rounded-lg border border-border"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold">{l.qty}</span>
                    <button
                      onClick={() => step(l.itemId, 1)}
                      aria-label="Increase"
                      className="grid h-9 w-9 place-items-center rounded-lg border border-border"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}

          <Field label="Kitchen notes" className="mt-3">
            <div className="relative min-w-0">
              <StickyNote className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="Less spicy, no onion…"
                className={cn(inputCls, "h-auto py-2.5 pl-9")}
              />
            </div>
          </Field>

          <div className="mt-3 flex items-center justify-between gap-2 text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-display text-xl">{inr(sub)}</span>
          </div>
          <button onClick={confirm} className={cn(btn.primary, "mt-3 w-full")}>
            <Check className="h-4 w-4" /> Confirm order
          </button>
        </Panel>
      </div>

      <Panel title="Active orders" className="min-w-0">
        {active.length === 0 ? (
          <Empty text="No open orders" />
        ) : (
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {active.map((o) => (
              <article key={o.id} className="min-w-0 rounded-2xl border border-border p-3">
                <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">Table {tableNo(o.tableId)}</p>
                    <p className="truncate text-xs text-muted-foreground">{o.id}</p>
                  </div>
                  <Pill status={o.status} kind="order" />
                </div>
                <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                  {o.lines.map((l) => (
                    <li key={l.itemId} className="truncate">
                      {l.qty} × {l.name}
                      {l.notes ? ` · ${l.notes}` : ""}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-sm font-semibold">
                  {inr(orderTotals(o, s.settings.gstPercent).total)}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {STATUSES.map((st) => (
                    <button
                      key={st}
                      onClick={() => actions.setOrderStatus(o.id, st)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize",
                        o.status === st ? "border-gold bg-accent" : "border-border",
                      )}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => printKot(o, tableNo(o.tableId), info)}
                  className={cn(btn.chip, "mt-2 w-full justify-center")}
                >
                  <Printer className="h-3.5 w-3.5" /> Print KOT
                </button>
              </article>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}

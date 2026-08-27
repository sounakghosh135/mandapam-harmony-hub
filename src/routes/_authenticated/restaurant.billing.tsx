import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageIntro, Panel, Field, inputCls, btn, Empty, Pill } from "@/components/erp/ui";
import { Invoice } from "@/components/erp/invoice";
import { actions, inr, orderTotals, useErp, type PaymentMode } from "@/lib/erp-store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/restaurant/billing")({
  head: () => ({
    meta: [
      { title: "Restaurant Billing — Mandapam ERP" },
      { name: "description", content: "Preview restaurant bills, apply discounts and GST, print or download invoices." },
      { property: "og:title", content: "Restaurant Billing — Mandapam ERP" },
      { property: "og:description", content: "Settle table bills with GST and discount controls." },
    ],
  }),
  component: BillingPage,
});

function BillingPage() {
  const s = useErp();
  const open = s.orders.filter((o) => !o.paid);
  const [selectedId, setSelectedId] = useState(open[0]?.id ?? "");
  const order = s.orders.find((o) => o.id === selectedId) ?? open[0];
  const [discount, setDiscount] = useState(s.settings.defaultDiscount);
  const [gst, setGst] = useState(true);
  const [mode, setMode] = useState<PaymentMode>("UPI");

  const totals = order
    ? orderTotals({ ...order, discount, gst }, s.settings.gstPercent)
    : { sub: 0, disc: 0, gst: 0, total: 0 };

  return (
    <div className="min-w-0 space-y-4 sm:space-y-5">
      <PageIntro title="Billing" subtitle={`${open.length} unsettled tables`} />

      {open.length === 0 && <Empty text="All tables are settled" />}

      {order && (
        <div className="grid min-w-0 gap-4 lg:grid-cols-[1fr_1.2fr]">
          <div className="min-w-0 space-y-4">
            <Panel title="Open bills" className="min-w-0">
              <div className="space-y-2">
                {open.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => setSelectedId(o.id)}
                    className={cn(
                      "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border px-3 py-2.5 text-left",
                      o.id === order.id ? "border-gold bg-accent" : "border-border",
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">
                        Table {o.tableId.replace("T-", "")} · {o.id}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {o.lines.length} items · {inr(orderTotals(o, s.settings.gstPercent).total)}
                      </span>
                    </span>
                    <Pill status={o.status} kind="order" />
                  </button>
                ))}
              </div>
            </Panel>

            <Panel title="Bill controls" className="min-w-0">
              <div className="space-y-3">
                <Field label="Discount %">
                  <input
                    type="number"
                    className={inputCls}
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                  />
                </Field>
                <button
                  onClick={() => setGst(!gst)}
                  className={cn(btn.ghost, "w-full", gst && "border-gold bg-accent")}
                >
                  GST {s.settings.gstPercent}% · {gst ? "applied" : "not applied"}
                </button>
                <Field label="Payment mode">
                  <div className="grid grid-cols-3 gap-2">
                    {(["Cash", "UPI", "Card"] as PaymentMode[]).map((m) => (
                      <button
                        key={m}
                        onClick={() => setMode(m)}
                        className={cn(
                          "h-11 rounded-xl border text-sm font-semibold",
                          mode === m ? "border-gold bg-accent" : "border-border",
                        )}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </Field>
                <div className="rounded-xl bg-secondary/60 p-3 text-sm">
                  <Line label="Subtotal" value={inr(totals.sub)} />
                  <Line label="Discount" value={`- ${inr(totals.disc)}`} />
                  <Line label="GST" value={inr(totals.gst)} />
                  <div className="gold-rule my-2" />
                  <Line label="Total" value={inr(totals.total)} bold />
                </div>
                <button
                  onClick={() => {
                    actions.settleOrder(order.id, mode, discount, gst);
                    toast.success(`Bill settled · ${inr(totals.total)}`);
                    setSelectedId("");
                  }}
                  className={cn(btn.primary, "w-full")}
                >
                  Mark paid ({mode})
                </button>
              </div>
            </Panel>
          </div>

          <Panel title="Invoice preview" className="min-w-0">
            <Invoice
              invoiceNo={`INV-${order.id}`}
              customer={`Table ${order.tableId.replace("T-", "")}`}
              meta={[{ label: "Order", value: order.id }]}
              lines={order.lines.map((l) => ({ desc: l.name, qty: l.qty, rate: l.price }))}
              discountPct={discount}
              gst={gst}
              paid={order.paid ? totals.total : 0}
              {...(order.paid && order.mode ? { mode: order.mode } : {})}
            />
          </Panel>
        </div>
      )}
    </div>
  );
}

function Line({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className={bold ? "font-semibold" : "text-muted-foreground"}>{label}</span>
      <span className={bold ? "font-display text-lg" : "font-medium"}>{value}</span>
    </div>
  );
}

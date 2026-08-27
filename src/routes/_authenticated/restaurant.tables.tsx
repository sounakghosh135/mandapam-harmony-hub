import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Trash2, Users } from "lucide-react";
import { PageIntro, Panel, Pill, btn, StatCard } from "@/components/erp/ui";
import { actions, orderTotals, inr, useErp, TABLE_STATUS_LABEL, type TableStatus } from "@/lib/erp-store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/restaurant/tables")({
  head: () => ({
    meta: [
      { title: "Restaurant Tables — Mandapam ERP" },
      { name: "description", content: "Live table status board with add and remove table controls." },
      { property: "og:title", content: "Restaurant Tables — Mandapam ERP" },
      { property: "og:description", content: "Track vacant, occupied and bill-pending tables." },
    ],
  }),
  component: TablesPage,
});

const STATUSES: TableStatus[] = ["vacant", "serving", "bill-pending"];

function TablesPage() {
  const s = useErp();
  const count = (st: TableStatus) => s.tables.filter((t) => t.status === st).length;

  return (
    <div className="min-w-0 space-y-4 sm:space-y-5">
      <PageIntro
        title="Tables"
        subtitle={`${s.tables.length} tables on floor`}
        action={
          <button
            onClick={() => {
              actions.addTable();
              toast.success("Table added");
            }}
            className={btn.gold}
          >
            <Plus className="h-4 w-4" /> Add table
          </button>
        }
      />

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatCard label="Vacant" value={count("vacant")} tone="success" />
        <StatCard label="Order serving" value={count("serving")} tone="gold" />
        <StatCard label="Bill pending" value={count("bill-pending")} tone="info" />
      </div>

      <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {s.tables.map((t) => {
          const order = s.orders.find((o) => o.tableId === t.id && !o.paid);
          return (
            <Panel key={t.id} className="space-y-3">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <div className="min-w-0">
                  <p className="font-display text-2xl">T{t.number}</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="h-3 w-3" /> {t.seats} seats
                  </p>
                </div>
                <button
                  onClick={() => {
                    actions.removeTable(t.id);
                    toast.success(`Table ${t.number} removed`);
                  }}
                  aria-label={`Remove table ${t.number}`}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-border text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <Pill status={t.status} kind="table" />
              {order && (
                <p className="text-xs text-muted-foreground">
                  {order.id} · {inr(orderTotals(order, s.settings.gstPercent).total)}
                </p>
              )}
              <div className="flex flex-wrap gap-1.5">
                {STATUSES.map((st) => (
                  <button
                    key={st}
                    onClick={() => actions.setTable(t.id, { status: st })}
                    className={cn(
                      "rounded-full border px-2 py-1 text-[10px] font-semibold capitalize",
                      t.status === st ? "border-gold bg-accent" : "border-border",
                    )}
                  >
                    {TABLE_STATUS_LABEL[st]}
                  </button>
                ))}
              </div>
              <Link to="/restaurant/orders" className={cn(btn.chip, "w-full justify-center")}>
                Take order
              </Link>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

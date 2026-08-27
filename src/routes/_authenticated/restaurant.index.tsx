import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { PageIntro, Panel, Modal, Field, inputCls, btn, Empty } from "@/components/erp/ui";
import { actions, inr, useErp, type MenuItem } from "@/lib/erp-store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/restaurant/")({
  head: () => ({
    meta: [
      { title: "Restaurant Menu — Mandapam ERP" },
      { name: "description", content: "Add, edit, price and toggle availability of restaurant menu items." },
      { property: "og:title", content: "Restaurant Menu — Mandapam ERP" },
      { property: "og:description", content: "Menu engineering for the Mandapam kitchen." },
    ],
  }),
  component: MenuPage,
});

const blank: MenuItem = {
  id: "",
  name: "",
  category: "Main Course",
  price: 0,
  enabled: true,
  outOfStock: false,
};

function MenuPage() {
  const { menu } = useErp();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [editing, setEditing] = useState<MenuItem | null>(null);

  const categories = ["All", ...Array.from(new Set(menu.map((m) => m.category)))];
  const list = menu.filter(
    (m) =>
      (cat === "All" || m.category === cat) && m.name.toLowerCase().includes(q.trim().toLowerCase()),
  );

  return (
    <div className="min-w-0 space-y-4 sm:space-y-5">
      <PageIntro
        title="Menu"
        subtitle={`${menu.length} items · ${menu.filter((m) => !m.enabled || m.outOfStock).length} unavailable`}
        action={
          <button onClick={() => setEditing(blank)} className={btn.gold}>
            <Plus className="h-4 w-4" /> Add item
          </button>
        }
      />

      <div className="card-surface space-y-3 p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search dishes"
            className={cn(inputCls, "pl-9")}
          />
        </div>
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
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
      </div>

      {list.length === 0 ? (
        <Empty text="No dishes found" />
      ) : (
        <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((m) => (
            <Panel key={m.id} className="space-y-3">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{m.name}</p>
                  <p className="text-xs text-muted-foreground">{m.category}</p>
                </div>
                <p className="font-display text-lg">{inr(m.price)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => actions.saveMenuItem({ ...m, enabled: !m.enabled })}
                  className={cn(
                    btn.chip,
                    m.enabled ? "border-gold bg-accent" : "text-muted-foreground",
                  )}
                >
                  {m.enabled ? "Enabled" : "Disabled"}
                </button>
                <button
                  onClick={() => actions.saveMenuItem({ ...m, outOfStock: !m.outOfStock })}
                  className={cn(btn.chip, m.outOfStock && "text-destructive")}
                >
                  {m.outOfStock ? "Out of stock" : "In stock"}
                </button>
                <button onClick={() => setEditing(m)} className={btn.chip}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  onClick={() => {
                    actions.deleteMenuItem(m.id);
                    toast.success(`${m.name} removed`);
                  }}
                  className={cn(btn.chip, "text-destructive")}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </Panel>
          ))}
        </div>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Edit item" : "Add menu item"}
      >
        {editing && (
          <ItemForm
            item={editing}
            onSave={(item) => {
              actions.saveMenuItem(item);
              toast.success("Menu saved");
              setEditing(null);
            }}
          />
        )}
      </Modal>
    </div>
  );
}

function ItemForm({ item, onSave }: { item: MenuItem; onSave: (i: MenuItem) => void }) {
  const [f, setF] = useState(item);
  return (
    <div className="space-y-3">
      <Field label="Dish name">
        <input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Category">
          <select className={inputCls} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
            {["Starters", "Main Course", "Rice", "Breads", "Thali", "Desserts", "Beverages"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="Price">
          <input
            type="number"
            className={inputCls}
            value={f.price}
            onChange={(e) => setF({ ...f, price: Number(e.target.value) })}
          />
        </Field>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => setF({ ...f, enabled: !f.enabled })}
          className={cn(btn.ghost, "flex-1", f.enabled && "border-gold bg-accent")}
        >
          {f.enabled ? "Enabled" : "Disabled"}
        </button>
        <button
          onClick={() => setF({ ...f, outOfStock: !f.outOfStock })}
          className={cn(btn.ghost, "flex-1", f.outOfStock && "text-destructive")}
        >
          {f.outOfStock ? "Out of stock" : "In stock"}
        </button>
      </div>
      <button onClick={() => onSave(f)} className={cn(btn.primary, "w-full")}>
        Save item
      </button>
    </div>
  );
}

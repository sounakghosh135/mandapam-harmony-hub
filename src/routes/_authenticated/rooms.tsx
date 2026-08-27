import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, IndianRupee, LayoutGrid, List, BedDouble } from "lucide-react";
import { PageIntro, Panel, Pill, StatCard, Modal, Field, inputCls, btn, Empty } from "@/components/erp/ui";
import { actions, inr, useErp, useMetrics, type Room, type RoomStatus } from "@/lib/erp-store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/rooms")({
  head: () => ({
    meta: [
      { title: "Room Management — Mandapam ERP" },
      {
        name: "description",
        content: "Search, filter and update room status, tariff and housekeeping state.",
      },
      { property: "og:title", content: "Room Management — Mandapam ERP" },
      { property: "og:description", content: "Live room inventory with tariff and status control." },
    ],
  }),
  component: RoomsPage,
});

const FILTERS: (RoomStatus | "all")[] = ["all", "available", "occupied", "reserved", "maintenance"];

function RoomsPage() {
  const { rooms } = useErp();
  const m = useMetrics();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<RoomStatus | "all">("all");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [editing, setEditing] = useState<Room | null>(null);
  const [price, setPrice] = useState(0);
  const [status, setStatus] = useState<RoomStatus>("available");

  const filtered = useMemo(
    () =>
      rooms.filter((r) => {
        const q = query.trim().toLowerCase();
        const matches =
          !q ||
          r.number.includes(q) ||
          r.type.toLowerCase().includes(q) ||
          (r.guest ?? "").toLowerCase().includes(q);
        return matches && (filter === "all" || r.status === filter);
      }),
    [rooms, query, filter],
  );

  const open = (room: Room) => {
    setEditing(room);
    setPrice(room.price);
    setStatus(room.status);
  };

  const save = () => {
    if (!editing) return;
    actions.setRoom(editing.id, { price, status, ...(status === "available" ? { guest: undefined } : {}) });
    toast.success(`Room ${editing.number} updated`);
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      <PageIntro title="Rooms" subtitle={`${rooms.length} keys · ${m.occupancy}% committed`} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Available" value={m.counts.available} tone="success" />
        <StatCard label="Occupied" value={m.counts.occupied} tone="danger" />
        <StatCard label="Reserved" value={m.counts.reserved} tone="info" />
        <StatCard label="Maintenance" value={m.counts.maintenance} />
      </div>

      <div className="card-surface space-y-3 p-3 sm:p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search room number, type or guest"
            className={cn(inputCls, "pl-9")}
          />
        </div>
        <div className="flex items-center gap-2">
          <div className="no-scrollbar -mx-1 flex flex-1 gap-2 overflow-x-auto px-1">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  btn.chip,
                  "shrink-0 capitalize",
                  filter === f && "border-gold bg-accent text-accent-foreground",
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            onClick={() => setView(view === "grid" ? "list" : "grid")}
            aria-label="Toggle view"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border"
          >
            {view === "grid" ? <List className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {filtered.length === 0 && <Empty text="No rooms match this filter" />}

      {view === "grid" ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {filtered.map((r) => (
            <button
              key={r.id}
              onClick={() => open(r)}
              className="card-surface p-4 text-left transition hover:shadow-lift active:scale-[0.99]"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-display text-2xl">{r.number}</span>
                <BedDouble className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {r.type} · Floor {r.floor}
              </p>
              <p className="mt-2 text-sm font-semibold">{inr(r.price)}/night</p>
              <div className="mt-3">
                <Pill status={r.status} kind="room" />
              </div>
              {r.guest && (
                <p className="mt-2 truncate text-xs text-muted-foreground">{r.guest}</p>
              )}
            </button>
          ))}
        </div>
      ) : (
        <Panel className="overflow-x-auto p-0 sm:p-0">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-secondary/70 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Room</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Tariff</th>
                <th className="px-4 py-3">Guest</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-t border-border">
                  <td className="px-4 py-3 font-semibold">{r.number}</td>
                  <td className="px-4 py-3 text-muted-foreground">{r.type}</td>
                  <td className="px-4 py-3">{inr(r.price)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{r.guest ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Pill status={r.status} kind="room" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => open(r)} className={btn.chip}>
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing ? `Room ${editing.number}` : ""}
      >
        <div className="space-y-4">
          <Field label="Tariff per night">
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className={cn(inputCls, "pl-9")}
              />
            </div>
          </Field>
          <Field label="Status">
            <div className="grid grid-cols-2 gap-2">
              {(["available", "occupied", "reserved", "maintenance"] as RoomStatus[]).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatus(st)}
                  className={cn(
                    "h-11 rounded-xl border text-sm font-semibold capitalize",
                    status === st ? "border-gold bg-accent" : "border-border bg-card",
                  )}
                >
                  {st}
                </button>
              ))}
            </div>
          </Field>
          <button onClick={save} className={cn(btn.primary, "w-full")}>
            Save changes
          </button>
        </div>
      </Modal>
    </div>
  );
}

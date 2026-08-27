import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, FileText, LogIn, LogOut, XCircle, Pencil } from "lucide-react";
import {
  PageIntro,
  Panel,
  Pill,
  Modal,
  Field,
  inputCls,
  btn,
  Empty,
} from "@/components/erp/ui";
import { Invoice } from "@/components/erp/invoice";
import { HallBookingModal } from "./hall";
import {
  actions,
  inr,
  prettyDate,
  today,
  addDays,
  useErp,
  type PaymentMode,
  type RoomBooking,
  type HallBooking,
} from "@/lib/erp-store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/bookings")({
  head: () => ({
    meta: [
      { title: "Bookings — Mandapam ERP" },
      {
        name: "description",
        content: "Manage room and banquet hall bookings, check-ins, check-outs and invoices.",
      },
      { property: "og:title", content: "Bookings — Mandapam ERP" },
      { property: "og:description", content: "Room and hall booking desk with invoicing." },
    ],
  }),
  component: BookingsPage,
});

function BookingsPage() {
  const s = useErp();
  const [tab, setTab] = useState<"rooms" | "hall">("rooms");
  const [roomForm, setRoomForm] = useState(false);
  const [hallForm, setHallForm] = useState(false);
  const [invoice, setInvoice] = useState<{ kind: "room" | "hall"; id: string } | null>(null);
  const [editRoom, setEditRoom] = useState<RoomBooking | null>(null);
  const [editHall, setEditHall] = useState<HallBooking | null>(null);

  const invRoom = s.roomBookings.find((b) => invoice?.kind === "room" && b.id === invoice.id);
  const invHall = s.hallBookings.find((b) => invoice?.kind === "hall" && b.id === invoice.id);

  return (
    <div className="space-y-5">
      <PageIntro
        title="Bookings"
        subtitle={`${s.roomBookings.length} room · ${s.hallBookings.length} hall records`}
      />

      <div className="card-surface flex gap-2 p-2">
        {(["rooms", "hall"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "h-11 flex-1 rounded-xl text-sm font-semibold capitalize transition",
              tab === t ? "bg-primary text-primary-foreground" : "hover:bg-secondary",
            )}
          >
            {t === "rooms" ? "Room bookings" : "Hall bookings"}
          </button>
        ))}
      </div>

      {tab === "rooms" ? (
        <Panel
          title="Room bookings"
          action={
            <button onClick={() => setRoomForm(true)} className={btn.chip}>
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          }
          className="overflow-hidden"
        >
          {s.roomBookings.length === 0 && <Empty text="No bookings yet" />}

          {/* mobile cards */}
          <div className="space-y-3 lg:hidden">
            {s.roomBookings.map((b) => (
              <article key={b.id} className="rounded-2xl border border-border p-3">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{b.customer}</p>
                    <p className="text-xs text-muted-foreground">
                      {b.id} · Room {b.roomId.replace("R", "")} · {b.guests} guests
                    </p>
                  </div>
                  <Pill status={b.status} />
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <Info label="Check-in" value={prettyDate(b.checkIn)} />
                  <Info label="Check-out" value={prettyDate(b.checkOut)} />
                  <Info label="Phone" value={b.phone} />
                  <Info label="Aadhaar" value={b.aadhaar} />
                  <Info label="Advance" value={`${inr(b.advance)} (${b.mode})`} />
                  <Info label="Pending" value={inr(Math.max(0, b.total - b.advance))} />
                </dl>
                <RoomActions
                  b={b}
                  onEdit={() => setEditRoom(b)}
                  onInvoice={() => setInvoice({ kind: "room", id: b.id })}
                />
              </article>
            ))}
          </div>

          {/* desktop table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="bg-secondary/70 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-3 py-3">Booking</th>
                  <th className="px-3 py-3">Guest</th>
                  <th className="px-3 py-3">Stay</th>
                  <th className="px-3 py-3">Advance</th>
                  <th className="px-3 py-3">Pending</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {s.roomBookings.map((b) => (
                  <tr key={b.id} className="border-t border-border align-top">
                    <td className="px-3 py-3">
                      <p className="font-semibold">{b.id}</p>
                      <p className="text-xs text-muted-foreground">Room {b.roomId.replace("R", "")}</p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium">{b.customer}</p>
                      <p className="text-xs text-muted-foreground">
                        {b.phone} · {b.aadhaar}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-xs">
                      {prettyDate(b.checkIn)}
                      <br />
                      {prettyDate(b.checkOut)}
                    </td>
                    <td className="px-3 py-3">
                      {inr(b.advance)}
                      <span className="block text-xs text-muted-foreground">{b.mode}</span>
                    </td>
                    <td className="px-3 py-3">{inr(Math.max(0, b.total - b.advance))}</td>
                    <td className="px-3 py-3">
                      <Pill status={b.status} />
                    </td>
                    <td className="px-3 py-3">
                      <RoomActions
                        b={b}
                        compact
                        onEdit={() => setEditRoom(b)}
                        onInvoice={() => setInvoice({ kind: "room", id: b.id })}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      ) : (
        <Panel
          title="Hall bookings"
          action={
            <button onClick={() => setHallForm(true)} className={btn.chip}>
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          }
        >
          {s.hallBookings.length === 0 && <Empty text="No hall bookings yet" />}
          <div className="space-y-3">
            {s.hallBookings.map((b) => (
              <article key={b.id} className="rounded-2xl border border-border p-3">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{b.eventType}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {b.id} · {b.customer} · {b.guests} guests
                    </p>
                  </div>
                  <Pill status={b.status} />
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                  <Info label="Event date" value={prettyDate(b.date)} />
                  <Info label="Phone" value={b.phone} />
                  <Info label="Aadhaar" value={b.aadhaar} />
                  <Info label="Total" value={inr(b.total)} />
                  <Info label="Advance" value={`${inr(b.advance)} (${b.mode})`} />
                  <Info label="Pending" value={inr(Math.max(0, b.total - b.advance))} />
                </dl>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button onClick={() => setEditHall(b)} className={btn.chip}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => {
                      actions.toggleBlockedDate(b.date);
                      toast.success("Blocked date toggled");
                    }}
                    className={btn.chip}
                  >
                    Block date
                  </button>
                  <button
                    onClick={() => setInvoice({ kind: "hall", id: b.id })}
                    className={btn.chip}
                  >
                    <FileText className="h-3.5 w-3.5" /> Invoice
                  </button>
                  {b.status === "reserved" && (
                    <button
                      onClick={() => {
                        actions.cancelHallBooking(b.id);
                        toast.success("Booking cancelled");
                      }}
                      className={cn(btn.chip, "text-destructive")}
                    >
                      <XCircle className="h-3.5 w-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </Panel>
      )}

      <RoomBookingModal open={roomForm} onClose={() => setRoomForm(false)} />
      <HallBookingModal open={hallForm} onClose={() => setHallForm(false)} />

      <Modal open={!!editRoom} onClose={() => setEditRoom(null)} title="Edit room booking">
        {editRoom && (
          <EditRoomForm
            booking={editRoom}
            onDone={() => {
              setEditRoom(null);
              toast.success("Booking updated");
            }}
          />
        )}
      </Modal>

      <Modal open={!!editHall} onClose={() => setEditHall(null)} title="Edit hall booking">
        {editHall && (
          <EditHallForm
            booking={editHall}
            onDone={() => {
              setEditHall(null);
              toast.success("Booking updated");
            }}
          />
        )}
      </Modal>

      <Modal open={!!invoice} onClose={() => setInvoice(null)} title="Invoice" wide>
        {invRoom && (
          <Invoice
            invoiceNo={`INV-${invRoom.id}`}
            customer={invRoom.customer}
            meta={[
              { label: "Room", value: invRoom.roomId.replace("R", "") },
              { label: "Stay", value: `${prettyDate(invRoom.checkIn)} → ${prettyDate(invRoom.checkOut)}` },
            ]}
            lines={[{ desc: `Room charges (${invRoom.guests} guests)`, qty: 1, rate: invRoom.total }]}
            paid={invRoom.advance}
            mode={invRoom.mode}
          />
        )}
        {invHall && (
          <Invoice
            invoiceNo={`INV-${invHall.id}`}
            customer={invHall.customer}
            meta={[
              { label: "Event", value: invHall.eventType },
              { label: "Date", value: prettyDate(invHall.date) },
            ]}
            lines={[{ desc: `Banquet hall — ${invHall.eventType}`, qty: 1, rate: invHall.total }]}
            paid={invHall.advance}
            mode={invHall.mode}
          />
        )}
      </Modal>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="truncate font-medium">{value}</dd>
    </div>
  );
}

function RoomActions({
  b,
  onEdit,
  onInvoice,
  compact,
}: {
  b: RoomBooking;
  onEdit: () => void;
  onInvoice: () => void;
  compact?: boolean;
}) {
  return (
    <div className={cn("flex flex-wrap gap-2", compact ? "mt-0" : "mt-3")}>
      <button onClick={onEdit} className={btn.chip}>
        <Pencil className="h-3.5 w-3.5" /> Edit
      </button>
      {b.status === "reserved" && (
        <button
          onClick={() => {
            actions.checkIn(b.id);
            toast.success("Checked in");
          }}
          className={btn.chip}
        >
          <LogIn className="h-3.5 w-3.5" /> Check in
        </button>
      )}
      {b.status === "checked-in" && (
        <button
          onClick={() => {
            actions.checkOut(b.id);
            toast.success("Checked out");
          }}
          className={btn.chip}
        >
          <LogOut className="h-3.5 w-3.5" /> Check out
        </button>
      )}
      <button onClick={onInvoice} className={btn.chip}>
        <FileText className="h-3.5 w-3.5" /> Invoice
      </button>
      {b.status !== "cancelled" && b.status !== "checked-out" && (
        <button
          onClick={() => {
            actions.cancelRoomBooking(b.id);
            toast.success("Booking cancelled");
          }}
          className={cn(btn.chip, "text-destructive")}
        >
          <XCircle className="h-3.5 w-3.5" /> Cancel
        </button>
      )}
    </div>
  );
}

function EditRoomForm({ booking, onDone }: { booking: RoomBooking; onDone: () => void }) {
  const [f, setF] = useState(booking);
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Customer">
          <input className={inputCls} value={f.customer} onChange={(e) => setF({ ...f, customer: e.target.value })} />
        </Field>
        <Field label="Phone">
          <input className={inputCls} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
        </Field>
        <Field label="Check-in">
          <input type="date" className={inputCls} value={f.checkIn} onChange={(e) => setF({ ...f, checkIn: e.target.value })} />
        </Field>
        <Field label="Check-out">
          <input type="date" className={inputCls} value={f.checkOut} onChange={(e) => setF({ ...f, checkOut: e.target.value })} />
        </Field>
        <Field label="Guests">
          <input type="number" className={inputCls} value={f.guests} onChange={(e) => setF({ ...f, guests: Number(e.target.value) })} />
        </Field>
        <Field label="Advance paid">
          <input type="number" className={inputCls} value={f.advance} onChange={(e) => setF({ ...f, advance: Number(e.target.value) })} />
        </Field>
      </div>
      <button
        className={cn(btn.primary, "w-full")}
        onClick={() => {
          actions.updateRoomBooking(booking.id, f);
          onDone();
        }}
      >
        Save booking
      </button>
    </div>
  );
}

function EditHallForm({ booking, onDone }: { booking: HallBooking; onDone: () => void }) {
  const [f, setF] = useState(booking);
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Customer">
          <input className={inputCls} value={f.customer} onChange={(e) => setF({ ...f, customer: e.target.value })} />
        </Field>
        <Field label="Event type">
          <input className={inputCls} value={f.eventType} onChange={(e) => setF({ ...f, eventType: e.target.value })} />
        </Field>
        <Field label="Event date">
          <input type="date" className={inputCls} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
        </Field>
        <Field label="Guests">
          <input type="number" className={inputCls} value={f.guests} onChange={(e) => setF({ ...f, guests: Number(e.target.value) })} />
        </Field>
        <Field label="Total">
          <input type="number" className={inputCls} value={f.total} onChange={(e) => setF({ ...f, total: Number(e.target.value) })} />
        </Field>
        <Field label="Advance">
          <input type="number" className={inputCls} value={f.advance} onChange={(e) => setF({ ...f, advance: Number(e.target.value) })} />
        </Field>
      </div>
      <button
        className={cn(btn.primary, "w-full")}
        onClick={() => {
          actions.updateHallBooking(booking.id, f);
          onDone();
        }}
      >
        Save booking
      </button>
    </div>
  );
}

function RoomBookingModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useErp();
  const free = s.rooms.filter((r) => r.status === "available");
  const [f, setF] = useState({
    customer: "",
    phone: "",
    aadhaar: "",
    roomId: "",
    checkIn: today(),
    checkOut: addDays(today(), 1),
    guests: 2,
    total: 0,
    advance: 0,
    mode: "UPI" as PaymentMode,
  });

  const room = s.rooms.find((r) => r.id === f.roomId);
  const nights = Math.max(
    1,
    Math.round(
      (new Date(f.checkOut).getTime() - new Date(f.checkIn).getTime()) / 86400000,
    ) || 1,
  );
  const computed = room ? room.price * nights : f.total;

  return (
    <Modal open={open} onClose={onClose} title="New room booking" wide>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Customer name">
          <input className={inputCls} value={f.customer} onChange={(e) => setF({ ...f, customer: e.target.value })} />
        </Field>
        <Field label="Phone number">
          <input className={inputCls} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
        </Field>
        <Field label="Aadhaar number">
          <input className={inputCls} value={f.aadhaar} onChange={(e) => setF({ ...f, aadhaar: e.target.value })} />
        </Field>
        <Field label="Room">
          <select className={inputCls} value={f.roomId} onChange={(e) => setF({ ...f, roomId: e.target.value })}>
            <option value="">Select a free room</option>
            {free.map((r) => (
              <option key={r.id} value={r.id}>
                {r.number} · {r.type} · {inr(r.price)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Check-in">
          <input type="date" className={inputCls} value={f.checkIn} onChange={(e) => setF({ ...f, checkIn: e.target.value })} />
        </Field>
        <Field label="Check-out">
          <input type="date" className={inputCls} value={f.checkOut} onChange={(e) => setF({ ...f, checkOut: e.target.value })} />
        </Field>
        <Field label="Guests">
          <input type="number" className={inputCls} value={f.guests} onChange={(e) => setF({ ...f, guests: Number(e.target.value) })} />
        </Field>
        <Field label="Advance paid">
          <input type="number" className={inputCls} value={f.advance} onChange={(e) => setF({ ...f, advance: Number(e.target.value) })} />
        </Field>
        <Field label="Payment mode">
          <select
            className={inputCls}
            value={f.mode}
            onChange={(e) => setF({ ...f, mode: e.target.value as PaymentMode })}
          >
            {["Cash", "UPI", "Card"].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </Field>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {nights} night(s) · total {inr(computed)} · pending {inr(Math.max(0, computed - f.advance))}
      </p>
      <button
        className={cn(btn.primary, "mt-4 w-full")}
        onClick={() => {
          if (!f.customer || !f.phone || !f.roomId) {
            toast.error("Name, phone and room are required");
            return;
          }
          actions.addRoomBooking({ ...f, total: computed });
          toast.success("Booking created");
          onClose();
        }}
      >
        Create booking
      </button>
    </Modal>
  );
}

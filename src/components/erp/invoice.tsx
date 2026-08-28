import { Printer, Download } from "lucide-react";
import { btn } from "./ui";
import { inr, prettyDate, today, useErp } from "@/lib/erp-store";
import { downloadBill, printBill, type BillPrintData } from "./bill-print";
import { cn } from "@/lib/utils";

export interface InvoiceLine {
  desc: string;
  qty: number;
  rate: number;
}

export function Invoice({
  invoiceNo,
  customer,
  meta,
  lines,
  discountPct = 0,
  gst = true,
  paid = 0,
  mode,
}: {
  invoiceNo: string;
  customer: string;
  meta?: { label: string; value: string }[];
  lines: InvoiceLine[];
  discountPct?: number;
  gst?: boolean;
  paid?: number;
  mode?: string;
}) {
  const s = useErp();
  const sub = lines.reduce((t, l) => t + l.qty * l.rate, 0);
  const disc = (sub * discountPct) / 100;
  const tax = gst ? ((sub - disc) * s.settings.gstPercent) / 100 : 0;
  const total = sub - disc + tax;

  const billData: BillPrintData = {
    invoiceNo,
    customer,
    ...(meta ? { meta } : {}),
    lines,
    business: s.settings.business,
    address: s.settings.address,
    phone: s.settings.phone,
    gstin: s.settings.gstin,
    gstPercent: s.settings.gstPercent,
    gst,
    discountPct,
    sub,
    disc,
    tax,
    total,
    paid,
    ...(mode ? { mode } : {}),
    date: prettyDate(today()),
  };

  return (
    <div>
      <div className="print-area card-surface overflow-hidden">
        <div className="bg-sidebar px-5 py-5 text-sidebar-foreground">
          <p className="font-display text-xl">{s.settings.business}</p>
          <p className="mt-1 text-xs opacity-80">{s.settings.address}</p>
          <p className="text-xs opacity-80">
            {s.settings.phone} · GSTIN {s.settings.gstin}
          </p>
        </div>
        <div className="grid gap-3 border-b border-border px-5 py-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Invoice</p>
            <p className="font-semibold">{invoiceNo}</p>
            <p className="mt-2 text-[11px] uppercase tracking-wide text-muted-foreground">Billed to</p>
            <p className="font-semibold">{customer}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Date</p>
            <p className="font-semibold">{prettyDate(today())}</p>
            {meta?.map((m) => (
              <p key={m.label} className="mt-1 text-xs text-muted-foreground">
                {m.label}: <span className="font-semibold text-foreground">{m.value}</span>
              </p>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[340px] text-sm">
            <thead className="bg-accent/60 text-left text-[11px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5 sm:px-5">Description</th>
                <th className="px-3 py-2.5 text-center">Qty</th>
                <th className="px-3 py-2.5 text-right">Rate</th>
                <th className="px-3 py-2.5 text-right sm:px-5">Amount</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((l, i) => (
                <tr key={i} className="border-t border-border">
                  <td className="px-3 py-2.5 sm:px-5">{l.desc}</td>
                  <td className="px-3 py-2.5 text-center">{l.qty}</td>
                  <td className="px-3 py-2.5 text-right">{inr(l.rate)}</td>
                  <td className="px-3 py-2.5 text-right font-semibold sm:px-5">{inr(l.qty * l.rate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-1.5 border-t border-border px-5 py-4 text-sm">
          <Row label="Subtotal" value={inr(sub)} />
          {discountPct > 0 && <Row label={`Discount (${discountPct}%)`} value={`- ${inr(disc)}`} />}
          {gst && <Row label={`GST (${s.settings.gstPercent}%)`} value={inr(tax)} />}
          <div className="gold-rule my-2" />
          <Row label="Total payable" value={inr(total)} bold />
          <Row label={`Paid${mode ? ` · ${mode}` : ""}`} value={inr(paid)} />
          <Row label="Balance" value={inr(Math.max(0, total - paid))} bold />
        </div>
        <p className="bg-secondary/70 px-5 py-3 text-center text-xs text-muted-foreground">
          Thank you for choosing {s.settings.business}
        </p>
      </div>

      <div className="print-hide mt-4 flex flex-wrap gap-2">
        <button onClick={() => printBill(billData)} className={btn.primary}>
          <Printer className="h-4 w-4" /> Print bill
        </button>
        <button onClick={() => downloadBill(billData)} className={cn(btn.ghost)}>
          <Download className="h-4 w-4" /> Download invoice
        </button>
      </div>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={bold ? "font-semibold" : "text-muted-foreground"}>{label}</span>
      <span className={bold ? "font-display text-lg" : "font-medium"}>{value}</span>
    </div>
  );
}

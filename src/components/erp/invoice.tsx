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

  const download = () => {
    const rows = lines
      .map(
        (l) =>
          `<tr><td>${l.desc}</td><td style="text-align:center">${l.qty}</td><td style="text-align:right">${inr(
            l.rate,
          )}</td><td style="text-align:right">${inr(l.qty * l.rate)}</td></tr>`,
      )
      .join("");
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${invoiceNo}</title>
<style>body{font-family:Georgia,serif;padding:32px;color:#231a17}h1{color:#7A1F1F;margin:0}table{width:100%;border-collapse:collapse;margin-top:18px}th,td{border-bottom:1px solid #ddd;padding:8px;font-size:14px}th{background:#faf5e9;text-align:left}.tot{margin-top:16px;font-size:15px}.g{color:#C9A227}</style></head>
<body><h1>${s.settings.business}</h1><p>${s.settings.address}<br/>${s.settings.phone} · GSTIN ${s.settings.gstin}</p>
<hr/><p><b>Invoice</b> ${invoiceNo}<br/><b>Date</b> ${prettyDate(today())}<br/><b>Customer</b> ${customer}</p>
<table><thead><tr><th>Description</th><th style="text-align:center">Qty</th><th style="text-align:right">Rate</th><th style="text-align:right">Amount</th></tr></thead><tbody>${rows}</tbody></table>
<div class="tot"><p>Subtotal: ${inr(sub)}</p><p>Discount: -${inr(disc)}</p><p>GST (${s.settings.gstPercent}%): ${inr(
      tax,
    )}</p><p><b>Total: ${inr(total)}</b></p><p>Paid: ${inr(paid)} ${mode ? `(${mode})` : ""}</p><p>Balance: ${inr(
      Math.max(0, total - paid),
    )}</p></div>
<p class="g">Thank you for choosing ${s.settings.business}</p></body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${invoiceNo}.html`;
    a.click();
    URL.revokeObjectURL(url);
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
        <button onClick={() => window.print()} className={btn.primary}>
          <Printer className="h-4 w-4" /> Print bill
        </button>
        <button onClick={download} className={cn(btn.ghost)}>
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

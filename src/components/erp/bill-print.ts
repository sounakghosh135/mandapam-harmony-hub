export interface BillPrintLine {
  desc: string;
  qty: number;
  rate: number;
}

export interface BillPrintData {
  invoiceNo: string;
  customer: string;
  meta?: { label: string; value: string }[];
  lines: BillPrintLine[];
  business: string;
  address?: string;
  phone?: string;
  gstin?: string;
  gstPercent: number;
  gst: boolean;
  discountPct: number;
  sub: number;
  disc: number;
  tax: number;
  total: number;
  paid: number;
  mode?: string;
  date: string;
}

const esc = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const money = (n: number) => `Rs.${Math.round(n).toLocaleString("en-IN")}`;

/** 80mm thermal bill, same layout language as the kitchen KOT slip. */
export function billHtml(d: BillPrintData, autoPrint = false) {
  const rows = d.lines
    .map(
      (l) =>
        `<tr><td class="q">${l.qty}</td><td>${esc(l.desc)}<div class="n">${money(
          l.rate,
        )} each</div></td><td class="a">${money(l.qty * l.rate)}</td></tr>`,
    )
    .join("");
  const line = (label: string, value: string, bold = false) =>
    `<div class="row${bold ? " b" : ""}"><span>${esc(label)}</span><span>${esc(value)}</span></div>`;
  const metaRows = (d.meta ?? [])
    .map((m) => `<div class="meta"><span>${esc(m.label)}</span><span>${esc(m.value)}</span></div>`)
    .join("");

  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(d.invoiceNo)}</title>
<style>
  @page { size: 80mm auto; margin: 4mm; }
  body { font-family: "Courier New", monospace; color: #000; width: 72mm; margin: 0 auto; }
  h1 { font-size: 15px; text-align: center; margin: 0 0 2px; letter-spacing: 1px; }
  .sub { text-align: center; font-size: 10px; margin: 0 0 6px; }
  .band { border-top: 2px dashed #000; border-bottom: 2px dashed #000; padding: 4px 0; text-align: center; font-size: 15px; font-weight: bold; }
  .meta { font-size: 11px; margin: 4px 0; display: flex; justify-content: space-between; }
  table { width: 100%; border-collapse: collapse; margin-top: 6px; }
  td { font-size: 13px; padding: 4px 0; border-bottom: 1px dotted #999; vertical-align: top; }
  td.q { width: 26px; font-weight: bold; }
  td.a { text-align: right; white-space: nowrap; }
  .n { font-size: 10px; font-style: italic; }
  .tot { margin-top: 8px; border-top: 2px dashed #000; padding-top: 6px; }
  .row { display: flex; justify-content: space-between; font-size: 12px; padding: 2px 0; }
  .row.b { font-size: 14px; font-weight: bold; }
  .foot { margin-top: 8px; text-align: center; font-size: 11px; border-top: 2px dashed #000; padding-top: 6px; }
</style></head>
<body>
  <h1>${esc(d.business)}</h1>
  <p class="sub">${esc(d.address ?? "")}${d.phone ? ` &middot; ${esc(d.phone)}` : ""}${
    d.gstin ? `<br/>GSTIN ${esc(d.gstin)}` : ""
  }</p>
  <div class="band">BILL &middot; ${esc(d.customer)}</div>
  <div class="meta"><span>${esc(d.invoiceNo)}</span><span>${esc(d.date)}</span></div>
  ${metaRows}
  <table><tbody>${rows}</tbody></table>
  <div class="tot">
    ${line("Subtotal", money(d.sub))}
    ${d.discountPct > 0 ? line(`Discount (${d.discountPct}%)`, `- ${money(d.disc)}`) : ""}
    ${d.gst ? line(`GST (${d.gstPercent}%)`, money(d.tax)) : ""}
    ${line("Total", money(d.total), true)}
    ${line(`Paid${d.mode ? ` (${d.mode})` : ""}`, money(d.paid))}
    ${line("Balance", money(Math.max(0, d.total - d.paid)), true)}
  </div>
  <p class="foot">Items: ${d.lines.reduce((t, l) => t + l.qty, 0)}<br/>Thank you for choosing ${esc(
    d.business,
  )}</p>
  ${autoPrint ? `<script>window.onload=function(){window.focus();window.print();}<\/script>` : ""}
</body></html>`;
}

export function printBill(d: BillPrintData) {
  const html = billHtml(d, true);
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.position = "fixed";
  frame.style.right = "0";
  frame.style.bottom = "0";
  frame.style.width = "0";
  frame.style.height = "0";
  frame.style.border = "0";
  document.body.appendChild(frame);
  const doc = frame.contentWindow?.document;
  if (!doc) return;
  doc.open();
  doc.write(html);
  doc.close();
  window.setTimeout(() => frame.remove(), 20000);
}

export function downloadBill(d: BillPrintData) {
  const url = URL.createObjectURL(new Blob([billHtml(d)], { type: "text/html" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${d.invoiceNo}.html`;
  a.click();
  URL.revokeObjectURL(url);
}

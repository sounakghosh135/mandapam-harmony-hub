import type { Order } from "@/lib/erp-store";

export interface KotInfo {
  business: string;
  address?: string;
  phone?: string;
}

const esc = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function kotHtml(order: Order, tableNumber: string, info: KotInfo) {
  const rows = order.lines
    .map(
      (l) =>
        `<tr><td class="q">${l.qty}</td><td>${esc(l.name)}${
          l.notes ? `<div class="n">${esc(l.notes)}</div>` : ""
        }</td></tr>`,
    )
    .join("");
  const time = new Date(order.createdAt).toLocaleString("en-IN");
  return `<!doctype html><html><head><meta charset="utf-8"><title>KOT ${esc(order.id)}</title>
<style>
  @page { size: 80mm auto; margin: 4mm; }
  body { font-family: "Courier New", monospace; color: #000; width: 72mm; margin: 0 auto; }
  h1 { font-size: 15px; text-align: center; margin: 0 0 2px; letter-spacing: 1px; }
  .sub { text-align: center; font-size: 10px; margin: 0 0 6px; }
  .band { border-top: 2px dashed #000; border-bottom: 2px dashed #000; padding: 4px 0; text-align: center; font-size: 16px; font-weight: bold; }
  .meta { font-size: 11px; margin: 6px 0; display: flex; justify-content: space-between; }
  table { width: 100%; border-collapse: collapse; }
  td { font-size: 13px; padding: 4px 0; border-bottom: 1px dotted #999; vertical-align: top; }
  td.q { width: 26px; font-weight: bold; }
  .n { font-size: 11px; font-style: italic; }
  .foot { margin-top: 8px; text-align: center; font-size: 11px; }
</style></head>
<body>
  <h1>${esc(info.business)}</h1>
  <p class="sub">${esc(info.address ?? "")}${info.phone ? ` &middot; ${esc(info.phone)}` : ""}</p>
  <div class="band">KOT &middot; TABLE ${esc(tableNumber)}</div>
  <div class="meta"><span>${esc(order.id)}</span><span>${esc(time)}</span></div>
  <table><tbody>${rows}</tbody></table>
  <p class="foot">Total items: ${order.lines.reduce((t, l) => t + l.qty, 0)}<br/>Not a bill &middot; kitchen copy</p>
  <script>window.onload=function(){window.focus();window.print();}<\/script>
</body></html>`;
}

export function printKot(order: Order, tableNumber: string, info: KotInfo) {
  const html = kotHtml(order, tableNumber, info);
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

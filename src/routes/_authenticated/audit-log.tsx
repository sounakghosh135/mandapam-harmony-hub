import { createFileRoute } from "@tanstack/react-router";
import { PageIntro, Panel, Empty } from "@/components/erp/ui";
import { prettyDate, useErp } from "@/lib/erp-store";

export const Route = createFileRoute("/_authenticated/audit-log")({
  head: () => ({
    meta: [
      { title: "Audit Log — Mandapam ERP" },
      { name: "description", content: "Chronological activity trail of every booking, order, payment and setting change." },
      { property: "og:title", content: "Audit Log — Mandapam ERP" },
      { property: "og:description", content: "Full activity trail for the property." },
    ],
  }),
  component: AuditPage,
});

function AuditPage() {
  const s = useErp();
  return (
    <div className="space-y-5">
      <PageIntro title="Audit log" subtitle={`${s.audit.length} recorded actions`} />
      <Panel>
        {s.audit.length === 0 ? (
          <Empty text="No activity recorded yet" />
        ) : (
          <ol className="relative space-y-4 border-l border-border pl-5">
            {s.audit.map((a) => (
              <li key={a.id} className="relative">
                <span className="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full bg-gold" />
                <p className="text-sm font-semibold">{a.action}</p>
                <p className="text-sm text-muted-foreground">{a.detail}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {prettyDate(a.at.slice(0, 10))} ·{" "}
                  {new Date(a.at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </div>
  );
}

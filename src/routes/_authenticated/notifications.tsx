import { createFileRoute } from "@tanstack/react-router";
import { PageIntro, Panel, Empty, btn } from "@/components/erp/ui";
import { actions, prettyDate, useErp } from "@/lib/erp-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — Mandapam ERP" },
      { name: "description", content: "Alerts for bookings, check-ins, kitchen updates and payments." },
      { property: "og:title", content: "Notifications — Mandapam ERP" },
      { property: "og:description", content: "Property alert centre for staff." },
    ],
  }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const s = useErp();
  return (
    <div className="space-y-5">
      <PageIntro
        title="Notifications"
        subtitle={`${s.notifications.filter((n) => !n.read).length} unread`}
        action={
          <button onClick={() => actions.markNotificationsRead()} className={btn.ghost}>
            Mark all read
          </button>
        }
      />
      <Panel>
        {s.notifications.length === 0 ? (
          <Empty text="No notifications yet" />
        ) : (
          <div className="space-y-2">
            {s.notifications.map((n) => (
              <button
                key={n.id}
                onClick={() => actions.toggleNotification(n.id)}
                className={cn(
                  "block w-full rounded-xl border px-3 py-2.5 text-left",
                  n.read ? "border-border" : "border-gold bg-accent",
                )}
              >
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="text-sm text-muted-foreground">{n.body}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{prettyDate(n.at.slice(0, 10))}</p>
              </button>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}

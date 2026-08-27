import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { RESTAURANT_TABS } from "@/components/erp/app-shell";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/restaurant")({
  head: () => ({
    meta: [
      { title: "Restaurant — Mandapam ERP" },
      {
        name: "description",
        content: "Menu, tables, orders, tables, orders and billing for the Mandapam restaurant.",
      },
      { property: "og:title", content: "Restaurant — Mandapam ERP" },
      { property: "og:description", content: "Run the restaurant floor from one screen." },
    ],
  }),
  component: RestaurantLayout,
});

function RestaurantLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="min-w-0 space-y-4 sm:space-y-5">
      <div className="no-scrollbar card-surface -mx-1 flex gap-1 overflow-x-auto p-2">
        {RESTAURANT_TABS.map((t) => {
          const active =
            t.to === "/restaurant" ? pathname === "/restaurant" : pathname.startsWith(t.to);
          return (
            <Link
              key={t.to}
              to={t.to}
              className={cn(
                "flex h-11 shrink-0 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition sm:px-4",
                active ? "bg-primary text-primary-foreground" : "hover:bg-secondary",
              )}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </Link>
          );
        })}
      </div>
      <Outlet />
    </div>
  );
}

import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  BedDouble,
  PartyPopper,
  CalendarDays,
  UtensilsCrossed,
  Wallet,
  BarChart3,
  ClipboardCheck,
  History,
  Settings as SettingsIcon,
  Bell,
  Menu as MenuIcon,
  X,
  ChevronLeft,
  BookOpen,
  Table2,
  ReceiptText,
  ListOrdered,
  Crown,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useErp } from "@/lib/erp-store";
import { getSyncStatus, subscribeSyncStatus, type SyncStatus } from "@/lib/erp-cloud";
import { supabase } from "@/integrations/supabase/client";

export const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/rooms", label: "Rooms", icon: BedDouble },
  { to: "/hall", label: "Hall", icon: PartyPopper },
  { to: "/bookings", label: "Bookings", icon: BookOpen },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/restaurant", label: "Restaurant", icon: UtensilsCrossed },
  { to: "/payments", label: "Payments", icon: Wallet },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/daily-closing", label: "Daily Closing", icon: ClipboardCheck },
  { to: "/audit-log", label: "Audit Log", icon: History },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
] as const;

export const RESTAURANT_TABS = [
  { to: "/restaurant", label: "Menu", icon: ListOrdered },
  { to: "/restaurant/tables", label: "Tables", icon: Table2 },
  { to: "/restaurant/orders", label: "Orders", icon: UtensilsCrossed },
  { to: "/restaurant/billing", label: "Billing", icon: ReceiptText },
] as const;

const BOTTOM = [
  { to: "/", label: "Home", icon: LayoutDashboard },
  { to: "/rooms", label: "Rooms", icon: BedDouble },
  { to: "/bookings", label: "Book", icon: BookOpen },
  { to: "/restaurant", label: "Dining", icon: UtensilsCrossed },
  { to: "/payments", label: "Payments", icon: Wallet },
] as const;

function Brand({ compact }: { compact?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold text-maroon-deep">
        <Crown className="h-5 w-5" />
      </span>
      {!compact && (
        <span className="min-w-0">
          <span className="block truncate font-display text-base leading-tight text-sidebar-foreground">
            MANDAPAM
          </span>
          <span className="block text-[10px] font-semibold tracking-[0.22em] text-gold">
            ERP SUITE
          </span>
        </span>
      )}
    </div>
  );
}

function NavList({ onNavigate, compact }: { onNavigate?: () => void; compact?: boolean }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="flex flex-col gap-1 px-2 pb-4">
      {NAV.map((item) => {
        const active =
          item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            title={item.label}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-gold text-maroon-deep shadow-soft"
                : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              compact && "justify-center px-2",
            )}
          >
            <item.icon className="h-[18px] w-[18px] shrink-0" />
            {!compact && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function SyncBadge() {
  const [status, setStatus] = useState<SyncStatus>(() => getSyncStatus());
  useEffect(() => {
    const off = subscribeSyncStatus(setStatus);
    return () => {
      off();
    };
  }, []);
  const tone =
    status === "synced"
      ? "bg-emerald-500"
      : status === "offline"
        ? "bg-destructive"
        : "bg-gold";
  const label =
    status === "synced"
      ? "Synced"
      : status === "saving"
        ? "Saving"
        : status === "offline"
          ? "Offline"
          : "Syncing";
  return (
    <span
      title={`Cloud sync: ${label}`}
      className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-muted-foreground sm:inline-flex"
    >
      <span className={cn("h-2 w-2 rounded-full", tone)} />
      {label}
    </span>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { notifications } = useErp();
  const unread = notifications.filter((n) => !n.read).length;
  const navigate = useNavigate();

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  };

  useEffect(() => setOpen(false), [pathname]);


  const current = NAV.find((n) => (n.to === "/" ? pathname === "/" : pathname.startsWith(n.to)));

  if (pathname === "/auth") {
    return <div className="min-h-screen w-full bg-background px-4 py-10">{children}</div>;
  }

  return (
    <div className="min-h-screen w-full bg-background">
      {/* desktop sidebar */}
      <aside
        className={cn(
          "print-hide fixed inset-y-0 left-0 z-40 hidden flex-col bg-sidebar transition-[width] duration-300 lg:flex",
          collapsed ? "w-[76px]" : "w-[248px]",
        )}
      >
        <div className="flex items-center justify-between px-4 py-5">
          <Brand compact={collapsed} />
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="grid h-8 w-8 place-items-center rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>
        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            aria-label="Expand sidebar"
            className="mx-auto mb-2 grid h-8 w-8 place-items-center rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent"
          >
            <MenuIcon className="h-4 w-4" />
          </button>
        )}
        <div className="gold-rule mx-4 mb-3" />
        <div className="no-scrollbar flex-1 overflow-y-auto">
          <NavList compact={collapsed} />
        </div>
        {!collapsed && (
          <p className="px-5 pb-5 text-[11px] leading-relaxed text-sidebar-foreground/50">
            Shared workspace · live for every signed-in staff member
          </p>
        )}
      </aside>

      {/* mobile drawer */}
      {open && (
        <div className="print-hide fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
          />
          <div className="animate-in slide-in-from-left absolute inset-y-0 left-0 flex w-[272px] flex-col bg-sidebar duration-300">
            <div className="flex items-center justify-between px-4 py-5">
              <Brand />
              <button
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="grid h-9 w-9 place-items-center rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="gold-rule mx-4 mb-3" />
            <div className="no-scrollbar flex-1 overflow-y-auto">
              <NavList onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}

      <div className={cn("transition-[padding] duration-300", collapsed ? "lg:pl-[76px]" : "lg:pl-[248px]")}>
        {/* top bar */}
        <header className="print-hide sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-lg">
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 py-3 sm:px-5">
            <button
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-card lg:hidden"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-lg leading-tight sm:text-xl">
                {current?.label ?? "Mandapam ERP"}
              </p>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">
                Hotel · Banquet Hall · Restaurant control centre
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <SyncBadge />
              <Link
                to="/notifications"
                aria-label="Notifications"
                className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-card"
              >
                <Bell className="h-5 w-5" />
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {unread}
                  </span>
                )}
              </Link>
              <button
                onClick={signOut}
                aria-label="Sign out"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-card"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] px-3 pb-28 pt-4 sm:px-5 sm:pb-10 sm:pt-6">
          {children}
        </main>
      </div>

      {/* bottom nav */}
      <nav className="print-hide fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden">
        <div className="grid grid-cols-5">
          {BOTTOM.map((item) => {
            const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid h-8 w-12 place-items-center rounded-lg",
                    active && "bg-accent",
                  )}
                >
                  <item.icon className="h-[18px] w-[18px]" />
                </span>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

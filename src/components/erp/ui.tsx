import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { TABLE_STATUS_LABEL } from "@/lib/erp-store";
import type { RoomStatus, TableStatus, OrderStatus } from "@/lib/erp-store";

export function PageIntro({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:flex sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="truncate font-display text-2xl sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  tone?: "default" | "success" | "danger" | "gold" | "info";
}) {
  const tones = {
    default: "bg-card",
    success: "bg-[color-mix(in_oklab,var(--success)_10%,var(--card))]",
    danger: "bg-[color-mix(in_oklab,var(--destructive)_10%,var(--card))]",
    gold: "bg-[color-mix(in_oklab,var(--gold)_16%,var(--card))]",
    info: "bg-[color-mix(in_oklab,var(--info)_10%,var(--card))]",
  };
  return (
    <div className={cn("card-surface p-4 transition-shadow hover:shadow-lift", tones[tone])}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        {icon && <span className="shrink-0 text-primary">{icon}</span>}
      </div>
      <p className="mt-2 font-display text-2xl leading-none sm:text-[28px]">{value}</p>
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("card-surface p-4 sm:p-5", className)}>
      {(title || action) && (
        <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
          <h2 className="truncate font-display text-base sm:text-lg">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const roomTone: Record<RoomStatus, string> = {
  available: "bg-[color-mix(in_oklab,var(--success)_18%,white)] text-[var(--success)]",
  occupied: "bg-[color-mix(in_oklab,var(--destructive)_16%,white)] text-[var(--destructive)]",
  reserved: "bg-[color-mix(in_oklab,var(--info)_16%,white)] text-[var(--info)]",
  maintenance: "bg-muted text-muted-foreground",
};

const tableTone: Record<TableStatus, string> = {
  vacant: "bg-[color-mix(in_oklab,var(--success)_18%,white)] text-[var(--success)]",
  serving: "bg-[color-mix(in_oklab,var(--warning)_20%,white)] text-[oklch(0.45_0.13_65)]",
  "bill-pending": "bg-accent text-accent-foreground",
};

const orderTone: Record<OrderStatus, string> = {
  new: "bg-accent text-accent-foreground",
  preparing: "bg-[color-mix(in_oklab,var(--warning)_20%,white)] text-[oklch(0.45_0.13_65)]",
  ready: "bg-[color-mix(in_oklab,var(--info)_16%,white)] text-[var(--info)]",
  served: "bg-[color-mix(in_oklab,var(--success)_18%,white)] text-[var(--success)]",
};

const genericTone: Record<string, string> = {
  paid: "bg-[color-mix(in_oklab,var(--success)_18%,white)] text-[var(--success)]",
  advance: "bg-[color-mix(in_oklab,var(--gold)_26%,white)] text-[oklch(0.45_0.11_85)]",
  pending: "bg-[color-mix(in_oklab,var(--destructive)_14%,white)] text-[var(--destructive)]",
  reserved: "bg-[color-mix(in_oklab,var(--info)_16%,white)] text-[var(--info)]",
  "checked-in": "bg-[color-mix(in_oklab,var(--success)_18%,white)] text-[var(--success)]",
  "checked-out": "bg-muted text-muted-foreground",
  cancelled: "bg-[color-mix(in_oklab,var(--destructive)_14%,white)] text-[var(--destructive)]",
  completed: "bg-muted text-muted-foreground",
};

export function Pill({
  status,
  kind = "generic",
  className,
}: {
  status: string;
  kind?: "room" | "table" | "order" | "generic";
  className?: string;
}) {
  const map =
    kind === "room"
      ? roomTone
      : kind === "table"
        ? tableTone
        : kind === "order"
          ? orderTone
          : genericTone;
  const tone = (map as Record<string, string>)[status] ?? "bg-muted text-muted-foreground";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize",
        tone,
        className,
      )}
    >
      {kind === "table"
        ? (TABLE_STATUS_LABEL[status as TableStatus] ?? status.replace("-", " "))
        : status.replace("-", " ")}
    </span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="print-hide fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/50 backdrop-blur-sm"
      />
      <div
        className={cn(
          "animate-in slide-in-from-bottom-4 relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-card p-5 shadow-lift duration-200 sm:rounded-3xl",
          wide ? "sm:max-w-3xl" : "sm:max-w-lg",
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="font-display text-xl">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

export const inputCls =
  "h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30";

export const btn = {
  primary:
    "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90 active:scale-[0.98]",
  gold: "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gold px-4 text-sm font-semibold text-maroon-deep transition hover:opacity-90 active:scale-[0.98]",
  ghost:
    "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold transition hover:bg-secondary active:scale-[0.98]",
  danger:
    "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 text-sm font-semibold text-destructive transition hover:bg-destructive/15",
  chip: "inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold transition hover:bg-secondary",
};

export function Empty({ text }: { text: string }) {
  return (
    <p className="rounded-xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
      {text}
    </p>
  );
}

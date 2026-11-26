import type { ReactNode } from "react";
import { cn } from "../utils/cn";

export function PageHeader({
  eyebrow,
  title,
  body,
  actions,
  meta,
}: {
  eyebrow: string;
  title: ReactNode;
  body?: string;
  actions?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 border-b border-white/8 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono text-[8px] uppercase tracking-[0.16em] text-[#f5f5f752]">{eyebrow}</span>
          {meta}
        </div>
        <h1 className="mt-2 text-[clamp(1.7rem,2.8vw,2.35rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-[#f5f5f7]">
          {title}
        </h1>
        {body && <p className="mt-2 max-w-[62ch] text-[12px] leading-relaxed text-[#f5f5f780]">{body}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  icon,
  right,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  icon?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("app-card overflow-hidden", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-white/8 px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            {icon && <span className="text-[#f5f5f78c]">{icon}</span>}
            <span className="mono truncate text-[8px] uppercase tracking-[0.12em] text-[#f5f5f7a8]">{title}</span>
          </div>
          {right}
        </div>
      )}
      <div className={cn("p-3.5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function MiniLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("mono text-[7.5px] uppercase tracking-[0.12em] text-[#f5f5f766]", className)}>{children}</span>
  );
}

export function StatusPill({
  tone = "neutral",
  children,
  className,
}: {
  tone?: "neutral" | "live" | "good" | "warn" | "danger";
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "mono inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[7.5px] uppercase tracking-[0.1em]",
        tone === "neutral" && "border-white/12 bg-white/[0.04] text-[#f5f5f78c]",
        tone === "live" && "border-white/20 bg-white/8 text-[#f5f5f7]",
        tone === "good" && "border-[#a5cbb92e] bg-[#a5cbb90d] text-[#a5cbb9]",
        tone === "warn" && "border-[#e8c07d38] bg-[#e8c07d0f] text-[#e8c07d]",
        tone === "danger" && "border-[#ff786838] bg-[#ff78680f] text-[#ff9a8f]",
        className,
      )}
    >
      {tone === "live" && <span className="h-1.5 w-1.5 rounded-full bg-[#f5f5f7] animate-pulse-dot" />}
      {tone === "good" && <span className="h-1.5 w-1.5 rounded-full bg-[#a5cbb9]" />}
      {tone === "warn" && <span className="h-1.5 w-1.5 rounded-full bg-[#e8c07d]" />}
      {tone === "danger" && <span className="h-1.5 w-1.5 rounded-full bg-[#ff7868]" />}
      {children}
    </span>
  );
}

export function ActionButton({
  children,
  onClick,
  variant = "ghost",
  icon,
  className,
  full,
  ariaLabel,
}: {
  children?: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "danger" | "subtle";
  icon?: ReactNode;
  className?: string;
  full?: boolean;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-[10.5px] font-medium transition-all duration-300",
        variant === "primary" && "border-transparent bg-[#f5f5f7] text-black hover:bg-white",
        variant === "ghost" && "border-white/12 bg-white/[0.03] text-[#f5f5f7b3] hover:border-white/28 hover:bg-white/8 hover:text-white",
        variant === "subtle" && "border-transparent text-[#f5f5f780] hover:bg-white/6 hover:text-white",
        variant === "danger" && "border-[#ff786838] bg-[#ff78680d] text-[#ff9a8f] hover:border-[#ff786870] hover:bg-[#ff78681a]",
        full && "w-full",
        className,
      )}
    >
      {icon}
      {children}
    </button>
  );
}

export function InlineConfirm({
  prompt,
  onConfirm,
  onCancel,
  confirmLabel = "Delete",
}: {
  prompt: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
}) {
  return (
    <div className="animate-tab flex flex-col gap-2 rounded-lg border border-[#ff786838] bg-[#ff786808] p-2.5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-[10px] leading-relaxed text-[#f5f5f7b3]">{prompt}</p>
      <div className="flex flex-none gap-1.5">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-white/12 px-2.5 py-1 text-[9px] text-[#f5f5f7a8] transition-colors hover:text-white"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-full border border-[#ff786845] bg-[#ff786816] px-2.5 py-1 text-[9px] font-medium text-[#ffb0a7] transition-colors hover:bg-[#ff786825]"
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}

export function SettingRow({
  title,
  body,
  control,
  last,
}: {
  title: string;
  body: string;
  control: ReactNode;
  last?: boolean;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4 py-3", !last && "border-b border-white/6")}>
      <div className="min-w-0">
        <p className="text-[11.5px] font-medium text-[#f5f5f7d9]">{title}</p>
        <p className="mt-0.5 max-w-[48ch] text-[9.5px] leading-relaxed text-[#f5f5f766]">{body}</p>
      </div>
      <div className="flex-none pt-0.5">{control}</div>
    </div>
  );
}

export function formatDuration(total: number) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function ThresholdLegend() {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {[
        { name: "Low", range: "0–29", color: "#a5cbb9" },
        { name: "Elevated", range: "30–59", color: "#e8c07d" },
        { name: "High", range: "60–100", color: "#ff7868" },
      ].map((t) => (
        <div key={t.name} className="rounded-md border border-white/8 bg-white/[0.02] px-2 py-1.5">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: t.color }} />
            <span className="text-[9px] font-medium text-[#f5f5f7d9]">{t.name}</span>
          </span>
          <span className="mono mt-0.5 block text-[7px] tabular-nums text-[#f5f5f74d]">{t.range}</span>
        </div>
      ))}
    </div>
  );
}

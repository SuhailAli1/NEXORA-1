import {
  Activity,
  AudioLines,
  Banknote,
  Bell,
  Brain,
  Check,
  ChevronRight,
  Clock3,
  EyeOff,
  HeartPulse,
  History,
  KeyRound,
  Minus,
  MonitorSmartphone,
  Plus,
  Radar,
  ScanText,
  ShieldAlert,
  SlidersHorizontal,
  type LucideIcon,
  ArrowUpRight,
} from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "../utils/cn";
import type { RiskLevel } from "../lib/data";

const iconMap: Record<string, LucideIcon> = {
  shield: ShieldAlert,
  clock: Clock3,
  eyeoff: EyeOff,
  key: KeyRound,
  banknote: Banknote,
  remote: MonitorSmartphone,
  "audio-lines": AudioLines,
  scan: ScanText,
  radar: Radar,
  brain: Brain,
  "heart-pulse": HeartPulse,
  bell: Bell,
  history: History,
  sliders: SlidersHorizontal,
  activity: Activity,
};

export function Icon({ name, className, strokeWidth = 1.6 }: { name: string; className?: string; strokeWidth?: number }) {
  const Cmp = iconMap[name] ?? ShieldAlert;
  return <Cmp className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

/* ------------------------------ reveal ------------------------------ */
export function Reveal({
  children,
  className,
  delay = 0,
  once = true,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  once?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          if (once) io.disconnect();
        } else if (!once) {
          setShown(false);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once]);

  return (
    <div
      ref={ref}
      className={cn("reveal", shown && "is-in", className)}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

/* ------------------------------- logo ------------------------------- */
export function Logo({
  onClick,
  compact = false,
  dark = false,
}: {
  onClick?: () => void;
  compact?: boolean;
  dark?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-2.5 text-left focus:outline-none"
      aria-label="Nexora home"
    >
      {/* Nexora official brand logo */}
      <span
        className="relative flex-none overflow-hidden rounded-[10px] transition-all duration-300 group-hover:scale-[1.08] group-hover:shadow-[0_0_20px_rgba(37,99,235,0.6)]"
        style={{
          width: 36,
          height: 36,
          boxShadow: "0 0 0 1px rgba(255,255,255,0.18), 0 4px 14px -4px rgba(37,99,235,0.5)",
          backgroundColor: "#070B14",
        }}
      >
        <img
          src="/logo.jpg"
          alt="Nexora Brand Logo"
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-[15.5px] font-extrabold tracking-[-0.02em]",
            dark ? "text-[#0D1B3E]" : "text-white",
          )}
        >
          Nexora
        </span>
        {!compact && (
          <span className="mono mt-0.5 text-[7.5px] font-semibold tracking-[0.2em] text-[#3B82F6]">
            DIGITAL PROTECTION
          </span>
        )}
      </span>
    </button>
  );
}

/* ------------------------------ buttons ----------------------------- */
type ButtonProps = {
  children: ReactNode;
  variant?: "primary" | "glass" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  onClick?: () => void;
  icon?: ReactNode;
  href?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  ariaLabel?: string;
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  onClick,
  icon,
  href,
  type = "button",
  disabled,
  ariaLabel,
}: ButtonProps) {
  const cls = cn(
    "btn",
    variant === "primary" && "btn-primary",
    variant === "glass" && "btn-glass",
    variant === "ghost" && "btn-ghost",
    size === "sm" && "btn-sm",
    size === "lg" && "px-8 py-4 text-[15.5px]",
    disabled && "pointer-events-none opacity-45",
    className,
  );
  const content = (
    <>
      <span>{children}</span>
      {icon}
    </>
  );
  if (href) {
    return (
      <a href={href} data-magnetic className={cls} aria-label={ariaLabel}>
        {content}
      </a>
    );
  }
  return (
    <button type={type} data-magnetic onClick={onClick} className={cls} disabled={disabled} aria-label={ariaLabel}>
      {content}
    </button>
  );
}

export function TextLink({
  children,
  onClick,
  href,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
}) {
  const cls = cn(
    "group inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#f5f5f7] transition-colors hover:text-white",
    className,
  );
  const content = (
    <>
      <span className="border-b border-white/25 pb-0.5 transition-colors group-hover:border-white/70">{children}</span>
      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.8} />
    </>
  );
  return href ? (
    <a href={href} className={cls}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {content}
    </button>
  );
}

/* ------------------------------ section ----------------------------- */
export function SectionHead({
  eyebrow,
  title,
  body,
  right,
  className,
  monoIndex,
}: {
  eyebrow: string;
  title: ReactNode;
  body?: ReactNode;
  right?: ReactNode;
  className?: string;
  monoIndex?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-[780px]">
        <div className="mb-5 flex items-center gap-3">
          {monoIndex && <span className="mono text-[10px] tracking-[0.16em] text-[#f5f5f75c]">{monoIndex}</span>}
          <span className="eyebrow">
            <span className="tick" />
            {eyebrow}
          </span>
        </div>
        <h2 className="display-2 text-balance text-[#f5f5f7]">{title}</h2>
        {body && <p className="lede mt-5 max-w-[58ch]">{body}</p>}
      </div>
      {right && <div className="flex shrink-0 items-center gap-3">{right}</div>}
    </div>
  );
}

export function Chip({ children, dot = false, className }: { children: ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={cn("chip", className)}>
      {dot && <span className="dot animate-pulse-dot" />}
      {children}
    </span>
  );
}

/* ---------------------------- risk pieces ---------------------------- */
export const riskColor: Record<RiskLevel, string> = {
  low: "#a5cbb9",
  medium: "#e8c07d",
  high: "#ff7868",
};

export function RiskBadge({
  level,
  score,
  className,
  label,
}: {
  level: RiskLevel;
  score?: number;
  className?: string;
  label?: string;
}) {
  const names: Record<RiskLevel, string> = { low: "Low", medium: "Elevated", high: "High" };
  return (
    <span
      className={cn(
        "mono inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[9px] font-medium uppercase tracking-[0.12em]",
        level === "low" && "risk-low",
        level === "medium" && "risk-med",
        level === "high" && "risk-high",
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: riskColor[level] }} />
      {label ?? `${names[level]} risk`}
      {typeof score === "number" && <span className="opacity-70">· {score}</span>}
    </span>
  );
}

export function RiskRing({
  score,
  size = 132,
  stroke = 7,
  label = "Risk score",
  sublabel,
  showScore = true,
}: {
  score: number;
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: string;
  showScore?: boolean;
}) {
  const level: RiskLevel = score >= 60 ? "high" : score >= 30 ? "medium" : "low";
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(100, Math.max(0, score)) / 100);
  return (
    <div className="relative flex flex-col items-center" style={{ width: size }}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={riskColor[level]}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(.16,1,.3,1), stroke .5s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {showScore && (
            <span className="display-3 tabular-nums leading-none text-[#f5f5f7]" style={{ fontSize: size * 0.26 }}>
              {score}
            </span>
          )}
          <span className="mono mt-1.5 text-[7px] uppercase leading-none tracking-[0.11em] text-[#f5f5f766]">{label}</span>
        </div>
      </div>
      {sublabel && (
        <span className="mono mt-2 text-[8.5px] uppercase tracking-[0.13em]" style={{ color: riskColor[level] }}>
          {sublabel}
        </span>
      )}
    </div>
  );
}

export function ScoreBar({ score, showTicks = true, className }: { score: number; showTicks?: boolean; className?: string }) {
  const level = score >= 60 ? "high" : score >= 30 ? "medium" : "low";
  return (
    <div className={cn("w-full", className)}>
      <div className="relative h-[6px] w-full rounded-full bg-white/8">
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: `${Math.min(100, Math.max(2, score))}%`,
            background: `linear-gradient(90deg, #a5cbb9 0%, #e8c07d 55%, #ff7868 100%)`,
            transition: "width 1s cubic-bezier(.16,1,.3,1)",
          }}
        />
        <span
          className="absolute top-1/2 h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-black"
          style={{
            left: `${Math.min(100, Math.max(2, score))}%`,
            background: riskColor[level],
            boxShadow: `0 0 0 2px ${riskColor[level]}33`,
            transition: "left 1s cubic-bezier(.16,1,.3,1)",
          }}
        />
        {showTicks &&
          [30, 60].map((t) => (
            <span key={t} className="absolute top-[-3px] h-3 w-px bg-white/25" style={{ left: `${t}%` }} />
          ))}
      </div>
      <div className="mono mt-2 flex items-center justify-between gap-2 whitespace-nowrap text-[7px] uppercase tracking-[0.07em] text-[#f5f5f74d]">
        <span className="text-[#a5cbb9aa]">Low 0–29</span>
        <span className="hidden xs:inline text-[#e8c07daa] sm:inline">Elevated 30–59</span>
        <span className="text-[#ff9a8faa]">High 60–100</span>
      </div>
    </div>
  );
}

/* ------------------------------ waveform ----------------------------- */
export function Waveform({
  bars = 52,
  active = true,
  color = "rgba(245,245,247,.8)",
  className,
  seed = 3,
}: {
  bars?: number;
  active?: boolean;
  color?: string;
  className?: string;
  seed?: number;
}) {
  const heights = Array.from({ length: bars }, (_, i) => {
    const wave = Math.abs(Math.sin((i + seed) * 1.37) * 0.55 + Math.cos((i + seed) * 0.61) * 0.35);
    return 16 + wave * 74;
  });
  return (
    <div className={cn("flex h-10 w-full items-center gap-[2.5px]", className)} aria-hidden="true">
      {heights.map((h, i) => (
        <span
          key={i}
          className="flex-1 rounded-full"
          style={{
            height: `${Math.min(96, h)}%`,
            background: color,
            opacity: active ? 0.45 + (h / 100) * 0.5 : 0.22,
            transformOrigin: "center",
            animation: active ? `waveBar ${0.8 + (i % 7) * 0.11}s ease-in-out ${i * 0.021}s infinite alternate` : undefined,
          }}
        />
      ))}
    </div>
  );
}

export function LiveDot({ label = "Live", tone = "ink" }: { label?: string; tone?: "ink" | "high" }) {
  return (
    <span className="mono inline-flex items-center gap-1.5 text-[8.5px] uppercase tracking-[0.14em] text-[#f5f5f7aa]">
      <span
        className="h-1.5 w-1.5 rounded-full animate-pulse-dot"
        style={{ background: tone === "high" ? "#ff7868" : "#f5f5f7" }}
      />
      {label}
    </span>
  );
}

/* -------------------------------- form ------------------------------- */
export function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-[22px] w-[38px] flex-none rounded-full border transition-colors duration-300",
        checked ? "border-white/50 bg-white" : "border-white/15 bg-white/8",
        disabled && "cursor-not-allowed opacity-40",
      )}
    >
      <span
        className={cn(
          "absolute top-[2px] h-[16px] w-[16px] rounded-full transition-all duration-300",
          checked ? "left-[18px] bg-black" : "left-[2px] bg-white/60",
        )}
      />
    </button>
  );
}

/* ------------------------------ accordion ---------------------------- */
export function Accordion({
  items,
  defaultOpen = 0,
  className,
}: {
  items: { q: string; a: string }[];
  defaultOpen?: number | null;
  className?: string;
}) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  return (
    <div className={cn("divide-y divide-white/8 border-y border-white/8", className)}>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="group flex w-full items-center justify-between gap-6 py-5 text-left transition-colors sm:py-6"
            >
              <span className="flex items-start gap-4">
                <span className="mono mt-1 hidden text-[9px] tracking-[0.14em] text-[#f5f5f74d] sm:block">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[15.5px] font-medium tracking-[-0.01em] text-[#f5f5f7] transition-colors group-hover:text-white sm:text-[17px]">
                  {item.q}
                </span>
              </span>
              <span className="grid h-7 w-7 flex-none place-items-center rounded-full border border-white/12 text-[#f5f5f7aa] transition-colors group-hover:border-white/30 group-hover:text-white">
                {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              </span>
            </button>
            <div
              className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.16,1,.3,1)]"
              style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
            >
              <div className="overflow-hidden">
                <p className="max-w-[68ch] pb-6 pl-0 pr-10 text-[14px] leading-relaxed text-[#f5f5f7a8] sm:pl-9 sm:text-[14.5px]">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* --------------------------- small utilities ------------------------- */
export function MetaRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <span className="mono text-[9px] uppercase tracking-[0.12em] text-[#f5f5f766]">{label}</span>
      <span className="text-right text-[12px] font-medium text-[#f5f5f7d9]">{value}</span>
    </div>
  );
}

export function CheckLine({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <span className="mt-0.5 grid h-4 w-4 flex-none place-items-center rounded-full border border-white/15 bg-white/5">
        <Check className="h-2.5 w-2.5 text-[#f5f5f7]" strokeWidth={2.4} />
      </span>
      <span className="text-[12.5px] leading-relaxed text-[#f5f5f7b3]">{children}</span>
    </li>
  );
}

export function ArrowLink({ children, onClick, className }: { children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group inline-flex items-center gap-2 text-[12.5px] font-medium text-[#f5f5f7b3] transition-colors hover:text-white",
        className,
      )}
    >
      {children}
      <ChevronRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
    </button>
  );
}

import {
  ArrowUpDown,
  ChevronRight,
  Clock3,
  Filter,
  History,
  Mic,
  Monitor,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "../../utils/cn";
import { riskLevel, type Incident } from "../../lib/data";
import { ActionButton, InlineConfirm, MiniLabel, PageHeader, Panel, StatusPill } from "../ui";
import { RiskBadge } from "../../components/ui";

type FilterKey = "all" | "high" | "medium" | "low";

export function IncidentsPage({
  items,
  onSelect,
  onDelete,
  onDeleteAll,
}: {
  items: Incident[];
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onDeleteAll: () => void;
}) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"newest" | "risk">("newest");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const counts = {
    all: items.length,
    high: items.filter((i) => i.risk >= 60).length,
    medium: items.filter((i) => i.risk >= 30 && i.risk < 60).length,
    low: items.filter((i) => i.risk < 30).length,
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((i) => (filter === "all" ? true : riskLevel(i.risk) === filter))
      .filter((i) =>
        q
          ? [i.title, i.id, i.caller, i.excerpt, i.summary].some((v) => v.toLowerCase().includes(q))
          : true,
      )
      .sort((a, b) => (sort === "risk" ? b.risk - a.risk : a.id < b.id ? 1 : -1));
  }, [items, filter, query, sort]);

  return (
    <div className="space-y-3.5">
      <PageHeader
        eyebrow="Incident History · demo workspace"
        meta={<StatusPill tone="neutral"><History className="h-2.5 w-2.5" /> Session only</StatusPill>}
        title="Incident history."
        body="Every detected moment, with the evidence that raised it. Review, mark as reviewed, or delete a record. Nothing here is a real customer incident."
        actions={
          <>
            <ActionButton variant="ghost" onClick={() => setSort((s) => (s === "risk" ? "newest" : "risk"))} icon={<ArrowUpDown className="h-3 w-3" />}>
              {sort === "risk" ? "Highest risk" : "Newest first"}
            </ActionButton>
            <ActionButton variant="danger" icon={<Trash2 className="h-3 w-3" />} onClick={() => setConfirmClear(true)}>
              Delete all
            </ActionButton>
          </>
        }
      />

      {confirmClear && (
        <InlineConfirm
          prompt={`Delete all ${items.length} simulated incidents? This clears every transcript and screen evidence record in this demo.`}
          confirmLabel="Delete all"
          onCancel={() => setConfirmClear(false)}
          onConfirm={() => {
            onDeleteAll();
            setConfirmClear(false);
            setConfirmDelete(null);
          }}
        />
      )}
      {confirmDelete && (
        <InlineConfirm
          prompt={`Delete ${confirmDelete}? Its transcript, screen evidence and assessment will be removed from this session.`}
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => {
            onDelete(confirmDelete);
            setConfirmDelete(null);
          }}
        />
      )}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(
          [
            { key: "all", label: "All incidents", value: counts.all },
            { key: "high", label: "High risk", value: counts.high, tone: "#ff7868" },
            { key: "medium", label: "Elevated", value: counts.medium, tone: "#e8c07d" },
            { key: "low", label: "Low risk", value: counts.low, tone: "#a5cbb9" },
          ] as { key: FilterKey; label: string; value: number; tone?: string }[]
        ).map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setFilter(c.key)}
            className={cn(
              "app-card px-3 py-2.5 text-left transition-colors",
              filter === c.key ? "border-white/25 bg-white/[0.055]" : "hover:border-white/16 hover:bg-white/[0.03]",
            )}
          >
            <div className="flex items-center justify-between">
              <MiniLabel>{c.label}</MiniLabel>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.tone ?? "rgba(255,255,255,.35)" }} />
            </div>
            <p className="mt-1.5 text-[19px] font-semibold leading-none tabular-nums tracking-[-0.03em] text-[#f5f5f7]">
              {String(c.value).padStart(2, "0")}
            </p>
            <p className="mono mt-1 text-[6.5px] uppercase tracking-[0.08em] text-[#f5f5f74d]">
              {filter === c.key ? "Showing" : "Filter"}
            </p>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[#f5f5f766]" strokeWidth={1.8} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search incidents, callers, evidence…"
            aria-label="Search incidents"
            className="field h-8 pl-8 text-[10.5px]"
          />
        </div>
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
          <Filter className="mr-0.5 h-3 w-3 flex-none text-[#f5f5f766]" strokeWidth={1.8} />
          {(["all", "high", "medium", "low"] as FilterKey[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                "mono flex-none rounded-full border px-2 py-1 text-[7px] uppercase tracking-[0.08em] transition-colors",
                filter === f ? "border-white/30 bg-white/10 text-white" : "border-white/10 text-[#f5f5f766] hover:text-white",
              )}
            >
              {f === "medium" ? "Elevated" : f}
            </button>
          ))}
        </div>
      </div>

      <Panel title={`Incidents · ${filtered.length} shown`} icon={<History className="h-3.5 w-3.5" strokeWidth={1.7} />} right={<span className="mono text-[7px] uppercase tracking-[0.08em] text-[#f5f5f74d]">Newest demo data</span>} bodyClassName="p-0">
        <div className="hidden grid-cols-[1.7fr_0.9fr_0.7fr_0.8fr_0.9fr_auto] gap-2 border-b border-white/6 px-3.5 py-2 md:grid">
          {["Incident", "Evidence", "Risk", "Status", "When", ""].map((h) => (
            <span key={h} className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f74d]">{h}</span>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="grid min-h-[220px] place-items-center p-6">
            <div className="text-center">
              <span className="mx-auto grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.03]">
                <ShieldCheck className="h-4 w-4 text-[#f5f5f7a8]" strokeWidth={1.6} />
              </span>
              <p className="mt-2.5 text-[11.5px] font-medium text-[#f5f5f7d9]">No incidents match this view</p>
              <p className="mt-1 text-[9.5px] text-[#f5f5f766]">{items.length === 0 ? "Every demo incident has been deleted." : "Try another filter or clear your search."}</p>
              <button
                type="button"
                onClick={() => {
                  setFilter("all");
                  setQuery("");
                }}
                className="mono mt-3 rounded-full border border-white/12 px-2.5 py-1 text-[7px] uppercase tracking-[0.08em] text-[#f5f5f7a8] hover:text-white"
              >
                Reset filters
              </button>
            </div>
          </div>
        ) : (
          filtered.map((inc) => {
            const level = riskLevel(inc.risk);
            return (
              <div key={inc.id} className="group relative grid grid-cols-[1fr_auto] items-center gap-2 border-b border-white/6 px-3.5 py-2.5 transition-colors last:border-0 hover:bg-white/[0.03] md:grid-cols-[1.7fr_0.9fr_0.7fr_0.8fr_0.9fr_auto]">
                <button type="button" onClick={() => onSelect(inc.id)} className="min-w-0 text-left">
                  <span className="block truncate text-[10.5px] font-medium text-[#f5f5f7d9] group-hover:text-white">{inc.title}</span>
                  <span className="mono mt-0.5 block truncate text-[6.5px] uppercase tracking-[0.06em] text-[#f5f5f74d]">
                    {inc.id} · {inc.source}
                  </span>
                </button>
                <span className="hidden items-center gap-1.5 md:flex">
                  <Mic className="h-2.5 w-2.5 text-[#f5f5f766]" strokeWidth={1.8} />
                  <Monitor className="h-2.5 w-2.5 text-[#f5f5f766]" strokeWidth={1.8} />
                  <span className="mono text-[7px] text-[#f5f5f766]">{inc.signalCount}</span>
                </span>
                <span className="flex items-center justify-end gap-1.5 md:justify-start">
                  <RiskBadge level={level} score={inc.risk} className="px-1.5 py-[2px] text-[7px]" />
                </span>
                <span className="mono hidden truncate text-[7.5px] text-[#f5f5f7a8] md:block">{inc.status}</span>
                <span className="mono hidden truncate text-[7px] text-[#f5f5f766] md:block">{inc.when}</span>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(inc.id)}
                    aria-label={`Delete ${inc.id}`}
                    className="grid h-6 w-6 place-items-center rounded-full text-[#f5f5f74d] opacity-0 transition-all hover:bg-[#ff786814] hover:text-[#ff9a8f] group-hover:opacity-100 md:opacity-0"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelect(inc.id)}
                    aria-label={`Open ${inc.id}`}
                    className="grid h-6 w-6 place-items-center rounded-full border border-white/10 text-[#f5f5f7a8] transition-colors hover:border-white/30 hover:text-white"
                  >
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 bg-white/[0.015] px-3.5 py-2">
          <span className="mono flex items-center gap-1.5 text-[6.5px] uppercase tracking-[0.08em] text-[#f5f5f74d]">
            <Clock3 className="h-2.5 w-2.5" /> Session-only demo data · deletion is immediate
          </span>
          <span className="mono text-[6.5px] uppercase tracking-[0.08em] text-[#f5f5f74d]">
            {filtered.length} of {items.length} records
          </span>
        </div>
      </Panel>

      <div className="flex items-start gap-2 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2.5">
        <ShieldAlert className="mt-0.5 h-3 w-3 flex-none text-[#f5f5f766]" strokeWidth={1.8} />
        <p className="text-[9px] leading-relaxed text-[#f5f5f766]">
          All incident records are cryptographically verified and stored under your configured enterprise retention policy. Manual or automated purge purges both transcript indices and screen OCR vectors.
        </p>
      </div>
    </div>
  );
}

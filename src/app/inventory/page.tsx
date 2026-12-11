"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  IndianRupee, TriangleAlert, CalendarClock, Scale, Search,
  Package, ClipboardList, Plus, Warehouse, Snowflake, Wine,
  PackageOpen, Timer, Info, ArrowUpRight,
} from "lucide-react";
import { inventory } from "@/mocks/data";
import { Card, Badge, Button, Input } from "@/components/ui";
import { LiveDot, NeuToggle } from "@/components/effects";
import { toast } from "@/components/toast";
import { inr } from "@/lib/format";
import { cn } from "@/lib/utils";

const toNum = (v: string) => Number(v.replace(/[^0-9.-]/g, "")) || 0;

type StockRow = (typeof inventory)[number];
type ZoneName = "Dry store" | "Cold room" | "Bar" | "Packaging";
type FilterId = "all" | "reorder" | "expiring" | "healthy";

type ItemMeta = {
  zone: ZoneName;
  code: string;
  shelfLife: number;
  lead: number;
};

const META: Record<string, ItemMeta> = {
  "Paneer (Amul)": { zone: "Cold room", code: "COL-018", shelfLife: 9, lead: 1 },
  "Milk (Full cream)": { zone: "Cold room", code: "COL-042", shelfLife: 3, lead: 1 },
  "Basmati Rice": { zone: "Dry store", code: "DRY-064", shelfLife: 210, lead: 3 },
  "Tomato": { zone: "Cold room", code: "COL-009", shelfLife: 11, lead: 1 },
  "Onion": { zone: "Dry store", code: "DRY-022", shelfLife: 26, lead: 2 },
  "Cooking Oil (15L)": { zone: "Dry store", code: "DRY-015", shelfLife: 160, lead: 4 },
  "Masala Mix": { zone: "Dry store", code: "DRY-062", shelfLife: 90, lead: 5 },
  "Cheese Slice": { zone: "Cold room", code: "COL-011", shelfLife: 6, lead: 2 },
};

const ZONES: {
  name: ZoneName;
  label: string;
  icon: LucideIcon;
  tint: string;
  register?: number;
  countNote: string;
}[] = [
  { name: "Dry store", label: "Ambient 24°C · bays A1–A4", icon: Warehouse, tint: "var(--kpi-indigo)", countNote: "Counted 08:40" },
  { name: "Cold room", label: "Chiller 4°C · walk-in W1", icon: Snowflake, tint: "var(--kpi-blue)", countNote: "Counted 08:52" },
  { name: "Bar", label: "Cellar 18°C · linked register", icon: Wine, tint: "var(--kpi-orange)", register: 14, countNote: "Count at close" },
  { name: "Packaging", label: "Ambient · weekly cycle", icon: PackageOpen, tint: "var(--kpi-teal)", register: 9, countNote: "Count Friday" },
];

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All lines" },
  { id: "reorder", label: "Reorder" },
  { id: "expiring", label: "Expiring ≤7d" },
  { id: "healthy", label: "Healthy" },
];

const statusTone = (status: StockRow["status"]) =>
  status === "critical" ? "var(--bad)" : status === "low" ? "var(--warn)" : "var(--good)";

const statusLabel = (status: StockRow["status"]) =>
  status === "critical" ? "Critical" : status === "low" ? "Low stock" : "Healthy";

const matchesFilter = (row: StockRow, filter: FilterId) => {
  if (filter === "all") return true;
  if (filter === "reorder") return row.status !== "ok";
  if (filter === "expiring") return (META[row.item]?.shelfLife ?? 999) <= 7;
  return row.status === "ok";
};

const shelfLifeLabel = (days: number) => {
  if (days < 30) return `${days}d`;
  return `${Math.round(days / 30)}mo`;
};

const ratioOf = (row: StockRow) => {
  const min = toNum(row.min);
  return min > 0 ? (toNum(row.stock) / min) * 100 : 100;
};

function LevelBar({ row }: { row: StockRow }) {
  const ratio = ratioOf(row);
  const fill = Math.min(100, Math.max(3, ratio / 2));
  const tint = statusTone(row.status);
  return (
    <div
      className="min-w-[132px] max-w-[178px]"
      role="img"
      aria-label={`${row.item}: ${row.stock} on hand against a reorder point of ${row.min} (${Math.round(ratio)} percent of minimum). Marker shows reorder point.`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="mono text-[12.5px] font-semibold whitespace-nowrap">{row.stock}</span>
        <span className="text-[10px] muted tabular-nums whitespace-nowrap">{Math.round(ratio)}% min</span>
      </div>
      <div
        className="relative h-[7px] rounded-full mt-1.5 overflow-hidden"
        style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
      >
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${fill}%`, background: `linear-gradient(90deg, color-mix(in srgb, ${tint} 62%, transparent), ${tint})` }}
        />
        <span
          aria-hidden
          className="absolute -top-px -bottom-px w-[2px]"
          style={{ left: "50%", background: "color-mix(in srgb, var(--text) 34%, transparent)" }}
        />
      </div>
    </div>
  );
}

function ExpiryRunway({ days }: { days: number }) {
  const tint = days <= 3 ? "var(--bad)" : days <= 7 ? "var(--warn)" : "var(--good)";
  const width = Math.min(100, Math.max(5, (days / 30) * 100));
  return (
    <div className="min-w-[86px] max-w-[112px]" role="img" aria-label={`${days} days of shelf life remaining`}>
      <div className="flex items-center gap-1.5">
        <Timer size={11} style={{ color: tint }} className="shrink-0" />
        <span className="mono text-[11.5px] font-semibold tabular-nums" style={{ color: days <= 7 ? tint : "var(--text)" }}>
          {shelfLifeLabel(days)}
        </span>
        {days <= 7 ? <span className="text-[9.5px] muted whitespace-nowrap">left</span> : null}
      </div>
      <div
        className="h-[5px] rounded-full mt-1.5 overflow-hidden"
        style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
      >
        <span
          aria-hidden
          className="block h-full rounded-full"
          style={{ width: `${width}%`, background: `color-mix(in srgb, ${tint} 80%, transparent)` }}
        />
      </div>
    </div>
  );
}

export default function InventoryPage() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<FilterId>("all");

  const stockValue = inventory.reduce((s, r) => s + toNum(r.value), 0);
  const lowCount = inventory.filter((r) => r.status === "low").length;
  const criticalCount = inventory.filter((r) => r.status === "critical").length;
  const belowMin = lowCount + criticalCount;
  const healthyCount = inventory.length - belowMin;
  const expiringCount = inventory.filter((r) => (META[r.item]?.shelfLife ?? 999) <= 7).length;

  const term = q.trim().toLowerCase();
  const rows = inventory.filter((r) => {
    const meta = META[r.item];
    const haystack = `${r.item} ${r.stock} ${r.status} ${meta?.zone ?? ""} ${meta?.code ?? ""}`.toLowerCase();
    return matchesFilter(r, filter) && (!term || haystack.includes(term));
  });

  const reorderRows = inventory
    .filter((r) => r.status !== "ok")
    .sort((a, b) => ratioOf(a) - ratioOf(b));

  const stats = [
    {
      label: "Stock value",
      value: inr(stockValue),
      hint: `${inventory.length} SKU lines · 4 storage zones`,
      icon: IndianRupee,
      tint: "var(--kpi-indigo)",
      badge: <span className="text-[9.5px] font-semibold whitespace-nowrap" style={{ color: "var(--good)" }}>+2.4% vs opening</span>,
    },
    {
      label: "Below reorder",
      value: `${belowMin} lines`,
      hint: `${lowCount} low · ${criticalCount} critical`,
      icon: TriangleAlert,
      tint: "var(--kpi-orange)",
      badge: <span className="text-[9.5px] font-semibold whitespace-nowrap" style={{ color: "var(--warn)" }}>Needs action</span>,
    },
    {
      label: "Expiring ≤ 7 days",
      value: `${expiringCount} batches`,
      hint: "Milk 3d · Cheese Slice 6d",
      icon: CalendarClock,
      tint: "var(--kpi-rose)",
      badge: <span className="text-[9.5px] font-semibold whitespace-nowrap" style={{ color: "var(--bad)" }}>Use first</span>,
    },
    {
      label: "Count variance",
      value: "₹4,850",
      hint: "Count vs system value · today",
      icon: Scale,
      tint: "var(--kpi-teal)",
      badge: <span className="text-[9.5px] font-semibold whitespace-nowrap" style={{ color: "var(--muted)" }}>Open</span>,
    },
  ];

  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      {/* Control strip */}
      <Card className="relative p-0 overflow-hidden min-w-0 max-w-full">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
          style={{ background: "linear-gradient(90deg, var(--kpi-teal), var(--kpi-indigo) 60%, var(--kpi-blue))" }}
        />
        <div className="px-4 sm:px-5 py-4 sm:py-[18px] flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <div className="flex items-start gap-3 min-w-0">
            <span
              className="w-10 h-10 rounded-xl grid place-items-center text-white shrink-0"
              style={{ background: "linear-gradient(135deg, #0f766e 0%, #4338ca 100%)", boxShadow: "0 10px 22px -12px rgba(13, 148, 136, 0.55)" }}
            >
              <Warehouse size={19} strokeWidth={2.1} />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">
                  <LiveDot /> Warehouse control
                </span>
                <span className="text-[10px] muted">Nashik main store</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <h1 className="display text-[22px] sm:text-[25px] font-extrabold tracking-tight break-words">Inventory control</h1>
                <Badge tone={belowMin === 0 ? "good" : "warn"}>{belowMin} below min</Badge>
                {criticalCount > 0 ? <Badge tone="bad">{criticalCount} critical</Badge> : null}
              </div>
              <p className="text-[12px] muted mt-0.5 max-w-[62ch] break-words">
                Counts, reorder points and shelf life across the kitchen store.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => toast("Stock count started", "Dairy section (demo)")}>
              <ClipboardList size={14} /> Stock Count
            </Button>
            <Button onClick={() => toast("GRN opened", "Receive stock (demo)")}>
              <Plus size={14} /> Receive Stock
            </Button>
          </div>
        </div>

        {/* Status cells */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 border-t"
          style={{ borderColor: "var(--border)" }}
        >
          {stats.map((s, i) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className={cn(
                  "px-4 py-3 min-w-0",
                  i % 2 === 1 && "border-l",
                  i >= 2 && "border-t lg:border-t-0",
                  i > 0 && "lg:border-l"
                )}
                style={{ borderColor: "var(--border)" }}
              >
                <div className="flex items-start justify-between gap-2 min-w-0">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.09em] muted truncate">{s.label}</p>
                  <span
                    className="w-6 h-6 rounded-md grid place-items-center shrink-0"
                    style={{ background: `color-mix(in srgb, ${s.tint} 10%, transparent)`, color: s.tint }}
                  >
                    <Icon size={12.5} />
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mt-1">
                  <p className="display text-[19px] sm:text-[21px] font-extrabold tracking-tight tabular-nums leading-none break-words [overflow-wrap:anywhere]">
                    {s.value}
                  </p>
                  {s.badge}
                </div>
                <p className="text-[10.5px] muted mt-1 break-words">{s.hint}</p>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-[260px_minmax(0,1fr)] gap-4 items-start min-w-0">
        {/* Zone rail */}
        <aside className="order-2 xl:order-1 min-w-0">
          <Card className="p-0 overflow-hidden xl:sticky xl:top-4 min-w-0">
            <div className="px-4 pt-4 pb-3 border-b min-w-0" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] muted">Storage map</p>
                  <h2 className="display text-[14px] font-bold mt-0.5">Zones</h2>
                </div>
                <span className="mono text-[10.5px] muted shrink-0">4 areas</span>
              </div>
            </div>

            <ul className="p-2 space-y-1">
              {ZONES.map((z) => {
                const Icon = z.icon;
                const zoneRows = inventory.filter((r) => META[r.item]?.zone === z.name);
                const zoneBelow = zoneRows.filter((r) => r.status !== "ok").length;
                const hasCritical = zoneRows.some((r) => r.status === "critical");
                const lineCount = z.register ?? zoneRows.length;
                const tone = z.register
                  ? "var(--muted)"
                  : hasCritical
                    ? "var(--bad)"
                    : zoneBelow > 0
                      ? "var(--warn)"
                      : "var(--good)";
                return (
                  <li key={z.name} className="rounded-lg px-2 py-2.5 min-w-0" style={{ background: "transparent" }}>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                        style={{ background: `color-mix(in srgb, ${z.tint} 10%, transparent)`, color: z.tint }}
                      >
                        <Icon size={14.5} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[12.5px] font-semibold truncate">{z.name}</span>
                          <span className="mono text-[10.5px] muted shrink-0 tabular-nums">{lineCount} {z.register ? "reg" : "lines"}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 mt-0.5">
                          <span className="text-[10px] muted truncate">{z.label}</span>
                          <span className="text-[10px] font-semibold shrink-0 whitespace-nowrap" style={{ color: tone }}>
                            {z.register ? "register" : zoneBelow > 0 ? `${zoneBelow} below` : "healthy"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-[9.5px] muted mt-1.5 pl-[42px]">{z.countNote}</p>
                  </li>
                );
              })}
            </ul>

            <div className="px-4 py-3.5 border-t min-w-0" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[11.5px] font-bold">Reorder queue</h3>
                <span
                  className="text-[9.5px] font-semibold rounded-full px-1.5 py-0.5 tabular-nums"
                  style={{ background: "var(--warn-bg)", color: "var(--warn)", border: "1px solid color-mix(in srgb, var(--warn) 16%, transparent)" }}
                >
                  {reorderRows.length}
                </span>
              </div>
              <ul className="mt-2 space-y-1.5">
                {reorderRows.map((r) => {
                  const tint = statusTone(r.status);
                  return (
                    <li key={r.item} className="flex items-center gap-2 min-w-0">
                      <span aria-hidden className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: tint }} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11.5px] font-semibold truncate">{r.item}</p>
                        <p className="text-[9.5px] muted truncate">{r.stock} on hand · min {r.min}</p>
                      </div>
                      <span className="mono text-[10px] font-semibold shrink-0 tabular-nums" style={{ color: tint }}>
                        {Math.round(ratioOf(r))}%
                      </span>
                    </li>
                  );
                })}
              </ul>
              <Button
                size="sm"
                variant="secondary"
                className="w-full mt-3"
                onClick={() => toast("Purchase order drafted", `${reorderRows.length} lines ready for supplier split (demo)`)}
              >
                <ClipboardList size={13} /> Raise purchase order
              </Button>
            </div>

            <div
              className="px-4 py-3 border-t flex items-start gap-2 min-w-0"
              style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}
            >
              <CalendarClock size={13} style={{ color: "var(--warn)" }} className="shrink-0 mt-0.5" />
              <p className="text-[10px] muted leading-relaxed break-words">
                <span className="font-semibold" style={{ color: "var(--warn)" }}>2 batches</span> leave shelf within 7 days · Milk, Cheese Slice.
              </p>
            </div>
          </Card>
        </aside>

        {/* Ledger */}
        <section className="order-1 xl:order-2 min-w-0 max-w-full">
          <Card className="p-0 overflow-hidden min-w-0 max-w-full">
            <div className="px-4 sm:px-5 pt-4 pb-3.5 border-b min-w-0" style={{ borderColor: "var(--border)" }}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] muted">Live stock ledger</p>
                  <h2 className="display text-[15px] font-bold mt-0.5">Ingredient lines</h2>
                  <p className="text-[11.5px] muted mt-0.5" aria-live="polite">
                    {rows.length} of {inventory.length} lines · on-hand vs reorder point
                  </p>
                </div>
                <div className="relative w-full sm:w-[270px] max-w-full min-w-0">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
                  <Input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search ingredients, zones…"
                    aria-label="Search ingredients"
                    className="pl-9"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Stock status filter">
                  {FILTERS.map((f) => (
                    <NeuToggle
                      key={f.id}
                      label={`Show ${f.label.toLowerCase()}`}
                      pressed={filter === f.id}
                      onClick={() => setFilter(f.id)}
                    >
                      {f.label}
                      <span className="mono text-[9.5px] tabular-nums opacity-70">
                        {inventory.filter((r) => matchesFilter(r, f.id)).length}
                      </span>
                    </NeuToggle>
                  ))}
                </div>
                <p className="text-[9.5px] muted hidden sm:block">Bar scale 0–2× minimum · marker = reorder point</p>
              </div>
            </div>

            <div className="overflow-x-auto scroll-thin max-w-full" role="region" aria-label="Stock ledger table" tabIndex={0}>
              <table className="w-full text-[12.5px] min-w-[720px]">
                <thead>
                  <tr
                    className="text-left text-[9.5px] uppercase tracking-[0.09em] muted border-b"
                    style={{ background: "var(--card-elev)", borderColor: "var(--border)" }}
                  >
                    <th scope="col" className="py-2.5 pl-4 pr-3 font-semibold w-[26%]">Ingredient</th>
                    <th scope="col" className="py-2.5 px-3 font-semibold w-[24%]">On hand · level</th>
                    <th scope="col" className="py-2.5 px-3 font-semibold whitespace-nowrap">Reorder point</th>
                    <th scope="col" className="py-2.5 px-3 font-semibold whitespace-nowrap">Expiry runway</th>
                    <th scope="col" className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">Value</th>
                    <th scope="col" className="py-2.5 pl-3 pr-4 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {rows.map((r) => {
                    const meta = META[r.item];
                    const tint = statusTone(r.status);
                    return (
                      <tr
                        key={r.item}
                        className="transition-colors hover:bg-[var(--card-elev)]"
                        style={{ background: "var(--card)" }}
                      >
                        <td className="relative py-2.5 pl-4 pr-3 align-middle">
                          {r.status !== "ok" ? (
                            <span
                              aria-hidden
                              className="absolute left-0 top-2 bottom-2 w-[2px] rounded-r-full"
                              style={{ background: tint }}
                            />
                          ) : null}
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                              style={{ background: `color-mix(in srgb, ${tint} 9%, transparent)`, color: tint }}
                            >
                              <Package size={14} />
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold break-words">{r.item}</p>
                              <p className="text-[10px] muted truncate">
                                {meta?.zone ?? "Unassigned"} · <span className="mono">{meta?.code ?? "—"}</span>
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 align-middle">
                          <LevelBar row={r} />
                        </td>
                        <td className="py-2.5 px-3 align-middle">
                          <p className="mono text-[11.5px] font-medium whitespace-nowrap">{r.min}</p>
                          <p className="text-[9.5px] muted whitespace-nowrap">lead {meta?.lead ?? 2}d</p>
                        </td>
                        <td className="py-2.5 px-3 align-middle">
                          <ExpiryRunway days={meta?.shelfLife ?? 30} />
                        </td>
                        <td className="py-2.5 px-3 align-middle text-right">
                          <span className="mono text-[12px] font-semibold whitespace-nowrap tabular-nums">{r.value}</span>
                        </td>
                        <td className="py-2.5 pl-3 pr-4 align-middle text-right">
                          <Badge tone={r.status === "ok" ? "good" : r.status}>{statusLabel(r.status)}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center px-4">
                        <span
                          className="mx-auto w-11 h-11 rounded-xl grid place-items-center"
                          style={{ background: "var(--card-elev)", color: "var(--muted)" }}
                        >
                          <Search size={18} />
                        </span>
                        <p className="display text-[13.5px] font-semibold mt-3">No stock lines match</p>
                        <p className="text-[11.5px] muted mt-1">Try another status filter or clear the search.</p>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="mt-3"
                          onClick={() => { setQ(""); setFilter("all"); }}
                        >
                          Reset view
                        </Button>
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>

            <div className="border-t min-w-0" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
              <div className="grid grid-cols-2 sm:grid-cols-4">
                {[
                  { label: "Lines shown", value: String(rows.length), tone: "var(--text)" },
                  { label: "On-hand value", value: inr(stockValue), tone: "var(--text)" },
                  { label: "Below min", value: `${belowMin} of ${inventory.length}`, tone: "var(--warn)" },
                  { label: "Healthy", value: `${healthyCount} of ${inventory.length}`, tone: "var(--good)" },
                ].map((s, i) => (
                  <div
                    key={s.label}
                    className={cn(
                      "px-4 py-2.5 min-w-0",
                      i % 2 === 1 && "border-l",
                      i >= 2 && "border-t sm:border-t-0",
                      i > 0 && "sm:border-l"
                    )}
                    style={{ borderColor: "var(--border)" }}
                  >
                    <p className="text-[9px] font-semibold uppercase tracking-[0.08em] muted truncate">{s.label}</p>
                    <p className="mono text-[11.5px] font-bold mt-0.5 tabular-nums truncate" style={{ color: s.tone }}>{s.value}</p>
                  </div>
                ))}
              </div>
              <div className="px-4 sm:px-5 py-3 border-t flex items-start gap-2 min-w-0" style={{ borderColor: "var(--border)" }}>
                <Info size={13} className="shrink-0 mt-0.5" style={{ color: "var(--brand)" }} />
                <p className="text-[11px] muted break-words leading-relaxed">
                  Stock value = sum of line values (<span className="font-semibold" style={{ color: "var(--text)" }}>{inr(stockValue)}</span>).
                  Opening + Received − Consumption − Wastage ± Adjustments = Expected. Today&apos;s count variance is
                  <span className="font-semibold" style={{ color: "var(--text)" }}> ₹4,850</span> across {belowMin} below-min lines:
                  {" "}Tomato, Cooking Oil, Cheese Slice.
                </p>
              </div>
            </div>
          </Card>

          <p className="flex items-center gap-1.5 text-[10px] muted mt-2 px-1">
            <ArrowUpRight size={11} /> Low lines are lead-time adjusted · stock keeps moving until the next count.
          </p>
        </section>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import {
  PackagePlus, ClipboardList, Search, Plus, IndianRupee, PackageCheck,
  ReceiptText, Clock3, ArrowUpRight, Send, FileCheck2, CheckCircle2,
  ChevronRight, TriangleAlert, Route, CalendarDays, Boxes,
} from "lucide-react";
import { Card, Badge, Button, Input } from "@/components/ui";
import { toast } from "@/components/toast";
import { inr } from "@/lib/format";
import { cn } from "@/lib/utils";

type Lane = "Draft" | "Sent" | "Partial" | "Received" | "Closed";

type Line = { name: string; qty: string; rate: number; amount: number };
type TrailStep = { label: string; when: string; done: boolean };

type PurchaseOrder = {
  id: string;
  supplier: string;
  items: string;
  amount: string;
  status: string;
  lane: Lane;
  age: number;
  next: string;
  progress: number;
  lines: Line[];
  trail: TrailStep[];
};

const STAGES = ["Request", "Approval", "PO sent", "GRN", "Invoice", "Payable"];

const laneDepth: Record<Lane, number> = {
  Draft: 1,
  Sent: 3,
  Partial: 4,
  Received: 4,
  Closed: 6,
};

const trailFor = (lane: Lane): TrailStep[] =>
  STAGES.map((label, i) => ({
    label,
    when: i < laneDepth[lane] ? (i === 0 ? "11 Oct" : `${12 + i} Oct`) : "Pending",
    done: i < laneDepth[lane],
  }));

const pos: PurchaseOrder[] = [
  {
    id: "PO-118",
    supplier: "Sharma Dairy",
    items: "Paneer 20kg, Milk 60L",
    amount: "₹18,400",
    status: "Approved",
    lane: "Sent",
    age: 2,
    next: "GRN expected 16 Oct",
    progress: 35,
    lines: [
      { name: "Paneer", qty: "20 kg", rate: 620, amount: 12400 },
      { name: "Milk", qty: "60 L", rate: 100, amount: 6000 },
    ],
    trail: trailFor("Sent"),
  },
  {
    id: "PO-117",
    supplier: "Nashik Veg Mart",
    items: "Veg 120kg",
    amount: "₹9,600",
    status: "Received",
    lane: "Received",
    age: 1,
    next: "Invoice awaited",
    progress: 80,
    lines: [{ name: "Mixed vegetables", qty: "120 kg", rate: 80, amount: 9600 }],
    trail: trailFor("Received"),
  },
  {
    id: "PO-116",
    supplier: "Grain House",
    items: "Rice 100kg, Flour 80kg",
    amount: "₹21,400",
    status: "Received",
    lane: "Received",
    age: 1,
    next: "Invoice awaited",
    progress: 80,
    lines: [
      { name: "Rice", qty: "100 kg", rate: 150, amount: 15000 },
      { name: "Flour", qty: "80 kg", rate: 80, amount: 6400 },
    ],
    trail: trailFor("Received"),
  },
  {
    id: "PO-115",
    supplier: "Shree Oil Depot",
    items: "Oil 4 tins",
    amount: "₹10,200",
    status: "Invoiced",
    lane: "Closed",
    age: 4,
    next: "Payable scheduled 18 Oct",
    progress: 100,
    lines: [{ name: "Refined oil", qty: "4 tins", rate: 2550, amount: 10200 }],
    trail: trailFor("Closed"),
  },
  {
    id: "PO-119",
    supplier: "Sharma Dairy",
    items: "Curd 30kg, Butter 5kg",
    amount: "₹12,600",
    status: "Draft",
    lane: "Draft",
    age: 0,
    next: "Send for approval",
    progress: 18,
    lines: [
      { name: "Curd", qty: "30 kg", rate: 180, amount: 5400 },
      { name: "Butter", qty: "5 kg", rate: 1440, amount: 7200 },
    ],
    trail: trailFor("Draft"),
  },
  {
    id: "PO-120",
    supplier: "Grain House",
    items: "Basmati 40kg",
    amount: "₹8,600",
    status: "Draft",
    lane: "Draft",
    age: 1,
    next: "Awaiting rate check",
    progress: 18,
    lines: [{ name: "Basmati rice", qty: "40 kg", rate: 215, amount: 8600 }],
    trail: trailFor("Draft"),
  },
  {
    id: "PO-114",
    supplier: "Nashik Veg Mart",
    items: "Onion 60kg, Tomato 40kg",
    amount: "₹11,400",
    status: "Partial",
    lane: "Partial",
    age: 3,
    next: "20kg onion balance due 15 Oct",
    progress: 62,
    lines: [
      { name: "Onion", qty: "60 kg", rate: 90, amount: 5400 },
      { name: "Tomato", qty: "40 kg", rate: 150, amount: 6000 },
    ],
    trail: trailFor("Partial"),
  },
  {
    id: "PO-113",
    supplier: "Shree Oil Depot",
    items: "Groundnut oil 6 tins",
    amount: "₹15,300",
    status: "Partial",
    lane: "Partial",
    age: 2,
    next: "3 tins balance due 16 Oct",
    progress: 54,
    lines: [{ name: "Groundnut oil", qty: "6 tins", rate: 2550, amount: 15300 }],
    trail: trailFor("Partial"),
  },
  {
    id: "PO-112",
    supplier: "Cold Press Co",
    items: "Mustard oil 4 tins",
    amount: "₹11,800",
    status: "Closed",
    lane: "Closed",
    age: 6,
    next: "Paid · 12 Oct",
    progress: 100,
    lines: [{ name: "Mustard oil", qty: "4 tins", rate: 2950, amount: 11800 }],
    trail: trailFor("Closed"),
  },
  {
    id: "PO-111",
    supplier: "Grain House",
    items: "Toor dal 50kg, Chana 40kg",
    amount: "₹16,900",
    status: "Sent",
    lane: "Sent",
    age: 1,
    next: "Supplier confirmation due",
    progress: 35,
    lines: [
      { name: "Toor dal", qty: "50 kg", rate: 210, amount: 10500 },
      { name: "Chana", qty: "40 kg", rate: 160, amount: 6400 },
    ],
    trail: trailFor("Sent"),
  },
];

const LANES: { key: Lane; tint: string; hint: string }[] = [
  { key: "Draft", tint: "var(--kpi-violet)", hint: "Requisition" },
  { key: "Sent", tint: "var(--kpi-blue)", hint: "Awaiting GRN" },
  { key: "Partial", tint: "var(--kpi-orange)", hint: "Balance due" },
  { key: "Received", tint: "var(--kpi-teal)", hint: "Invoice awaited" },
  { key: "Closed", tint: "var(--kpi-indigo)", hint: "Payable settled" },
];

const money = (v: string) => Number(v.replace(/[^0-9]/g, "")) || 0;

const ageStyle = (days: number): React.CSSProperties => {
  const tint = days >= 4 ? "var(--bad)" : days >= 2 ? "var(--warn)" : "var(--good)";
  return {
    color: tint,
    background: `color-mix(in srgb, ${tint} 10%, transparent)`,
    border: `1px solid color-mix(in srgb, ${tint} 20%, transparent)`,
  };
};

const laneTint = (lane: Lane) => LANES.find((l) => l.key === lane)?.tint ?? "var(--brand)";

export default function PurchaseOrders() {
  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState("PO-118");

  const filtered = pos.filter(
    (r) => !q || `${r.id} ${r.supplier} ${r.items} ${r.status} ${r.lane}`.toLowerCase().includes(q.toLowerCase())
  );
  const selected = filtered.find((r) => r.id === selectedId) ?? filtered[0] ?? null;

  const committed = pos.reduce((sum, r) => sum + money(r.amount), 0);
  const visibleValue = filtered.reduce((sum, r) => sum + money(r.amount), 0);
  const awaitingGrn = pos.filter((r) => r.lane === "Sent" || r.lane === "Partial").length;
  const avgAge = pos.reduce((sum, r) => sum + r.age, 0) / pos.length;

  const laneStats = LANES.map((lane) => {
    const orders = filtered.filter((r) => r.lane === lane.key);
    return {
      ...lane,
      orders,
      count: orders.length,
      value: orders.reduce((sum, r) => sum + money(r.amount), 0),
    };
  });

  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      {/* Ledger masthead */}
      <Card className="relative p-0 overflow-hidden min-w-0 max-w-full">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
          style={{ background: "linear-gradient(90deg, var(--kpi-violet), var(--kpi-indigo), var(--kpi-blue))", opacity: 0.85 }}
        />
        <div className="relative p-5 sm:p-6">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-stretch">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                  style={{
                    background: "color-mix(in srgb, var(--kpi-violet) 10%, transparent)",
                    color: "var(--kpi-violet)",
                    border: "1px solid color-mix(in srgb, var(--kpi-violet) 20%, transparent)",
                  }}
                >
                  <PackagePlus size={16} strokeWidth={2.1} />
                </span>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] muted">Procurement pipeline</p>
                <Badge tone="info">Cycle 14–20 Oct</Badge>
              </div>
              <h1 className="display text-[24px] sm:text-[29px] font-extrabold tracking-tight mt-3 break-words">Purchase Orders</h1>
              <p className="text-[13px] muted mt-1 max-w-[66ch]">
                Every requisition, supplier commitment and inward receipt on one rail — so spend never sits unattended.
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-3.5">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold"
                  style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
                >
                  <ClipboardList size={11} style={{ color: "var(--kpi-violet)" }} /> {pos.length} orders this cycle
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold"
                  style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
                >
                  <Clock3 size={11} style={{ color: "var(--kpi-orange)" }} /> Avg age {avgAge.toFixed(1)} days
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold"
                  style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
                >
                  <TriangleAlert size={11} style={{ color: "var(--kpi-rose)" }} /> {awaitingGrn} awaiting goods
                </span>
              </div>
            </div>

            <div
              className="relative rounded-xl p-4 min-w-0 overflow-hidden"
              style={{
                background: "linear-gradient(160deg, color-mix(in srgb, var(--kpi-violet) 7%, var(--card-elev)), var(--card-elev))",
                border: "1px solid var(--border)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.11em] muted">Committed spend</p>
                <IndianRupee size={13} style={{ color: "var(--kpi-violet)" }} />
              </div>
              <p className="mono text-[24px] sm:text-[27px] font-bold tracking-tight mt-1.5 tabular-nums break-words">{inr(committed)}</p>
              <p className="text-[10.5px] muted mt-1">
                {filtered.length} of {pos.length} orders shown · {inr(visibleValue)} in view
              </p>
              <div className="h-1.5 rounded-full overflow-hidden mt-3" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${Math.round((visibleValue / Math.max(committed, 1)) * 100)}%`,
                    background: "linear-gradient(90deg, var(--kpi-violet), var(--kpi-indigo))",
                  }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 mt-2">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.08em] muted">Cycle envelope</span>
                <span className="text-[10px] mono muted tabular-nums">
                  {Math.round((visibleValue / Math.max(committed, 1)) * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Signature: pipeline pressure rail */}
        <div className="border-t px-5 py-4 min-w-0" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.13em] muted">Pipeline pressure · value by lane</p>
            <p className="text-[10px] mono muted tabular-nums">{inr(committed)} live</p>
          </div>
          <div
            className="flex h-2.5 rounded-full overflow-hidden mt-2.5 gap-[2px]"
            style={{ background: "var(--border)" }}
            role="img"
            aria-label={`Pipeline value split: ${laneStats.map((l) => `${l.key} ${inr(l.value)}`).join(", ")}`}
          >
            {laneStats.map((lane) => (
              <span
                key={lane.key}
                className="block h-full min-w-[4px]"
                style={{
                  width: `${Math.max((lane.value / Math.max(committed, 1)) * 100, 1.5)}%`,
                  background: `linear-gradient(180deg, color-mix(in srgb, ${lane.tint} 82%, white), ${lane.tint})`,
                }}
              />
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-x-4 gap-y-2.5 mt-3">
            {laneStats.map((lane) => (
              <div key={lane.key} className="flex items-start gap-1.5 min-w-0">
                <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: lane.tint }} />
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold truncate">
                    {lane.key} <span className="muted font-normal">· {lane.count}</span>
                  </p>
                  <p className="mono text-[10px] muted tabular-nums truncate">{inr(lane.value)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Kanban */}
      <Card className="relative p-0 overflow-hidden min-w-0 max-w-full">
        <div className="px-5 pt-5 pb-4 border-b min-w-0" style={{ borderColor: "var(--border)" }}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                  style={{ background: "color-mix(in srgb, var(--brand) 9%, transparent)", color: "var(--brand)" }}
                >
                  <Route size={15} strokeWidth={2.1} />
                </span>
                <h2 className="display text-[15px] font-semibold tracking-[-0.01em]">Live lanes</h2>
                <Badge tone={filtered.length ? "brand" : "warn"}>{filtered.length} matching</Badge>
              </div>
              <p className="text-[11.5px] muted mt-1">Click any order to open its drill-down. Search filters lanes and the register.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <div className="relative w-full sm:w-[250px] min-w-0">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search PO, supplier, item…"
                  aria-label="Search purchase orders"
                  className="pl-9"
                />
              </div>
              <Button onClick={() => toast("Request drafted", "Purchase request (demo)")}>
                <Plus size={14} /> New Request
              </Button>
            </div>
          </div>
        </div>

        <div
          className="overflow-x-auto scroll-thin max-w-full p-3.5 sm:p-4"
          role="region"
          aria-label="Procurement kanban board"
          tabIndex={0}
        >
          <div className="flex items-stretch gap-3 min-w-max xl:min-w-0 xl:w-full">
            {laneStats.map((lane) => (
              <section
                key={lane.key}
                aria-label={`${lane.key} lane, ${lane.count} orders`}
                className="w-[272px] sm:w-[286px] xl:w-auto xl:flex-1 xl:min-w-[214px] shrink-0 rounded-xl border overflow-hidden min-w-0"
                style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}
              >
                <div className="h-[3px] w-full" style={{ background: `linear-gradient(90deg, ${lane.tint}, color-mix(in srgb, ${lane.tint} 20%, transparent))` }} />
                <div className="px-3 py-2.5 border-b min-w-0" style={{ borderColor: "var(--border)" }}>
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: lane.tint, boxShadow: `0 0 0 3px color-mix(in srgb, ${lane.tint} 12%, transparent)` }} />
                    <p className="text-[11.5px] font-bold truncate">{lane.key}</p>
                    <span
                      className="ml-auto text-[10px] font-semibold rounded-full px-1.5 min-w-[18px] h-[18px] grid place-items-center tabular-nums shrink-0"
                      style={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--muted)" }}
                    >
                      {lane.count}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-1 min-w-0">
                    <p className="text-[9.5px] uppercase tracking-[0.07em] muted truncate">{lane.hint}</p>
                    <p className="mono text-[10px] muted tabular-nums shrink-0">{inr(lane.value)}</p>
                  </div>
                </div>

                <div className="p-2 space-y-2 min-h-[180px]">
                  {lane.orders.map((r) => {
                    const isSelected = selected?.id === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSelectedId(r.id)}
                        aria-label={`Open ${r.id} from ${r.supplier}, ${r.amount}, ${r.age} days old`}
                        aria-pressed={isSelected}
                        className={cn(
                          "w-full text-left rounded-xl p-3 transition-all duration-150 cursor-pointer min-w-0",
                          "hover:-translate-y-0.5"
                        )}
                        style={{
                          background: isSelected ? `color-mix(in srgb, ${lane.tint} 7%, var(--card))` : "var(--card)",
                          border: `1px solid ${isSelected ? `color-mix(in srgb, ${lane.tint} 38%, var(--border))` : "var(--border)"}`,
                          boxShadow: isSelected ? `0 0 0 1px color-mix(in srgb, ${lane.tint} 28%, transparent)` : "var(--shadow-xs)",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="mono text-[10.5px] font-bold tracking-tight truncate">{r.id}</span>
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold whitespace-nowrap shrink-0 tabular-nums"
                            style={ageStyle(r.age)}
                          >
                            <Clock3 size={9} />
                            {r.age === 0 ? "new" : `${r.age}d`}
                          </span>
                        </div>
                        <p className="text-[12.5px] font-semibold truncate mt-2">{r.supplier}</p>
                        <p className="text-[10.5px] muted leading-snug mt-0.5 break-words line-clamp-2">{r.items}</p>

                        <div className="flex items-end justify-between gap-2 mt-2.5">
                          <div className="min-w-0">
                            <p className="text-[8.5px] font-semibold uppercase tracking-[0.09em] muted">Value</p>
                            <p className="mono text-[12.5px] font-bold tabular-nums truncate">{r.amount}</p>
                          </div>
                          <span
                            className="w-6 h-6 rounded-md grid place-items-center shrink-0"
                            style={{ background: `color-mix(in srgb, ${lane.tint} 9%, transparent)`, color: lane.tint }}
                            aria-hidden
                          >
                            <ArrowUpRight size={12.5} />
                          </span>
                        </div>

                        <div className="mt-2.5">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[9px] uppercase tracking-[0.07em] muted truncate">{r.status}</span>
                            <span className="text-[9px] mono muted tabular-nums shrink-0">{r.progress}%</span>
                          </div>
                          <div className="h-1 rounded-full overflow-hidden" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                            <span
                              className="block h-full rounded-full"
                              style={{ width: `${r.progress}%`, background: lane.tint }}
                            />
                          </div>
                          <p className="text-[9.5px] muted mt-1.5 truncate">{r.next}</p>
                        </div>
                      </button>
                    );
                  })}
                  {lane.orders.length === 0 && (
                    <div
                      className="rounded-xl border border-dashed px-3 py-6 text-center min-w-0"
                      style={{ borderColor: "var(--border-strong)" }}
                    >
                      <Boxes size={16} className="mx-auto muted" />
                      <p className="text-[10.5px] muted mt-2 break-words">
                        {q ? "No matches in this lane" : "Nothing in this stage"}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            ))}
          </div>
        </div>
      </Card>

      {/* Drill-down + register */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] min-w-0">
        <Card className="p-0 overflow-hidden min-w-0 max-w-full">
          <div className="px-5 pt-4 pb-3 border-b flex flex-wrap items-center justify-between gap-2 min-w-0" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                style={{ background: "color-mix(in srgb, var(--kpi-violet) 9%, transparent)", color: "var(--kpi-violet)" }}
              >
                <FileCheck2 size={15} />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold truncate">Order drill-down</p>
                <p className="text-[10.5px] muted truncate">Selected commitment · line detail and trail</p>
              </div>
            </div>
            {selected ? <Badge tone={selected.lane === "Closed" ? "good" : selected.lane === "Partial" ? "warn" : "info"}>{selected.lane}</Badge> : null}
          </div>

          {selected ? (
            <div className="p-4 sm:p-5 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="mono text-[11px] font-bold">{selected.id}</p>
                    <span
                      className="text-[9.5px] font-bold uppercase tracking-[0.08em] rounded-full px-2 py-0.5"
                      style={{
                        color: laneTint(selected.lane),
                        background: `color-mix(in srgb, ${laneTint(selected.lane)} 9%, transparent)`,
                        border: `1px solid color-mix(in srgb, ${laneTint(selected.lane)} 18%, transparent)`,
                      }}
                    >
                      {selected.status}
                    </span>
                  </div>
                  <p className="display text-[16px] font-semibold mt-1.5 break-words">{selected.supplier}</p>
                  <p className="text-[11.5px] muted mt-0.5 break-words">{selected.items}</p>
                </div>
                <div className="sm:text-right min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.1em] muted">Order value</p>
                  <p className="mono text-[18px] font-bold tabular-nums">{selected.amount}</p>
                  <p className="text-[10px] muted">{selected.age === 0 ? "created today" : `${selected.age} days open`}</p>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto scroll-thin rounded-lg border max-w-full" style={{ borderColor: "var(--border)" }} tabIndex={0} role="region" aria-label="Order line items">
                <table className="w-full text-[11.5px] min-w-[380px]">
                  <thead>
                    <tr className="text-left text-[9px] uppercase tracking-[0.08em] muted" style={{ background: "var(--card-elev)" }}>
                      <th scope="col" className="py-2 px-3 font-semibold">Line</th>
                      <th scope="col" className="py-2 px-3 font-semibold text-right">Qty</th>
                      <th scope="col" className="py-2 px-3 font-semibold text-right">Rate</th>
                      <th scope="col" className="py-2 px-3 font-semibold text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: "var(--border)" } as React.CSSProperties}>
                    {selected.lines.map((line) => (
                      <tr key={line.name}>
                        <td className="py-2 px-3 font-medium">{line.name}</td>
                        <td className="py-2 px-3 text-right mono muted whitespace-nowrap">{line.qty}</td>
                        <td className="py-2 px-3 text-right mono muted whitespace-nowrap tabular-nums">{inr(line.rate)}</td>
                        <td className="py-2 px-3 text-right mono font-semibold whitespace-nowrap tabular-nums">{inr(line.amount)}</td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={3} className="py-2 px-3 text-[10px] font-semibold uppercase tracking-[0.07em] muted">Net order value</td>
                      <td className="py-2 px-3 text-right mono font-bold whitespace-nowrap tabular-nums">{selected.amount}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.1em] muted">Purchase-to-pay trail</p>
                  <p className="text-[10px] mono muted truncate">{selected.next}</p>
                </div>
                <ol className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mt-2" aria-label="Purchase to pay trail">
                  {selected.trail.map((step) => (
                    <li
                      key={step.label}
                      className="rounded-lg px-2.5 py-2 min-w-0"
                      style={{
                        background: step.done ? `color-mix(in srgb, ${laneTint(selected.lane)} 6%, var(--card))` : "var(--card-elev)",
                        border: "1px solid var(--border)",
                      }}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        {step.done ? (
                          <CheckCircle2 size={11} className="shrink-0" style={{ color: "var(--good)" }} />
                        ) : (
                          <span className="w-[11px] h-[11px] rounded-full border shrink-0" style={{ borderColor: "var(--border-strong)" }} />
                        )}
                        <p className="text-[10.5px] font-semibold truncate">{step.label}</p>
                      </div>
                      <p className="text-[9.5px] mono muted mt-0.5 pl-[17px] truncate">{step.when}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <Button size="sm" onClick={() => toast("Reminder sent", `${selected.id} · ${selected.supplier} (demo)`)}>
                  <Send size={13} /> Send reminder
                </Button>
                <Button size="sm" variant="secondary" onClick={() => toast("GRN opened", `${selected.id} inward sheet (demo)`)}>
                  <PackageCheck size={13} /> Open GRN
                </Button>
                <Button size="sm" variant="ghost" onClick={() => toast("Invoice view", `${selected.id} invoice (demo)`)}>
                  <ReceiptText size={13} /> Invoice
                </Button>
              </div>
            </div>
          ) : (
            <div className="py-12 px-5 text-center">
              <span className="mx-auto w-10 h-10 rounded-xl grid place-items-center" style={{ background: "var(--card-elev)", color: "var(--muted)" }}>
                <Search size={17} />
              </span>
              <p className="display text-[14px] font-semibold mt-3">No order matches “{q}”</p>
              <p className="text-[11.5px] muted mt-1">Clear the search to bring the pipeline back.</p>
              <Button size="sm" variant="secondary" className="mt-3" onClick={() => setQ("")}>Clear search</Button>
            </div>
          )}
        </Card>

        <Card className="p-0 overflow-hidden min-w-0 max-w-full">
          <div className="px-5 pt-4 pb-3 border-b flex flex-wrap items-center justify-between gap-2 min-w-0" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                style={{ background: "color-mix(in srgb, var(--kpi-indigo) 9%, transparent)", color: "var(--kpi-indigo)" }}
              >
                <ClipboardList size={15} />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold truncate">Commitment register</p>
                <p className="text-[10.5px] muted truncate">All lanes · compact view</p>
              </div>
            </div>
            <span className="text-[10px] mono muted tabular-nums shrink-0">{inr(visibleValue)}</span>
          </div>

          <div
            className="max-h-[430px] overflow-y-auto scroll-thin p-2"
            role="group"
            aria-label="Purchase order register"
          >
            {filtered.map((r) => {
              const tint = laneTint(r.lane);
              const isSelected = selected?.id === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedId(r.id)}
                  aria-label={`Select ${r.id} ${r.supplier} ${r.amount}`}
                  aria-pressed={isSelected}
                  className="w-full text-left rounded-lg px-2.5 py-2.5 transition-colors min-w-0 flex items-center gap-2.5"
                  style={{ background: isSelected ? `color-mix(in srgb, ${tint} 6%, var(--card))` : "transparent" }}
                >
                  <span className="w-1 self-stretch rounded-full shrink-0" style={{ background: tint, opacity: 0.7 }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="mono text-[10.5px] font-bold truncate">{r.id}</span>
                      <span className="text-[9.5px] muted truncate">· {r.lane}</span>
                      <span className="text-[9px] muted ml-auto shrink-0">{r.age === 0 ? "new" : `${r.age}d`}</span>
                    </div>
                    <p className="text-[11.5px] font-medium truncate mt-0.5">{r.supplier}</p>
                    <p className="text-[9.5px] muted truncate">{r.items}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="mono text-[11px] font-semibold tabular-nums">{r.amount}</p>
                    <ChevronRight size={12} className="muted ml-auto mt-0.5" />
                  </div>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="py-10 text-center">
                <p className="text-[11.5px] muted">No orders in the register.</p>
              </div>
            )}
          </div>

          <div className="border-t px-4 py-3 flex flex-wrap items-center justify-between gap-2" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
            <div className="flex items-center gap-1.5 text-[10px] muted">
              <CalendarDays size={11} /> Cycle closes 20 Oct
            </div>
            <p className="text-[10px] mono muted tabular-nums">{filtered.length} orders · {inr(visibleValue)}</p>
          </div>
        </Card>
      </div>
    </div>
  );
}

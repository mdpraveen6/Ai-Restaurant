"use client";

import { useMemo, useState } from "react";
import {
  ClipboardCheck, ClipboardList, Search, Plus, Truck, TriangleAlert,
  ShieldCheck, CircleCheckBig, UserRound, PackageCheck, Clock3, ScanLine,
  Thermometer, Scale, BadgeCheck, ArrowRight, DoorOpen, Boxes, CircleDot,
} from "lucide-react";
import { Card, Badge, Button, Input, Avatar } from "@/components/ui";
import { LiveDot } from "@/components/effects";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

type Stage = "Inspection" | "Hold" | "Posted";
type Filter = "All" | Stage;

type Grn = {
  id: string;
  po: string;
  supplier: string;
  received: string;
  shortage: string;
  quality: "Good" | "Review";
  by: string;
  role: string;
  time: string;
  dock: string;
  stage: Stage;
  progress: number;
  plate: string;
  lines: { label: string; detail: string }[];
  flags: string[];
};

const grns: Grn[] = [
  {
    id: "GRN-342",
    po: "PO-117",
    supplier: "Nashik Veg Mart",
    received: "Veg 118kg",
    shortage: "2kg",
    quality: "Good",
    by: "K. More",
    role: "Storekeeper",
    time: "14:10",
    dock: "Bay 02",
    stage: "Inspection",
    progress: 82,
    plate: "MH 15 · CJ 4021",
    lines: [
      { label: "Mixed vegetables", detail: "118 of 120 kg counted" },
      { label: "Cold chain", detail: "Ambient · within limit" },
    ],
    flags: ["2 kg shortage — credit note pending"],
  },
  {
    id: "GRN-341",
    po: "PO-116",
    supplier: "Grain House",
    received: "Rice 100kg, Flour 80kg",
    shortage: "—",
    quality: "Good",
    by: "K. More",
    role: "Storekeeper",
    time: "11:35",
    dock: "Bay 01",
    stage: "Posted",
    progress: 100,
    plate: "MH 15 · DG 1188",
    lines: [
      { label: "Rice", detail: "100 of 100 kg accepted" },
      { label: "Flour", detail: "80 of 80 kg accepted" },
    ],
    flags: [],
  },
  {
    id: "GRN-340",
    po: "PO-118",
    supplier: "Sharma Dairy",
    received: "Paneer 20kg, Milk 58L",
    shortage: "2L",
    quality: "Review",
    by: "K. More",
    role: "Storekeeper",
    time: "09:20",
    dock: "Bay 02",
    stage: "Hold",
    progress: 64,
    plate: "MH 15 · BK 7734",
    lines: [
      { label: "Paneer", detail: "20 of 20 kg · probe 9°C" },
      { label: "Milk", detail: "58 of 60 L accepted" },
    ],
    flags: [
      "Cold chain breach: paneer 9°C (limit 5°C)",
      "Milk 2 L short at gate",
    ],
  },
];

const CHECKS = [
  { id: "seal", label: "Seal & bay hygiene", hint: "Vehicle seal intact, bay cleared" },
  { id: "temp", label: "Temperature probe", hint: "Cold items within receiving limit" },
  { id: "weight", label: "Weight vs purchase order", hint: "Weighbridge slip reconciled" },
  { id: "quality", label: "Quality grade", hint: "Colour, texture and freshness checked" },
  { id: "batch", label: "Batch & expiry captured", hint: "Batch code and shelf life recorded" },
];

const INITIAL_CHECKS: Record<string, Record<string, boolean>> = {
  "GRN-342": { seal: true, temp: true, weight: false, quality: true, batch: true },
  "GRN-341": { seal: true, temp: true, weight: true, quality: true, batch: true },
  "GRN-340": { seal: true, temp: false, weight: false, quality: false, batch: true },
};

const STAGE_META: Record<Stage, { tint: string; badge: string; label: string }> = {
  Inspection: { tint: "var(--kpi-blue)", badge: "info", label: "On dock" },
  Hold: { tint: "var(--kpi-rose)", badge: "bad", label: "Quality hold" },
  Posted: { tint: "var(--kpi-teal)", badge: "good", label: "Posted" },
};

const FILTERS: Filter[] = ["All", "Inspection", "Hold", "Posted"];

const EXPECTED = {
  supplier: "Sharma Dairy",
  po: "PO-119",
  time: "16:30",
  dock: "Bay 02",
  load: "Curd 30kg · Butter 5kg",
  plate: "MH 15 · AF 9002",
};

export default function GrnPage() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [selectedId, setSelectedId] = useState("GRN-342");
  const [checks, setChecks] = useState<Record<string, Record<string, boolean>>>(INITIAL_CHECKS);

  const rows = grns.filter((r) => {
    const matchesQ =
      !q || `${r.id} ${r.po} ${r.supplier} ${r.received} ${r.quality} ${r.by}`.toLowerCase().includes(q.toLowerCase());
    const matchesFilter = filter === "All" || r.stage === filter;
    return matchesQ && matchesFilter;
  });

  const selected = grns.find((r) => r.id === selectedId) ?? grns[0];
  const selectedChecks = checks[selected.id] ?? {};
  const doneCount = CHECKS.filter((c) => selectedChecks[c.id]).length;
  const completion = Math.round((doneCount / CHECKS.length) * 100);

  const exceptionRows = useMemo(
    () =>
      grns.flatMap((r) =>
        r.flags.map((flag) => ({
          id: `${r.id}-${flag}`,
          grn: r.id,
          supplier: r.supplier,
          flag,
          tint: r.quality === "Review" ? "var(--kpi-rose)" : "var(--kpi-orange)",
        }))
      ),
    []
  );

  const counts = {
    onDock: grns.filter((r) => r.stage === "Inspection").length,
    holds: grns.filter((r) => r.stage === "Hold").length,
    shortages: grns.filter((r) => r.shortage !== "—").length,
    posted: grns.filter((r) => r.stage === "Posted").length,
  };

  const toggleCheck = (id: string, key: string) => {
    setChecks((prev) => ({
      ...prev,
      [id]: { ...prev[id], [key]: !prev[id]?.[key] },
    }));
  };

  const inspect = (r: Grn) => {
    setSelectedId(r.id);
    toast("Inspection opened", `${r.id} · ${r.supplier} · ${r.dock}`);
  };

  return (
    <div className="space-y-4 sm:space-y-5 fade-up min-w-0 max-w-full">
      {/* Dock console masthead */}
      <Card className="relative p-0 overflow-hidden min-w-0 max-w-full">
        <div className="relative overflow-hidden" style={{ background: "var(--terminal-bg)", color: "#dbe3f0" }}>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(560px 240px at 88% -10%, rgba(45, 212, 191, 0.14), transparent 62%), radial-gradient(460px 220px at 4% 120%, rgba(37, 99, 235, 0.12), transparent 64%)",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.18]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(148, 163, 184, 0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.16) 1px, transparent 1px)",
              backgroundSize: "38px 38px",
              maskImage: "radial-gradient(520px 240px at 90% 0%, black, transparent 76%)",
              WebkitMaskImage: "radial-gradient(520px 240px at 90% 0%, black, transparent 76%)",
            }}
          />
          <div className="relative p-5 sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                    style={{ background: "rgba(45, 212, 191, 0.12)", border: "1px solid rgba(45, 212, 191, 0.24)", color: "#5eead4" }}
                  >
                    <DoorOpen size={15} strokeWidth={2.1} />
                  </span>
                  <p className="mono text-[9.5px] font-semibold uppercase tracking-[0.17em]" style={{ color: "#94a3b8" }}>
                    Receiving dock · Bay 02
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.08em]" style={{ color: "#86efac" }}>
                    <LiveDot /> Live
                  </span>
                  <span className="mono text-[9.5px] ml-auto sm:ml-0" style={{ color: "#64748b" }}>14:32 IST</span>
                </div>
                <h1 className="display text-[24px] sm:text-[29px] font-extrabold tracking-tight mt-3" style={{ color: "#f2f4f7" }}>
                  Goods Received
                </h1>
                <p className="text-[12.5px] mt-1 max-w-[62ch] break-words" style={{ color: "#94a3b8" }}>
                  Trucks, inspection sheets and quality flags at the inward gate — stock posts the moment a receipt clears the dock.
                </p>
                <div className="flex flex-wrap items-center gap-1.5 mt-3.5">
                  {[
                    { icon: <ClipboardCheck size={11} />, label: `${grns.length} receipts today` },
                    { icon: <Thermometer size={11} />, label: "Cold chain ≤5°C" },
                    { icon: <UserRound size={11} />, label: "Receiver · K. More" },
                  ].map((chip) => (
                    <span
                      key={chip.label}
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold"
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#cbd5e1" }}
                    >
                      {chip.icon}
                      {chip.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex w-full flex-col gap-2.5 sm:flex-row lg:w-auto lg:flex-col lg:items-stretch">
                <div className="min-w-0 rounded-xl p-3.5 flex-1" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="mono text-[9px] uppercase tracking-[0.13em]" style={{ color: "#64748b" }}>Next inbound</p>
                    <Clock3 size={12} style={{ color: "#5eead4" }} />
                  </div>
                  <p className="mono text-[15px] font-semibold mt-1.5 break-words" style={{ color: "#f2f4f7" }}>
                    {EXPECTED.time} · {EXPECTED.supplier}
                  </p>
                  <p className="text-[10.5px] mt-0.5 break-words" style={{ color: "#94a3b8" }}>
                    {EXPECTED.po} · {EXPECTED.load}
                  </p>
                  <p className="mono text-[9.5px] mt-1.5" style={{ color: "#64748b" }}>{EXPECTED.dock} · {EXPECTED.plate}</p>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => toast("GRN opened", "Record inward (demo)")}
                  className="shrink-0 text-[var(--ink)]"
                >
                  <Plus size={14} /> New GRN
                </Button>
              </div>
            </div>
          </div>

          <div
            className="relative grid grid-cols-2 lg:grid-cols-4 gap-px"
            style={{ background: "rgba(255,255,255,0.08)", borderTop: "1px solid rgba(255,255,255,0.08)" }}
          >
            {[
              { label: "On dock", value: String(counts.onDock), sub: "awaiting inspection", icon: <Truck size={14} />, tint: "#7dd3fc" },
              { label: "Quality hold", value: String(counts.holds), sub: "cold chain breach", icon: <ShieldCheck size={14} />, tint: "#fda4af" },
              { label: "Shortage lines", value: String(counts.shortages), sub: "qty short at gate", icon: <Scale size={14} />, tint: "#fdba74" },
              { label: "Posted today", value: String(counts.posted), sub: "inventory updated", icon: <CircleCheckBig size={14} />, tint: "#5eead4" },
            ].map((m) => (
              <div key={m.label} className="p-3.5 min-w-0" style={{ background: "var(--terminal-bg)" }}>
                <div className="flex items-center justify-between gap-2">
                  <p className="mono text-[8.5px] font-semibold uppercase tracking-[0.12em] truncate" style={{ color: "#64748b" }}>{m.label}</p>
                  <span style={{ color: m.tint }}>{m.icon}</span>
                </div>
                <p className="mono text-[19px] font-bold leading-none mt-1.5 tabular-nums" style={{ color: "#e9ebef" }}>{m.value}</p>
                <p className="text-[9.5px] mt-1 truncate" style={{ color: "#64748b" }}>{m.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.85fr)] items-start min-w-0">
        {/* Inbound timeline */}
        <Card className="p-0 overflow-hidden min-w-0 max-w-full">
          <div className="px-5 pt-4 pb-3 border-b min-w-0" style={{ borderColor: "var(--border)" }}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-9 h-9 rounded-lg grid place-items-center shrink-0"
                  style={{ background: "color-mix(in srgb, var(--kpi-teal) 10%, transparent)", color: "var(--kpi-teal)" }}
                >
                  <Truck size={16} strokeWidth={2.1} />
                </span>
                <div className="min-w-0">
                  <p className="display text-[13px] font-semibold truncate">Inbound timeline</p>
                  <p className="text-[10.5px] muted truncate">Gate arrival → inspection → posted receipt</p>
                </div>
              </div>
              <span className="text-[10px] mono muted tabular-nums shrink-0">
                {rows.length} / {grns.length} receipts
              </span>
            </div>

            <div className="flex flex-col gap-2 mt-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-[260px] min-w-0">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search receipts…"
                  aria-label="Search receipts"
                  className="pl-9"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Receipt status filter">
                {FILTERS.map((f) => {
                  const count = f === "All" ? grns.length : grns.filter((r) => r.stage === f).length;
                  const active = filter === f;
                  return (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(f)}
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-[10.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      style={
                        active
                          ? { color: "var(--kpi-teal)", background: "color-mix(in srgb, var(--kpi-teal) 9%, transparent)", border: "1px solid color-mix(in srgb, var(--kpi-teal) 24%, transparent)" }
                          : { color: "var(--muted)", background: "var(--card-elev)", border: "1px solid var(--border)" }
                      }
                    >
                      {f}
                      <span className="mono opacity-70 tabular-nums">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5 min-w-0">
            <div className="relative pl-5 min-w-0">
              <span aria-hidden className="absolute left-[3px] top-3 bottom-3 w-px" style={{ background: "var(--border)" }} />
              <ol className="space-y-3" aria-label="Receipt timeline">
                {!q && filter === "All" && (
                  <li className="relative min-w-0">
                    <span
                      aria-hidden
                      className="absolute -left-5 top-4 w-2 h-2 rounded-full"
                      style={{ background: "var(--kpi-teal)", boxShadow: "0 0 0 3px var(--card)" }}
                    />
                    <div
                      className="rounded-xl p-3 min-w-0"
                      style={{
                        border: "1px dashed color-mix(in srgb, var(--kpi-teal) 32%, var(--border))",
                        background: "color-mix(in srgb, var(--kpi-teal) 4%, var(--card))",
                      }}
                    >
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <Badge tone="info">Expected</Badge>
                        <span className="mono text-[10.5px] font-semibold tabular-nums">{EXPECTED.time}</span>
                        <span className="text-[10px] muted">{EXPECTED.dock}</span>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="ml-auto"
                          onClick={() => toast("Gate notified", `${EXPECTED.supplier} · ${EXPECTED.plate} (demo)`)}
                        >
                          <Truck size={12} /> Notify gate
                        </Button>
                      </div>
                      <div className="flex items-start gap-2.5 mt-2 min-w-0">
                        <span
                          className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                          style={{ background: "color-mix(in srgb, var(--kpi-teal) 10%, transparent)", color: "var(--kpi-teal)" }}
                        >
                          <Truck size={15} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[12px] font-semibold break-words">
                            {EXPECTED.supplier} <span className="mono text-[10px] muted font-normal">· {EXPECTED.po}</span>
                          </p>
                          <p className="text-[10.5px] muted break-words mt-0.5">{EXPECTED.load} · {EXPECTED.plate}</p>
                        </div>
                      </div>
                    </div>
                  </li>
                )}

                {rows.map((r) => {
                  const stage = STAGE_META[r.stage];
                  const isSelected = selected.id === r.id;
                  return (
                    <li key={r.id} className="relative min-w-0">
                      <span
                        aria-hidden
                        className="absolute -left-5 top-4 w-2 h-2 rounded-full"
                        style={{
                          background: stage.tint,
                          boxShadow: `0 0 0 3px var(--card), 0 0 0 4px color-mix(in srgb, ${stage.tint} 30%, transparent)`,
                        }}
                      />
                      <article
                        aria-label={`${r.id} from ${r.supplier}, ${r.stage}`}
                        onClick={() => setSelectedId(r.id)}
                        className="rounded-xl p-3.5 min-w-0 transition-all duration-150 cursor-pointer"
                        style={{
                          background: isSelected ? `color-mix(in srgb, ${stage.tint} 4%, var(--card))` : "var(--card)",
                          border: `1px solid ${isSelected ? `color-mix(in srgb, ${stage.tint} 30%, var(--border))` : "var(--border)"}`,
                          boxShadow: isSelected ? `0 0 0 1px color-mix(in srgb, ${stage.tint} 22%, transparent)` : "var(--shadow-xs)",
                        }}
                      >
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.05em] whitespace-nowrap"
                            style={{
                              color: stage.tint,
                              background: `color-mix(in srgb, ${stage.tint} 9%, transparent)`,
                              border: `1px solid color-mix(in srgb, ${stage.tint} 18%, transparent)`,
                            }}
                          >
                            {r.stage === "Inspection" ? <Boxes size={9} /> : r.stage === "Hold" ? <TriangleAlert size={9} /> : <CircleCheckBig size={9} />}
                            {stage.label}
                          </span>
                          <span className="mono text-[10px] muted tabular-nums">{r.time} · {r.dock}</span>
                          <span className="ml-auto flex flex-wrap items-center gap-1.5">
                            {r.quality === "Review" ? <Badge tone="warn">Quality review</Badge> : <Badge tone="good">Quality good</Badge>}
                            {r.shortage !== "—" && (
                              <span
                                className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold whitespace-nowrap tabular-nums"
                                style={{ color: "var(--warn)", background: "var(--warn-bg)", border: "1px solid color-mix(in srgb, var(--warn) 18%, transparent)" }}
                              >
                                <TriangleAlert size={9} /> {r.shortage}
                              </span>
                            )}
                          </span>
                        </div>

                        <div className="flex items-start gap-2.5 mt-2.5 min-w-0">
                          <span
                            className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                            style={{ background: `color-mix(in srgb, ${stage.tint} 9%, transparent)`, color: stage.tint }}
                          >
                            <Truck size={15} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                              <p className="text-[12.5px] font-semibold break-words">{r.supplier}</p>
                              <p className="mono text-[9.5px] muted break-words">{r.po} → {r.id}</p>
                            </div>
                            <p className="text-[10.5px] muted mt-0.5 break-words">{r.received}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-[8.5px] font-semibold uppercase tracking-[0.08em] muted">Counted</p>
                            <p className="mono text-[12px] font-bold tabular-nums">{r.progress}%</p>
                          </div>
                        </div>

                        <div className="mt-2.5" aria-hidden>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[9px] font-semibold uppercase tracking-[0.07em] muted">Offload & count</span>
                            <span className="text-[9px] muted truncate">{r.lines[0]?.detail}</span>
                          </div>
                          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                            <span className="block h-full rounded-full" style={{ width: `${r.progress}%`, background: stage.tint }} />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2.5 border-t min-w-0" style={{ borderColor: "var(--border)" }}>
                          <div className="flex items-center gap-2 min-w-0">
                            <Avatar alt={r.by} size="sm" fallback="KM" />
                            <div className="min-w-0">
                              <p className="text-[10.5px] font-semibold truncate">{r.by}</p>
                              <p className="text-[9px] muted truncate">{r.role} · signed {r.time}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Button
                              size="sm"
                              variant={isSelected ? "primary" : "secondary"}
                              onClick={(e) => {
                                e.stopPropagation();
                                inspect(r);
                              }}
                            >
                              {r.stage === "Posted" ? "View" : r.stage === "Hold" ? "Resolve" : "Inspect"}
                              <ArrowRight size={12} />
                            </Button>
                          </div>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ol>

              {rows.length === 0 && (
                <div className="py-12 text-center">
                  <span className="mx-auto w-10 h-10 rounded-xl grid place-items-center" style={{ background: "var(--card-elev)", color: "var(--muted)" }}>
                    <Search size={17} />
                  </span>
                  <p className="display text-[13.5px] font-semibold mt-3">No receipts match</p>
                  <p className="text-[11.5px] muted mt-1">Try another status filter or clear the search.</p>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="mt-3"
                    onClick={() => { setQ(""); setFilter("All"); }}
                  >
                    Reset timeline
                  </Button>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Inspection + exceptions */}
        <div className="space-y-4 min-w-0">
          <Card className="p-0 overflow-hidden min-w-0 max-w-full">
            <div className="px-4 pt-4 pb-3 border-b min-w-0" style={{ borderColor: "var(--border)" }}>
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                    style={{ background: "color-mix(in srgb, var(--accent) 10%, transparent)", color: "var(--accent)" }}
                  >
                    <ScanLine size={15} strokeWidth={2.1} />
                  </span>
                  <div className="min-w-0">
                    <p className="display text-[12.5px] font-semibold truncate">Inspection sheet</p>
                    <p className="text-[10px] muted truncate">Quality gate · {selected.dock}</p>
                  </div>
                </div>
                <Badge tone={completion === 100 ? "good" : completion >= 60 ? "warn" : "bad"}>
                  {doneCount}/{CHECKS.length} checks
                </Badge>
              </div>
            </div>

            <div className="p-4 min-w-0">
              <div
                className="rounded-xl p-3 flex items-center gap-2.5 min-w-0"
                style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
              >
                <Avatar alt={selected.by} size="md" fallback="KM" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <p className="text-[11.5px] font-semibold truncate">{selected.by}</p>
                    <span className="text-[9px] muted">·</span>
                    <p className="text-[9.5px] muted truncate">{selected.role}</p>
                  </div>
                  <p className="mono text-[9.5px] muted mt-0.5 truncate">{selected.id} · {selected.po} · {selected.supplier}</p>
                </div>
                <Badge tone={STAGE_META[selected.stage].badge}>{STAGE_META[selected.stage].label}</Badge>
              </div>

              <div className="mt-3.5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.1em] muted">Inspection completeness</p>
                  <p className="mono text-[10px] font-semibold tabular-nums">{completion}%</p>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                  <span
                    className="block h-full rounded-full transition-[width] duration-300"
                    style={{ width: `${completion}%`, background: "linear-gradient(90deg, var(--kpi-teal), var(--kpi-blue))" }}
                  />
                </div>
              </div>

              <ul className="space-y-1.5 mt-3.5" aria-label="Inspection checklist">
                {CHECKS.map((check) => {
                  const checked = Boolean(selectedChecks[check.id]);
                  return (
                    <li key={check.id}>
                      <label
                        className="flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors cursor-pointer min-w-0"
                        style={{
                          background: checked ? "color-mix(in srgb, var(--kpi-teal) 4%, var(--card))" : "var(--card)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCheck(selected.id, check.id)}
                          className="mt-0.5 w-3.5 h-3.5 shrink-0 cursor-pointer"
                          style={{ accentColor: "var(--accent)" }}
                          aria-label={`${check.label} for ${selected.id}`}
                        />
                        <span className="min-w-0">
                          <span className={cn("block text-[11px] font-semibold break-words", checked && "line-through opacity-70")}>
                            {check.label}
                          </span>
                          <span className="block text-[9.5px] muted leading-snug mt-0.5 break-words">{check.hint}</span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>

              <div
                className="rounded-lg p-2.5 mt-3 min-w-0"
                style={{
                  background: selected.flags.length ? "var(--warn-bg)" : "var(--good-bg)",
                  border: `1px solid color-mix(in srgb, ${selected.flags.length ? "var(--warn)" : "var(--good)"} 16%, transparent)`,
                }}
              >
                <div className="flex items-center gap-1.5">
                  {selected.flags.length ? (
                    <TriangleAlert size={11} style={{ color: "var(--warn)" }} />
                  ) : (
                    <BadgeCheck size={11} style={{ color: "var(--good)" }} />
                  )}
                  <p
                    className="text-[9px] font-semibold uppercase tracking-[0.08em]"
                    style={{ color: selected.flags.length ? "var(--warn)" : "var(--good)" }}
                  >
                    {selected.flags.length ? `${selected.flags.length} flag${selected.flags.length > 1 ? "s" : ""} on this receipt` : "No exceptions recorded"}
                  </p>
                </div>
                {selected.flags.length > 0 ? (
                  <ul className="mt-1.5 space-y-1">
                    {selected.flags.map((flag) => (
                      <li key={flag} className="text-[10px] leading-snug break-words" style={{ color: "var(--warn)" }}>
                        {flag}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[10px] mt-1 break-words" style={{ color: "var(--muted)" }}>
                    All counts and temperatures match the purchase order.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5 mt-3">
                <Button
                  size="sm"
                  onClick={() =>
                    toast(
                      completion === 100 ? "GRN posted" : "Inspection incomplete",
                      completion === 100 ? `${selected.id} · stock updated (demo)` : `${CHECKS.length - doneCount} checks still open`
                    )
                  }
                >
                  <PackageCheck size={13} /> {selected.stage === "Posted" ? "Reprint GRN" : "Post receipt"}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => toast("Quality flag raised", `${selected.id} · QA notified (demo)`)}
                >
                  <ShieldCheck size={13} /> Flag quality
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-0 overflow-hidden min-w-0 max-w-full">
            <div className="px-4 pt-4 pb-3 border-b flex items-center justify-between gap-2 min-w-0" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                  style={{ background: "color-mix(in srgb, var(--kpi-orange) 10%, transparent)", color: "var(--kpi-orange)" }}
                >
                  <TriangleAlert size={15} strokeWidth={2.1} />
                </span>
                <div className="min-w-0">
                  <p className="display text-[12.5px] font-semibold truncate">Exception watch</p>
                  <p className="text-[10px] muted truncate">Shortages and quality holds</p>
                </div>
              </div>
              <Badge tone="warn">{exceptionRows.length} open</Badge>
            </div>
            <ul className="divide-y" style={{ borderColor: "var(--border)" } as React.CSSProperties}>
              {exceptionRows.map((row) => (
                <li key={row.id} className="px-4 py-2.5 flex items-start gap-2.5 min-w-0">
                  <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: row.tint }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10.5px] font-medium leading-snug break-words">{row.flag}</p>
                    <p className="mono text-[9px] muted mt-0.5 truncate">{row.grn} · {row.supplier}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Review exception on ${row.grn}`}
                    onClick={() => {
                      setSelectedId(row.grn);
                      toast("Exception opened", `${row.grn} · ${row.supplier}`);
                    }}
                    className="text-[9.5px] font-semibold shrink-0 rounded-md px-1.5 py-1 transition-colors"
                    style={{ color: "var(--brand)" }}
                  >
                    Review
                  </button>
                </li>
              ))}
            </ul>
            <div className="px-4 py-2.5 border-t flex items-center justify-between gap-2" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
              <div className="flex items-center gap-1.5 text-[9.5px] muted min-w-0">
                <CircleDot size={10} /> Cold chain breach on GRN-340
              </div>
              <button
                type="button"
                onClick={() => toast("Exception log", "3 open dock exceptions (demo)")}
                className="text-[9.5px] font-semibold shrink-0 hover:underline"
                style={{ color: "var(--kpi-teal)" }}
              >
                Open log
              </button>
            </div>
          </Card>

          <div
            className="rounded-xl px-3.5 py-3 flex items-center gap-2.5 min-w-0"
            style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
          >
            <span className="w-7 h-7 rounded-lg grid place-items-center shrink-0" style={{ background: "var(--card)", color: "var(--muted)", border: "1px solid var(--border)" }}>
              <ClipboardList size={13} />
            </span>
            <p className="text-[10px] muted leading-snug break-words">
              Each posted GRN updates inventory immediately. Holds stay out of stock until QA clears them.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

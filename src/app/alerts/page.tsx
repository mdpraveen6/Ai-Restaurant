"use client";

import { useState } from "react";
import {
  Search, SlidersHorizontal, Play, UserPlus,
  CheckCircle2, ShieldCheck, Activity, Scale, Clock3, ArrowRight,
  Zap, FileSearch, Radar, Crosshair, Gauge, CircleDot,
} from "lucide-react";
import { alerts } from "@/mocks/data";
import { Card, Badge, Button, Input } from "@/components/ui";
import { LiveDot } from "@/components/effects";
import { toast } from "@/components/toast";

type Sev = "all" | "critical" | "warning" | "info";
type LaneSev = Exclude<Sev, "all">;

type Evidence = { ref: string; kind: string };

const DETAILS: Record<string, {
  expected: string;
  actual: string;
  variance: string;
  detector: string;
  recommendation: string;
  evidence: Evidence[];
}> = {
  "A-1042": {
    expected: "₹38,200", actual: "₹40,650", variance: "+₹2,450",
    detector: "cash@3.1",
    recommendation: "Verify the counter-1 count sheet and deposit slip before closing the shift.",
    evidence: [
      { ref: "CTR-01", kind: "Count sheet · 2:05p" },
      { ref: "B-8839", kind: "Settlement bill" },
      { ref: "POS-1", kind: "Shift log" },
      { ref: "DEP-442", kind: "Deposit slip" },
    ],
  },
  "A-1041": {
    expected: "12.4 kg trim", actual: "26.0 kg trim", variance: "2.1× baseline",
    detector: "wastage@1.8",
    recommendation: "Compare the prep log with the vegetable GRN and review trim practice with the shift.",
    evidence: [
      { ref: "VEG-14", kind: "Wastage log" },
      { ref: "PREP-88", kind: "Prep sheet" },
      { ref: "GRN-221", kind: "Goods received" },
      { ref: "CNT-31", kind: "Kitchen count" },
      { ref: "BASE-14", kind: "14-day baseline" },
      { ref: "NOTE-09", kind: "Shift note" },
    ],
  },
  "A-1040": {
    expected: "≤ 1 void / hr", actual: "3 voids in 1 hr", variance: "+2 events",
    detector: "voids@2.0",
    recommendation: "Check the three void slips against table covers; confirm no duplicate punching.",
    evidence: [
      { ref: "VOID-77", kind: "Void log · POS-2" },
      { ref: "B-8837", kind: "Voided bill" },
      { ref: "B-8836", kind: "Adjacent bill" },
    ],
  },
  "A-1039": {
    expected: "₹385 / kg", actual: "₹390 / kg", variance: "+₹480",
    detector: "invoice@2.0",
    recommendation: "Hold the invoice for supplier credit note on the ₹5/kg rate difference.",
    evidence: [
      { ref: "INV-884", kind: "Sharma Dairy invoice" },
      { ref: "PO-118", kind: "Purchase order" },
      { ref: "GRN-221", kind: "Receipt note" },
    ],
  },
  "A-1038": {
    expected: "27 clock-outs", actual: "25 clock-outs", variance: "2 missing",
    detector: "attendance@1.4",
    recommendation: "Ask the two staff to regularise their punch-out before payroll cut-off.",
    evidence: [
      { ref: "ATT-104", kind: "Missing OUT · morning" },
      { ref: "ATT-105", kind: "Missing OUT · morning" },
      { ref: "ROSTER", kind: "Shift roster" },
    ],
  },
};

const detectors = [
  { name: "Food cost", code: "food-cost@2.3", status: "healthy", last: "2m ago" },
  { name: "Wastage", code: "wastage@1.8", status: "watch", last: "5m ago" },
  { name: "Cash variance", code: "cash@3.1", status: "alert", last: "22m ago" },
  { name: "Invoice match", code: "invoice@2.0", status: "healthy", last: "35m ago" },
];

const detectorTone = (s: string) => (s === "alert" ? "bad" : s === "watch" ? "warn" : "good");
const detectorColor = (s: string) => (s === "alert" ? "var(--bad)" : s === "watch" ? "var(--warn)" : "var(--good)");

const FILTERS: { label: string; value: Sev }[] = [
  { label: "All signals", value: "all" },
  { label: "Critical", value: "critical" },
  { label: "Warning", value: "warning" },
  { label: "Info", value: "info" },
];

const LANES: { sev: LaneSev; label: string; tint: string }[] = [
  { sev: "critical", label: "Critical", tint: "var(--bad)" },
  { sev: "warning", label: "Warning", tint: "var(--warn)" },
  { sev: "info", label: "Information", tint: "var(--info)" },
];

const sevTone = (s: string) => (s === "critical" ? "bad" : s === "warning" ? "warn" : "info");
const sevTint = (s: string) => (s === "critical" ? "var(--bad)" : s === "warning" ? "var(--warn)" : "var(--info)");

const NODE_POS = [
  { top: "14%", left: "12%" },
  { top: "22%", right: "10%" },
  { bottom: "30%", right: "14%" },
  { bottom: "33%", left: "10%" },
] as const;

export default function AlertsPage() {
  const [sev, setSev] = useState<Sev>("all");
  const [q, setQ] = useState("");
  const [resolved, setResolved] = useState<string[]>([]);
  const [assigned, setAssigned] = useState<string[]>([]);
  const [focusId, setFocusId] = useState<string | null>(alerts[0]?.id ?? null);

  const open = alerts.filter((a) => !resolved.includes(a.id));
  const list = open.filter((a) => {
    const matchesSev = sev === "all" || a.sev === sev;
    const matchesQ = !q || `${a.id} ${a.title} ${a.desc} ${a.branch} ${a.owner}`.toLowerCase().includes(q.toLowerCase());
    return matchesSev && matchesQ;
  });

  const focused = open.find((a) => a.id === focusId) ?? null;
  const detail = focused ? DETAILS[focused.id] : undefined;

  const countOf = (s: string) => open.filter((a) => a.sev === s).length;

  const resolve = (id: string) => {
    const remaining = open.filter((a) => a.id !== id);
    setResolved((r) => [...r, id]);
    if (focusId === id) setFocusId(remaining[0]?.id ?? null);
    toast("Alert resolved", `${id} · reason recorded in audit trail`);
  };

  const assign = (id: string, owner: string) => {
    setAssigned((a) => (a.includes(id) ? a : [...a, id]));
    toast("Owner assigned", `${id} · ${owner} notified`);
  };

  return (
    <div className="space-y-4 fade-up min-w-0 max-w-full">
      {/* Radar header — no hero card, signal-first */}
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--bad)" }}>
            <Radar size={12} /> Anomaly radar · Management
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-1.5">
            <h1 className="display text-[30px] sm:text-[34px] leading-none font-extrabold tracking-[-0.035em]">Alerts & anomalies</h1>
            <span className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10.5px] font-semibold" style={{ color: "var(--bad)", background: "var(--bad-bg)", border: "1px solid color-mix(in srgb, var(--bad) 18%, transparent)" }}>
              <LiveDot /> {open.length} open
            </span>
          </div>
          <p className="text-[12.5px] muted mt-2 max-w-[74ch]">
            Expected vs actual, variance and linked evidence. Detectors flag variance in neutral language — they never accuse.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => toast("Detector settings", "Thresholds and sensitivity (demo)")}>
            <SlidersHorizontal size={14} /> Detector settings
          </Button>
          <Button onClick={() => toast("Scan queued", "All detectors will re-run (demo)")}>
            <Play size={14} /> Run detectors
          </Button>
        </div>
      </div>

      {/* Scope control bar */}
      <div className="rounded-xl overflow-hidden min-w-0" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
        <div className="flex flex-wrap items-center gap-2 p-3 min-w-0">
          <div className="relative flex-1 min-w-[180px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search alerts, branches, owners…" aria-label="Search alerts" className="pl-9 h-9" />
          </div>
          <div className="flex flex-wrap gap-1" role="group" aria-label="Severity filter">
            {FILTERS.map((f) => {
              const active = sev === f.value;
              const tint = f.value === "critical" ? "var(--bad)" : f.value === "warning" ? "var(--warn)" : f.value === "info" ? "var(--info)" : "var(--kpi-rose)";
              const count = f.value === "all" ? open.length : countOf(f.value);
              return (
                <button
                  key={f.value}
                  onClick={() => setSev(f.value)}
                  aria-pressed={active}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-[11.5px] font-semibold transition-colors"
                  style={active
                    ? { background: `color-mix(in srgb, ${tint} 11%, var(--card))`, border: `1px solid color-mix(in srgb, ${tint} 28%, var(--border))`, color: tint }
                    : { background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
                >
                  {f.value !== "all" ? <span aria-hidden className="w-1.5 h-1.5 rounded-full" style={{ background: tint }} /> : <Crosshair size={11} />}
                  {f.label}
                  <span className="mono text-[9.5px] tabular-nums opacity-75">{count}</span>
                </button>
              );
            })}
          </div>
          <span className="flex-1" />
          <span className="inline-flex items-center gap-2 text-[10.5px] font-semibold muted shrink-0">
            <LiveDot /> scanning · sweep 22m
          </span>
        </div>
        <div aria-hidden className="h-[2px]" style={{ background: "linear-gradient(90deg, var(--bad), var(--kpi-orange) 55%, transparent)" }} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.82fr)] gap-4 items-start">
        {/* Severity lanes */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5 mb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <Gauge size={13} className="muted" />
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] muted">Signal lanes</h2>
              <span className="mono text-[10px] muted">/ {list.length} shown</span>
            </div>
            <span className="text-[10px] muted truncate max-w-[50%]">{q ? `filtered by “${q}”` : "Live feed · newest first"}</span>
          </div>

          {list.length ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-start" aria-label="Alerts grouped by severity">
              {LANES.map((lane) => {
                const laneAlerts = list.filter((a) => a.sev === lane.sev);
                return (
                  <section key={lane.sev} className="min-w-0" aria-label={`${lane.label} alerts`}>
                    <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span aria-hidden className="w-2 h-2 rounded-full shrink-0" style={{ background: lane.tint, boxShadow: `0 0 0 3px color-mix(in srgb, ${lane.tint} 12%, transparent)` }} />
                        <h3 className="text-[10.5px] font-bold uppercase tracking-[0.09em] truncate">{lane.label}</h3>
                      </div>
                      <span className="mono text-[10px] tabular-nums rounded px-1.5 py-0.5" style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}>
                        {laneAlerts.length}
                      </span>
                    </div>
                    <div className="space-y-2.5 min-w-0">
                      {laneAlerts.map((a) => {
                        const d = DETAILS[a.id];
                        const isAssigned = assigned.includes(a.id);
                        const isFocus = focusId === a.id;
                        return (
                          <article
                            key={a.id}
                            className="rounded-xl overflow-hidden min-w-0 transition-colors"
                            style={{
                              background: isFocus ? `color-mix(in srgb, ${lane.tint} 5%, var(--card))` : "var(--card)",
                              border: `1px solid ${isFocus ? `color-mix(in srgb, ${lane.tint} 30%, var(--border))` : "var(--border)"}`,
                            }}
                          >
                            <div aria-hidden className="h-[2px]" style={{ background: `linear-gradient(90deg, ${lane.tint}, color-mix(in srgb, ${lane.tint} 20%, transparent))` }} />
                            <div className="p-3 min-w-0">
                              <button
                                onClick={() => setFocusId(a.id)}
                                aria-pressed={isFocus}
                                aria-label={`Open evidence for ${a.id} · ${a.title}`}
                                className="block w-full text-left min-w-0"
                              >
                                <div className="flex items-center justify-between gap-2 min-w-0">
                                  <span className="mono text-[9.5px] muted truncate">{a.id} · {a.branch}</span>
                                  <span className="text-[9.5px] muted shrink-0 inline-flex items-center gap-1"><Clock3 size={9} /> {a.ago}</span>
                                </div>
                                <p className="text-[12.5px] font-bold leading-snug mt-1.5 break-words">{a.title}</p>
                                <p className="text-[10.5px] muted leading-relaxed mt-1 break-words">{a.desc}</p>
                                {d ? (
                                  <div className="grid grid-cols-2 gap-1.5 mt-2.5">
                                    <div className="rounded-md px-2 py-1.5 min-w-0" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                                      <p className="text-[8.5px] uppercase tracking-[0.1em] muted">Expected</p>
                                      <p className="text-[10.5px] font-semibold tabular-nums truncate mt-0.5">{d.expected}</p>
                                    </div>
                                    <div className="rounded-md px-2 py-1.5 min-w-0" style={{ background: `color-mix(in srgb, ${lane.tint} 6%, var(--card))`, border: `1px solid color-mix(in srgb, ${lane.tint} 16%, var(--border))` }}>
                                      <p className="text-[8.5px] uppercase tracking-[0.1em] muted">Actual</p>
                                      <p className="text-[10.5px] font-semibold tabular-nums truncate mt-0.5" style={{ color: lane.tint }}>{d.actual}</p>
                                    </div>
                                  </div>
                                ) : null}
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-[9.5px] muted">
                                  <span className="inline-flex items-center gap-1"><FileSearch size={9} /> {a.evidence} evidence</span>
                                  <span aria-hidden>·</span>
                                  <span className="mono truncate">{d?.detector}</span>
                                  <span aria-hidden>·</span>
                                  <span className="inline-flex items-center gap-1 min-w-0">
                                    <UserPlus size={9} className="shrink-0" /> {isAssigned ? "You" : a.owner}
                                  </span>
                                </div>
                              </button>
                              <div className="flex items-center gap-1.5 mt-2.5">
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  disabled={isAssigned}
                                  onClick={() => assign(a.id, a.owner)}
                                  aria-label={`Assign ${a.id} to ${a.owner}`}
                                  className="flex-1"
                                >
                                  <UserPlus size={11} /> {isAssigned ? "Assigned" : "Assign"}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => resolve(a.id)}
                                  aria-label={`Resolve ${a.id}`}
                                  className="flex-1"
                                  style={{ color: "var(--bad)" }}
                                >
                                  <CheckCircle2 size={11} /> Resolve
                                </Button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                      {!laneAlerts.length ? (
                        <div className="rounded-xl px-3 py-6 text-center min-w-0" style={{ background: "var(--card-elev)", border: "1px dashed var(--border-strong)" }}>
                          <CircleDot size={15} className="mx-auto muted" />
                          <p className="text-[10.5px] muted mt-1.5">No {lane.label.toLowerCase()} signals</p>
                        </div>
                      ) : null}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <Card className="p-4 sm:p-5">
              <div className="py-10 text-center">
                <CheckCircle2 size={26} className="mx-auto" style={{ color: "var(--good)" }} />
                <p className="display text-[17px] font-bold mt-2">{open.length ? "No matching signals" : "Radar clear"}</p>
                <p className="text-[12px] muted mt-1">
                  {open.length ? "Try a different severity or search term." : `No open ${sev === "all" ? "" : `${sev} `}alerts in this view.`}
                </p>
              </div>
            </Card>
          )}
        </div>

        {/* Evidence + detector constellation */}
        <aside className="space-y-4 min-w-0 self-start">
          <Card className="p-0 overflow-hidden">
            <div className="px-4 py-3 border-b flex items-center justify-between gap-2" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-md grid place-items-center shrink-0" style={{ background: "var(--bad-bg)", color: "var(--bad)" }}>
                  <FileSearch size={13} />
                </span>
                <h2 className="display text-[13px] font-semibold truncate">Evidence card</h2>
              </div>
              <span className="mono text-[9.5px] uppercase tracking-[0.12em] muted shrink-0">auto-linked</span>
            </div>

            {focused && detail ? (
              <div className="p-4 sm:p-5 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone={sevTone(focused.sev)}>{focused.sev}</Badge>
                  <span className="mono text-[10px] muted">{focused.id}</span>
                  <span className="text-[10px] muted">· {focused.branch} · {focused.ago}</span>
                </div>
                <p className="text-[15px] font-bold leading-snug mt-2 break-words">{focused.title}</p>
                <p className="text-[11.5px] muted leading-relaxed mt-1 break-words">{focused.desc}</p>

                <div className="grid grid-cols-3 gap-px rounded-lg overflow-hidden border mt-3.5" style={{ background: "var(--border)", borderColor: "var(--border)" }}>
                  {[
                    { label: "Expected", value: detail.expected, color: "var(--text)" },
                    { label: "Actual", value: detail.actual, color: sevTint(focused.sev) },
                    { label: "Variance", value: detail.variance, color: sevTint(focused.sev) },
                  ].map((t) => (
                    <div key={t.label} className="p-2 min-w-0" style={{ background: "var(--card)" }}>
                      <p className="text-[8.5px] font-semibold uppercase tracking-[0.1em] muted">{t.label}</p>
                      <p className="mono text-[10.5px] font-bold tabular-nums mt-1 break-words" style={{ color: t.color }}>{t.value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-3 rounded-lg p-2.5 min-w-0" style={{ background: "color-mix(in srgb, var(--kpi-teal) 6%, var(--card))", border: "1px solid color-mix(in srgb, var(--kpi-teal) 16%, var(--border))" }}>
                  <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.1em]" style={{ color: "var(--kpi-teal)" }}>
                    <Zap size={10} /> Recommended review
                  </p>
                  <p className="text-[11px] mt-1 leading-relaxed break-words">{detail.recommendation}</p>
                </div>

                <div className="mt-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.11em] muted">Linked records</p>
                    <span className="mono text-[9.5px] muted">{focused.evidence}</span>
                  </div>
                  <ul className="mt-1.5 space-y-1">
                    {detail.evidence.map((e) => (
                      <li key={e.ref} className="flex items-center justify-between gap-2 text-[10.5px] min-w-0">
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <span aria-hidden className="w-1 h-1 rounded-full shrink-0" style={{ background: sevTint(focused.sev) }} />
                          <span className="font-semibold mono shrink-0">{e.ref}</span>
                          <span className="muted truncate">{e.kind}</span>
                        </span>
                        <ArrowRight size={10} className="muted shrink-0" />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 mt-4">
                  <Button size="sm" onClick={() => toast("Investigation opened", `${focused.id} · evidence timeline (demo)`)}>
                    <Activity size={12} /> Investigate
                  </Button>
                  <Button size="sm" variant="secondary" disabled={assigned.includes(focused.id)} onClick={() => assign(focused.id, focused.owner)}>
                    <UserPlus size={12} /> {assigned.includes(focused.id) ? "Assigned" : "Assign"}
                  </Button>
                  <button
                    onClick={() => resolve(focused.id)}
                    className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1.5 rounded-md muted hover:text-[var(--text)] hover:bg-[var(--card-elev)] transition-colors"
                  >
                    Resolve <ArrowRight size={11} />
                  </button>
                </div>
                <p className="text-[9.5px] muted mt-3 inline-flex items-center gap-1.5">
                  <ShieldCheck size={10} style={{ color: "var(--kpi-teal)" }} /> Detector {detail.detector} · neutral review language
                </p>
              </div>
            ) : (
              <div className="py-12 px-4 text-center">
                <CheckCircle2 size={22} className="mx-auto" style={{ color: "var(--good)" }} />
                <p className="text-[13px] font-semibold mt-2">No open signal selected</p>
                <p className="text-[11.5px] muted mt-1">Pick a card from the lanes to inspect its evidence.</p>
              </div>
            )}
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="display text-[13px] font-semibold">Detector constellation</h2>
              <Badge tone="good"><LiveDot />&nbsp;Live</Badge>
            </div>
            <p className="text-[10.5px] muted mt-0.5">Four monitors · 15-minute sweep</p>

            <div
              aria-hidden
              className="relative h-[168px] mt-3 rounded-xl overflow-hidden"
              style={{
                background: "radial-gradient(closest-side, color-mix(in srgb, var(--bad) 7%, var(--card)), var(--card-elev))",
                border: "1px solid var(--border)",
              }}
            >
              <span className="absolute inset-[12%] rounded-full border" style={{ borderColor: "color-mix(in srgb, var(--bad) 14%, var(--border))" }} />
              <span className="absolute inset-[28%] rounded-full border" style={{ borderColor: "color-mix(in srgb, var(--bad) 18%, var(--border))" }} />
              <span className="absolute inset-[44%] rounded-full border" style={{ borderColor: "color-mix(in srgb, var(--bad) 22%, var(--border))" }} />
              <span className="absolute left-1/2 top-0 bottom-0 w-px" style={{ background: "color-mix(in srgb, var(--bad) 10%, var(--border))" }} />
              <span className="absolute top-1/2 left-0 right-0 h-px" style={{ background: "color-mix(in srgb, var(--bad) 10%, var(--border))" }} />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                <span className="block w-2 h-2 rounded-full mx-auto" style={{ background: "var(--bad)", boxShadow: "0 0 0 5px color-mix(in srgb, var(--bad) 12%, transparent)" }} />
                <span className="block mono text-[7.5px] uppercase tracking-[0.14em] muted mt-1.5">sweep</span>
              </span>
              {detectors.map((d, i) => {
                const pos = NODE_POS[i] ?? NODE_POS[0];
                return (
                  <span
                    key={d.code}
                    className="absolute w-2.5 h-2.5 rounded-full"
                    style={{
                      ...pos,
                      background: detectorColor(d.status),
                      boxShadow: `0 0 0 4px color-mix(in srgb, ${detectorColor(d.status)} 14%, transparent)`,
                    }}
                    title={d.name}
                  />
                );
              })}
              <span className="absolute inset-x-2 bottom-2 flex flex-wrap gap-1.5">
                {detectors.map((d) => (
                  <span key={d.code} className="inline-flex items-center gap-1 text-[8px] muted rounded px-1.5 py-0.5" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: detectorColor(d.status) }} />
                    {d.name}
                  </span>
                ))}
              </span>
            </div>

            <ul className="space-y-2 mt-3">
              {detectors.map((d) => (
                <li key={d.name} className="flex items-center gap-2 min-w-0">
                  <span className="w-6 h-6 rounded-md grid place-items-center shrink-0" style={{ background: `color-mix(in srgb, ${detectorColor(d.status)} 9%, transparent)`, color: detectorColor(d.status) }}>
                    <Activity size={11} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11.5px] font-semibold truncate">{d.name}</span>
                    <span className="block text-[9.5px] muted mono truncate">{d.code} · {d.last}</span>
                  </span>
                  <Badge tone={detectorTone(d.status)}>{d.status}</Badge>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="display text-[13px] font-semibold">Response playbook</h2>
              <Scale size={13} className="muted" />
            </div>
            <ol className="space-y-2.5 mt-3">
              {[
                ["Verify the evidence", "Open linked sales, counts and GRNs."],
                ["Assign an owner", "Route to the person who can verify."],
                ["Resolve with a reason", "Closes the loop and stamps the audit log."],
              ].map(([title, sub], i) => (
                <li key={title} className="flex items-start gap-2.5 min-w-0">
                  <span className="w-5 h-5 rounded-md grid place-items-center shrink-0 mono text-[10px] font-bold" style={{ background: "color-mix(in srgb, var(--brand) 8%, transparent)", color: "var(--brand)" }}>{i + 1}</span>
                  <span className="min-w-0">
                    <span className="block text-[11.5px] font-semibold">{title}</span>
                    <span className="block text-[10px] muted break-words">{sub}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </aside>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import {
  ScrollText, ShieldCheck, Search, Download, Fingerprint, Clock3,
  AlertTriangle, CheckCircle2, Lock, FileCheck2, ArrowRight,
  Copy, Link2, ArrowUpRight, Radio, BadgeCheck,
} from "lucide-react";
import { Card, Badge, Button, Input, Avatar } from "@/components/ui";
import { Terminal, LiveDot } from "@/components/effects";
import { toast } from "@/components/toast";

type Severity = "critical" | "warning" | "info";

type Event = {
  id: string;
  time: string;
  user: string;
  role: string;
  action: string;
  entity: string;
  change: string;
  reason: string;
  category: string;
  severity: Severity;
};

const EVENTS: Event[] = [
  { id: "L-9921", time: "2:14p", user: "Amit Shinde", role: "Cashier", action: "Bill void", entity: "B-8837", change: "₹1,560 → void", reason: "Wrong table punched", category: "Billing", severity: "critical" },
  { id: "L-9920", time: "1:02p", user: "Suresh Patil", role: "Manager", action: "PO rate edit", entity: "PO-118", change: "₹385 → ₹390/kg", reason: "Supplier revised", category: "Purchases", severity: "warning" },
  { id: "L-9919", time: "11:48a", user: "Suresh Patil", role: "Manager", action: "Attendance correction", entity: "ATT-104", change: "Missing IN → 8:12a", reason: "Biometric miss", category: "People", severity: "info" },
  { id: "L-9918", time: "10:20a", user: "Kiran More", role: "Storekeeper", action: "Stock adjustment", entity: "Milk 4L", change: "46L → 42L", reason: "Spoilage", category: "Inventory", severity: "warning" },
  { id: "L-9917", time: "9:44a", user: "Suresh Patil", role: "Manager", action: "Discount applied", entity: "B-8839", change: "₹0 → ₹262 off", reason: "Guest complaint", category: "Billing", severity: "info" },
  { id: "L-9916", time: "9:12a", user: "Neha Kulkarni", role: "Accountant", action: "Payroll revision", entity: "PY-010", change: "₹18,300 → ₹18,900", reason: "OT approved", category: "Payroll", severity: "warning" },
  { id: "L-9915", time: "8:58a", user: "Alex Kapoor", role: "Owner", action: "Role change", entity: "EMP-003", change: "Cashier → Shift lead", reason: "Promotion", category: "People", severity: "critical" },
  { id: "L-9914", time: "8:31a", user: "Kiran More", role: "Storekeeper", action: "GRN rate override", entity: "GRN-221", change: "₹60 → ₹62/kg", reason: "Quality downgrade", category: "Purchases", severity: "warning" },
  { id: "L-9913", time: "8:05a", user: "Amit Shinde", role: "Cashier", action: "Opening cash count", entity: "Counter 1", change: "₹15,000 → ₹15,000", reason: "Count verified", category: "Billing", severity: "info" },
  { id: "L-9912", time: "7:52a", user: "Ravi Jadhav", role: "Head Cook", action: "Recipe cost update", entity: "Paneer Tikka", change: "₹84 → ₹88/plate", reason: "Supplier rate", category: "Inventory", severity: "info" },
];

const CATEGORIES = ["All", "Billing", "Inventory", "People", "Payroll", "Purchases"] as const;
type Category = (typeof CATEGORIES)[number];

const sevColor = (s: string) => (s === "critical" ? "var(--bad)" : s === "warning" ? "var(--warn)" : "var(--info)");
const sevTone = (s: string) => (s === "critical" ? "bad" : s === "warning" ? "warn" : "info");
const sevShort = (s: string) => (s === "critical" ? "CRIT" : s === "warning" ? "WARN" : "INFO");

const actors = [
  { name: "Suresh Patil", role: "Manager", count: 14, tint: "var(--kpi-indigo)" },
  { name: "Kiran More", role: "Storekeeper", count: 9, tint: "var(--kpi-teal)" },
  { name: "Amit Shinde", role: "Cashier", count: 7, tint: "var(--kpi-orange)" },
  { name: "Neha Kulkarni", role: "Accountant", count: 5, tint: "var(--kpi-violet)" },
];

const terminalRows = [
  { sev: "warn" as const, time: "14:14:02", id: "L-9921", msg: "Bill void B-8837 · cashier · ₹1,560 → void" },
  { sev: "info" as const, time: "13:02:44", id: "L-9920", msg: "PO-118 rate edit · manager · ₹385 → ₹390/kg" },
  { sev: "info" as const, time: "11:48:19", id: "L-9919", msg: "attendance correction · missing IN → 8:12a" },
  { sev: "crit" as const, time: "10:20:07", id: "L-9918", msg: "stock adjustment · milk 46L → 42L · spoilage" },
  { sev: "ok" as const, time: "09:44:31", id: "L-9917", msg: "discount approved · 12% B-8839 · guest complaint" },
  { sev: "warn" as const, time: "09:12:10", id: "L-9916", msg: "payroll revision · PY-010 · OT approved" },
];

const CHAIN_BLOCKS = [
  { height: "8841", hash: "d912…6e38", label: "Role change", time: "8:58a" },
  { height: "8842", hash: "3a7e…b09c", label: "Payroll revision", time: "9:12a" },
  { height: "8843", hash: "c04d…41f7", label: "Stock adjustment", time: "10:20a" },
  { height: "8844", hash: "71b9…9ae4", label: "PO rate edit", time: "1:02p" },
  { height: "8845", hash: "8f3c…d21a", label: "Bill void", time: "2:14p" },
];

const hashFor = (seed: string) => {
  const n = seed.split("").reduce((s, c) => (s * 33 + c.charCodeAt(0)) % 0xffffffff, 7);
  const a = n.toString(16).padStart(8, "0");
  const b = ((n ^ 0x9e3779b9) >>> 0).toString(16).padStart(8, "0");
  return `${a.slice(0, 4)}…${b.slice(-4)}`;
};

export default function AuditPage() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<Category>("All");
  const [focusId, setFocusId] = useState<string | null>(EVENTS[0]?.id ?? null);

  const matchesQ = (e: Event) => !q || `${e.id} ${e.action} ${e.user} ${e.entity} ${e.change} ${e.reason}`.toLowerCase().includes(q.toLowerCase());
  const scoped = EVENTS.filter(matchesQ);
  const rows = scoped.filter((e) => category === "All" || e.category === category);
  const focused = EVENTS.find((e) => e.id === focusId) ?? null;
  const critical = EVENTS.filter((e) => e.severity === "critical").length;

  const countFor = (c: Category) => (c === "All" ? scoped.length : scoped.filter((e) => e.category === c).length);

  const pickCategory = (c: Category) => {
    setCategory(c);
    const next = EVENTS.filter((e) => matchesQ(e) && (c === "All" || e.category === c));
    if (!next.some((e) => e.id === focusId)) setFocusId(next[0]?.id ?? null);
  };

  const [before, after] = focused ? focused.change.split("→").map((s) => s.trim()) : ["", ""];

  const evidence = focused
    ? [
        { ref: focused.entity, kind: "Source record" },
        { ref: focused.id, kind: "Event payload · signed" },
        { ref: `SIG-${focused.id.replace("L-", "")}`, kind: `${focused.user} · actor signature` },
        { ref: `BLK-${focused.id.replace("L-", "")}`, kind: "Prev block link" },
      ]
    : [];

  return (
    <div className="space-y-4 fade-up min-w-0 max-w-full">
      {/* Forensic header */}
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--kpi-teal)" }}>
            <Fingerprint size={12} /> Forensic log · Management
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-1.5">
            <h1 className="display text-[30px] sm:text-[34px] leading-none font-extrabold tracking-[-0.035em]">Audit trail</h1>
            <span className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-semibold" style={{ color: "var(--good)", background: "var(--good-bg)", border: "1px solid color-mix(in srgb, var(--good) 18%, transparent)" }}>
              <Lock size={10} /> Immutable
            </span>
            <Badge tone="bad">{critical} critical today</Badge>
          </div>
          <p className="text-[12.5px] muted mt-2 max-w-[76ch]">
            Who, when, old → new, reason. Every write is append-only, hash-linked and impossible to edit or delete by design.
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mono text-[9.5px] muted mt-2">
            <span>42 events today</span><span aria-hidden>·</span>
            <span>7 actors</span><span aria-hidden>·</span>
            <span>4 branches</span><span aria-hidden>·</span>
            <span>7-year retention</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => toast("Audit log exported", "Signed CSV · 42 events (demo)")}>
            <Download size={14} /> Export log
          </Button>
          <Button onClick={() => toast("Chain verified", "All hashes match · no tampering found")}>
            <ShieldCheck size={14} /> Verify chain
          </Button>
        </div>
      </div>

      {/* Chain integrity strip — dark, scrollable */}
      <div className="rounded-xl overflow-hidden min-w-0" style={{ background: "var(--terminal-bg)", border: "1px solid #24272f" }}>
        <div className="flex flex-wrap items-center gap-2 px-3.5 py-2.5 border-b" style={{ borderColor: "#24272f" }}>
          <span className="w-6 h-6 rounded-md grid place-items-center shrink-0" style={{ background: "rgba(45, 212, 191, 0.1)", color: "#2dd4bf" }}>
            <Link2 size={13} />
          </span>
          <span className="text-[11px] font-semibold" style={{ color: "#dbe3f0" }}>Chain integrity</span>
          <span className="mono text-[8.5px] uppercase tracking-[0.12em]" style={{ color: "#667085" }}>SHA-256 · append-only</span>
          <span className="flex-1" />
          <span className="inline-flex items-center gap-1.5 mono text-[9px] font-semibold rounded px-2 py-1" style={{ color: "#5eead4", background: "rgba(34, 197, 94, 0.1)", border: "1px solid rgba(34, 197, 94, 0.22)" }}>
            <CheckCircle2 size={10} /> Verified · 100%
          </span>
          <span className="mono text-[8.5px] hidden sm:inline" style={{ color: "#667085" }}>last sealed 2:14p</span>
        </div>
        <div className="overflow-x-auto scroll-thin px-3 py-3">
          <ol className="flex items-stretch gap-1.5 min-w-max" aria-label="Recent chain blocks">
            {CHAIN_BLOCKS.map((b, i) => (
              <li key={b.height} className="flex items-center gap-1.5">
                <div
                  className="w-[148px] rounded-lg px-2.5 py-2 min-w-0"
                  style={{
                    background: i === CHAIN_BLOCKS.length - 1 ? "rgba(45, 212, 191, 0.06)" : "rgba(255, 255, 255, 0.02)",
                    border: `1px solid ${i === CHAIN_BLOCKS.length - 1 ? "rgba(45, 212, 191, 0.25)" : "#24272f"}`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="mono text-[8.5px] font-semibold" style={{ color: "#5eead4" }}>#{b.height}</span>
                    {i === CHAIN_BLOCKS.length - 1 ? <BadgeCheck size={10} style={{ color: "#5eead4" }} /> : <Lock size={9} style={{ color: "#475467" }} />}
                  </div>
                  <p className="mono text-[10px] mt-1 truncate" style={{ color: "#dbe3f0" }}>{b.hash}</p>
                  <p className="text-[9px] mt-0.5 truncate" style={{ color: "#98a2b3" }}>{b.label}</p>
                  <p className="mono text-[8px] mt-1" style={{ color: "#667085" }}>{b.time} · sealed</p>
                </div>
                {i < CHAIN_BLOCKS.length - 1 ? <ArrowRight size={11} className="shrink-0" style={{ color: "#475467" }} aria-hidden /> : null}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Two-pane log explorer */}
      <Card className="p-0 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
          {/* Event list */}
          <div className="flex flex-col min-w-0 border-b lg:border-b-0 lg:border-r lg:h-[620px]" style={{ borderColor: "var(--border)" }}>
            <div className="p-3.5 sm:p-4 border-b shrink-0" style={{ borderColor: "var(--border)" }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ScrollText size={14} style={{ color: "var(--kpi-teal)" }} className="shrink-0" />
                  <h2 className="display text-[13px] font-semibold truncate">Event log</h2>
                  <span className="mono text-[9.5px] tabular-nums rounded px-1.5 py-0.5 shrink-0" style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}>
                    {rows.length}/{EVENTS.length}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 mono text-[8.5px] uppercase tracking-[0.1em] muted">
                  <LiveDot /> ingestion live
                </span>
              </div>
              <div className="relative mt-2.5">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter events, users, entities, reasons…" aria-label="Filter audit events" className="pl-9 h-9" />
              </div>
              <div className="flex flex-wrap gap-1 mt-2" role="group" aria-label="Audit category filter">
                {CATEGORIES.map((c) => {
                  const active = category === c;
                  return (
                    <button
                      key={c}
                      onClick={() => pickCategory(c)}
                      aria-pressed={active}
                      className="inline-flex items-center gap-1 h-7 px-2 rounded-md text-[10.5px] font-semibold transition-colors"
                      style={active
                        ? { color: "var(--kpi-teal)", background: "color-mix(in srgb, var(--kpi-teal) 9%, var(--card))", border: "1px solid color-mix(in srgb, var(--kpi-teal) 24%, var(--border))" }
                        : { color: "var(--muted)", background: "var(--card-elev)", border: "1px solid var(--border)" }}
                    >
                      {c}
                      <span className="mono text-[8.5px] tabular-nums opacity-70">{countFor(c)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="overflow-y-auto scroll-thin max-h-[420px] lg:max-h-none lg:flex-1 min-w-0">
              <div className="grid grid-cols-[50px_minmax(0,1fr)_58px] gap-2 px-3 py-2 sticky top-0 z-10 text-[8px] font-semibold uppercase tracking-[0.12em] muted border-b" style={{ background: "var(--card-elev)", borderColor: "var(--border)" }}>
                <span>Time</span>
                <span>Event</span>
                <span className="text-right">Sev</span>
              </div>
              {rows.length ? (
                <ul aria-label="Audit events">
                  {rows.map((e) => {
                    const active = focusId === e.id;
                    return (
                      <li key={e.id} className="relative">
                        {active ? <span aria-hidden className="absolute left-0 top-2 bottom-2 w-[2.5px] rounded-r-full" style={{ background: "var(--kpi-teal)" }} /> : null}
                        <button
                          onClick={() => setFocusId(e.id)}
                          aria-pressed={active}
                          aria-label={`Open evidence for ${e.id} · ${e.action}`}
                          className="w-full text-left grid grid-cols-[50px_minmax(0,1fr)_58px] gap-2 px-3 py-2.5 border-b transition-colors"
                          style={{
                            borderColor: "var(--border)",
                            background: active ? "color-mix(in srgb, var(--kpi-teal) 5%, var(--card))" : undefined,
                          }}
                        >
                          <span className="mono text-[9.5px] muted pt-0.5 tabular-nums whitespace-nowrap">{e.time}</span>
                          <span className="min-w-0">
                            <span className="flex flex-wrap items-center gap-1.5 min-w-0">
                              <span className="mono text-[8.5px] muted">{e.id}</span>
                              <span className="text-[8px] font-semibold uppercase tracking-[0.06em] rounded px-1 py-px" style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}>{e.category}</span>
                            </span>
                            <span className="block text-[11.5px] font-semibold mt-0.5 break-words">{e.action} · <span className="mono text-[10px] font-medium">{e.entity}</span></span>
                            <span className="block text-[9.5px] muted mt-0.5 truncate">{e.user} · {e.reason}</span>
                          </span>
                          <span className="text-right min-w-0">
                            <span className="inline-flex items-center gap-1 justify-end mono text-[8px] font-semibold" style={{ color: sevColor(e.severity) }}>
                              <span aria-hidden className="w-1.5 h-1.5 rounded-full" style={{ background: sevColor(e.severity) }} />
                              {sevShort(e.severity)}
                            </span>
                            <span className="block mono text-[8.5px] muted mt-1 truncate">{e.change}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="py-12 px-4 text-center">
                  <ScrollText size={20} className="mx-auto muted" />
                  <p className="text-[12.5px] font-semibold mt-2">No events match</p>
                  <p className="text-[11px] muted mt-1">Try a different category or search term.</p>
                  <Button size="sm" variant="secondary" className="mt-3" onClick={() => { setQ(""); setCategory("All"); }}>
                    Reset filters
                  </Button>
                </div>
              )}
            </div>

            <div className="px-3 py-2 border-t shrink-0 flex items-center justify-between gap-2 min-w-0" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
              <span className="mono text-[8.5px] uppercase tracking-[0.1em] muted">append-only · WORM</span>
              <span className="mono text-[8.5px] muted truncate">select an event for evidence</span>
            </div>
          </div>

          {/* Evidence detail */}
          <div className="min-w-0 lg:h-[620px] lg:overflow-y-auto scroll-thin">
            {focused ? (
              <>
                <div className="px-4 sm:px-5 py-3.5 border-b lg:sticky lg:top-0 z-10" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="mono text-[10px] font-semibold rounded px-1.5 py-0.5" style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}>{focused.id}</span>
                    <div className="flex items-center gap-1.5">
                      <Badge tone={sevTone(focused.severity)}>{focused.severity}</Badge>
                      <Badge tone="good"><Lock size={9} /> sealed</Badge>
                    </div>
                  </div>
                  <h2 className="display text-[17px] font-extrabold tracking-[-0.02em] mt-2 break-words">{focused.action}</h2>
                  <p className="text-[10.5px] muted mt-0.5 break-words">{focused.category} · {focused.time} · {focused.entity}</p>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar alt={focused.user} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] font-semibold truncate">{focused.user}</p>
                      <p className="text-[10px] muted truncate">{focused.role} · verified signer</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[9px] font-semibold shrink-0" style={{ color: "var(--good)" }}>
                      <Fingerprint size={11} /> Signed
                    </span>
                  </div>

                  <div>
                    <p className="text-[8.5px] font-semibold uppercase tracking-[0.12em] muted mb-1.5">Field change</p>
                    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                      <div className="rounded-lg px-2.5 py-2 min-w-0" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                        <p className="text-[8px] uppercase tracking-[0.1em] muted">Before</p>
                        <p className="mono text-[11.5px] font-bold mt-1 break-words">{before || "—"}</p>
                      </div>
                      <ArrowRight size={13} className="muted shrink-0" />
                      <div className="rounded-lg px-2.5 py-2 min-w-0" style={{ background: "color-mix(in srgb, var(--kpi-teal) 7%, var(--card))", border: "1px solid color-mix(in srgb, var(--kpi-teal) 20%, var(--border))" }}>
                        <p className="text-[8px] uppercase tracking-[0.1em] muted">After</p>
                        <p className="mono text-[11.5px] font-bold mt-1 break-words" style={{ color: "var(--kpi-teal)" }}>{after || focused.change}</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg p-2.5 min-w-0" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                    <p className="text-[8.5px] font-semibold uppercase tracking-[0.12em] muted">Reason recorded</p>
                    <p className="text-[11.5px] font-medium mt-1 break-words">{focused.reason}</p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[8.5px] font-semibold uppercase tracking-[0.12em] muted">Linked evidence</p>
                      <span className="mono text-[8.5px] muted">{evidence.length} records</span>
                    </div>
                    <ul className="mt-1.5 space-y-1">
                      {evidence.map((ev) => (
                        <li key={ev.ref}>
                          <button
                            onClick={() => toast("Evidence opened", `${ev.ref} · ${ev.kind} (demo)`)}
                            className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left hover:bg-[var(--card-elev)] transition-colors min-w-0"
                          >
                            <FileCheck2 size={11} className="shrink-0" style={{ color: "var(--kpi-teal)" }} />
                            <span className="mono text-[9.5px] font-semibold shrink-0">{ev.ref}</span>
                            <span className="text-[9.5px] muted truncate flex-1">{ev.kind}</span>
                            <ArrowUpRight size={10} className="muted shrink-0" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg p-3 min-w-0" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] muted"><Link2 size={10} /> Chain proof</p>
                      <Badge tone="good"><CheckCircle2 size={9} /> verified</Badge>
                    </div>
                    <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-[9.5px]">
                      <dt className="muted">Block</dt>
                      <dd className="mono text-right truncate">BLK-{focused.id.replace("L-", "")}</dd>
                      <dt className="muted">Hash</dt>
                      <dd className="mono text-right truncate" style={{ color: "var(--kpi-teal)" }}>{hashFor(focused.id)}</dd>
                      <dt className="muted">Prev</dt>
                      <dd className="mono text-right truncate">{hashFor(`${focused.id}-prev`)}</dd>
                      <dt className="muted">Mode</dt>
                      <dd className="text-right">WORM · append-only</dd>
                    </dl>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button size="sm" onClick={() => toast("Signature verified", `${focused.id} · hash matches block (demo)`)}>
                      <ShieldCheck size={12} /> Verify event
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => toast("Hash copied", `${hashFor(focused.id)} (demo)`)}>
                      <Copy size={12} /> Copy hash
                    </Button>
                    <button
                      onClick={() => toast("Source record opened", `${focused.entity} · ${focused.category} (demo)`)}
                      className="ml-auto inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-1.5 rounded-md muted hover:text-[var(--text)] hover:bg-[var(--card-elev)] transition-colors"
                    >
                      Source <ArrowUpRight size={11} />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-16 px-4 text-center">
                <ScrollText size={24} className="mx-auto muted" />
                <p className="display text-[15px] font-bold mt-2">No event selected</p>
                <p className="text-[11px] muted mt-1">Choose an event from the log to inspect its evidence.</p>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Live tail + writers */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-4 items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-0.5">
            <div className="flex items-center gap-2 min-w-0">
              <Radio size={13} className="muted" />
              <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.12em] muted">Live tail</h2>
              <span className="inline-flex items-center gap-1.5 mono text-[8.5px] uppercase tracking-[0.08em]" style={{ color: "var(--good)" }}>
                <LiveDot /> following
              </span>
            </div>
            <span className="mono text-[8.5px] uppercase tracking-[0.1em] muted">read-only · all categories</span>
          </div>
          <Terminal title="audit-tail — immutable event stream" rows={terminalRows} />
          <p className="text-[9.5px] muted mt-2 leading-relaxed break-words">
            Tail mirrors the append-only WORM store. Filters never gate the stream — they only scope the explorer above.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-1 gap-4 min-w-0">
          <Card className="p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="display text-[12.5px] font-semibold">Writers today</h2>
              <Badge tone="info">7 actors</Badge>
            </div>
            <ul className="space-y-2.5">
              {actors.map((a, i) => (
                <li key={a.name} className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="mono text-[8.5px] muted w-3 shrink-0 tabular-nums">{i + 1}</span>
                    <Avatar alt={a.name} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold truncate">{a.name}</span>
                      <span className="block text-[9px] muted truncate">{a.role}</span>
                    </span>
                    <span className="mono text-[10.5px] font-bold tabular-nums shrink-0">{a.count}</span>
                  </div>
                  <div className="h-1 rounded-full overflow-hidden mt-1.5 ml-[30px]" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                    <span className="block h-full rounded-full" style={{ width: `${(a.count / 20) * 100}%`, background: a.tint }} />
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h2 className="display text-[12.5px] font-semibold">Retention policy</h2>
              <Lock size={12} className="muted" />
            </div>
            <ul className="space-y-2 text-[10.5px] muted">
              <li className="flex items-start gap-2"><Clock3 size={11} className="mt-0.5 shrink-0" /> Events retained for 7 years.</li>
              <li className="flex items-start gap-2"><Lock size={11} className="mt-0.5 shrink-0" /> No edit or delete path exists.</li>
              <li className="flex items-start gap-2"><FileCheck2 size={11} className="mt-0.5 shrink-0" /> Export is signed for auditors.</li>
              <li className="flex items-start gap-2"><AlertTriangle size={11} className="mt-0.5 shrink-0" /> Access requests are logged too.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

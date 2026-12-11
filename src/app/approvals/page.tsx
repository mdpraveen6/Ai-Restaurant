"use client";

import { useState, type ReactNode } from "react";
import {
  Inbox, ShoppingBag, CalendarDays, ReceiptText, Package, Wallet, Search,
  Check, X, Undo2, ShieldCheck, Clock3, ListChecks, CircleCheck,
  Layers3, CheckCheck, Info, ArrowUpRight, Scale,
} from "lucide-react";
import { Card, Badge, Button, Input } from "@/components/ui";
import { NeuToggle } from "@/components/effects";
import { toast } from "@/components/toast";
import { inr } from "@/lib/format";

type Priority = "High" | "Normal" | "Low";
type Decision = "Approved" | "Returned" | "Rejected";
type StatusTab = "open" | "urgent" | "decided";

type Approval = {
  id: string;
  type: string;
  by: string;
  detail: string;
  age: string;
  priority: Priority;
  amount: string;
};

const INBOX: Approval[] = [
  { id: "PR-231", type: "Purchase request", by: "Kitchen", detail: "Paneer 20kg · Veg 35kg", age: "2h", priority: "High", amount: "₹18,400" },
  { id: "LV-089", type: "Leave request", by: "R. Jadhav", detail: "2 days · sick leave", age: "5h", priority: "Normal", amount: "—" },
  { id: "EX-156", type: "Expense claim", by: "Manager", detail: "Gas refill + repair", age: "1d", priority: "Normal", amount: "₹6,200" },
  { id: "SA-041", type: "Stock adjustment", by: "Storekeeper", detail: "Milk 4L · spoiled", age: "1d", priority: "Low", amount: "₹240" },
  { id: "PY-010", type: "Payroll submission", by: "HR", detail: "Sep · 27 staff", age: "2d", priority: "High", amount: "₹3.42L" },
  { id: "EX-157", type: "Expense claim", by: "Cashier", detail: "Delivery bag purchase", age: "6h", priority: "Normal", amount: "₹1,850" },
  { id: "PR-232", type: "Purchase request", by: "Kitchen", detail: "Cooking oil 6 tins", age: "9h", priority: "Normal", amount: "₹15,300" },
];

const TYPE_META: Record<string, { icon: ReactNode; tint: string; route: string }> = {
  "Purchase request": { icon: <ShoppingBag size={14} />, tint: "var(--kpi-indigo)", route: "Owner · above ₹10,000" },
  "Leave request": { icon: <CalendarDays size={14} />, tint: "var(--kpi-blue)", route: "Manager · > 3 days Owner" },
  "Expense claim": { icon: <ReceiptText size={14} />, tint: "var(--kpi-orange)", route: "Manager · receipt check" },
  "Stock adjustment": { icon: <Package size={14} />, tint: "var(--kpi-rose)", route: "Manager · count evidence" },
  "Payroll submission": { icon: <Wallet size={14} />, tint: "var(--kpi-violet)", route: "Owner · payroll lock" },
};

const TYPE_FILTERS = [
  { label: "All", value: "All" },
  { label: "Purchase", value: "Purchase request" },
  { label: "Leave", value: "Leave request" },
  { label: "Expense", value: "Expense claim" },
  { label: "Stock", value: "Stock adjustment" },
  { label: "Payroll", value: "Payroll submission" },
] as const;

const priorityTone = (p: Priority) => (p === "High" ? "bad" : p === "Normal" ? "warn" : "neutral");

const valueOf = (amount: string) =>
  amount.endsWith("L") ? Math.round(parseFloat(amount) * 100000) : Number(amount.replace(/[^0-9]/g, "")) || 0;

const compact = (n: number) => (n >= 100000 ? `₹${(n / 100000).toFixed(2)}L` : inr(n));

const aging = [
  { label: "Under 4 hours", count: 4, tint: "var(--kpi-teal)" },
  { label: "4 – 24 hours", count: 2, tint: "var(--kpi-orange)" },
  { label: "Over 24 hours", count: 1, tint: "var(--kpi-rose)" },
];

const policy = [
  { label: "Purchase above ₹10,000", route: "Owner", tone: "bad" },
  { label: "Payroll lock", route: "Owner", tone: "bad" },
  { label: "Discount above 10%", route: "Manager → Owner", tone: "warn" },
  { label: "Stock adjustment", route: "Manager", tone: "info" },
  { label: "Leave above 3 days", route: "Owner", tone: "warn" },
];

const decisionTone = (d: Decision) => (d === "Approved" ? "good" : d === "Rejected" ? "bad" : "warn");

export default function ApprovalsPage() {
  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [tab, setTab] = useState<StatusTab>("open");
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [focusId, setFocusId] = useState<string | null>(INBOX[0]?.id ?? null);
  const [note, setNote] = useState("");
  const [log, setLog] = useState<{ id: string; type: string; decision: Decision }[]>([]);

  const pending = INBOX.filter((r) => !decisions[r.id]);
  const decided = INBOX.filter((r) => decisions[r.id]);
  const urgent = pending.filter((r) => r.priority === "High").length;
  const queueValue = pending.reduce((s, r) => s + valueOf(r.amount), 0);
  const decidedCount = decided.length;

  const base = tab === "decided" ? decided : tab === "urgent" ? pending.filter((r) => r.priority === "High") : pending;
  const rows = base.filter((r) => {
    const matchesQ = !q || `${r.id} ${r.type} ${r.by} ${r.detail}`.toLowerCase().includes(q.toLowerCase());
    const matchesT = typeFilter === "All" || r.type === typeFilter;
    return matchesQ && matchesT;
  });

  const focused = INBOX.find((r) => r.id === focusId) ?? null;
  const focusedDecision = focused ? decisions[focused.id] : undefined;

  const decide = (r: Approval, decision: Decision) => {
    setDecisions((d) => ({ ...d, [r.id]: decision }));
    setSelected((s) => s.filter((id) => id !== r.id));
    setLog((l) => [{ id: r.id, type: r.type, decision }, ...l].slice(0, 5));
    const next = pending.find((x) => x.id !== r.id);
    if (focusId === r.id) setFocusId(next?.id ?? null);
    setNote("");
    toast(`Request ${decision.toLowerCase()}`, `${r.id} · ${r.type}${decision === "Returned" ? " · sent back with note" : ""}`);
  };

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const toggleAllVisible = () => {
    if (!rows.length) return;
    const ids = rows.map((r) => r.id);
    const all = ids.every((id) => selected.includes(id));
    setSelected((s) => (all ? s.filter((id) => !ids.includes(id)) : [...new Set([...s, ...ids])]));
  };

  const bulkApprove = () => {
    if (!selected.length) {
      toast("Nothing selected", "Tick requests to approve in bulk");
      return;
    }
    const picked = pending.filter((r) => selected.includes(r.id));
    setDecisions((d) => {
      const next = { ...d };
      picked.forEach((r) => { next[r.id] = "Approved"; });
      return next;
    });
    setLog((l) => [...picked.map((r) => ({ id: r.id, type: r.type, decision: "Approved" as Decision })), ...l].slice(0, 5));
    if (focusId && selected.includes(focusId)) {
      const next = pending.find((r) => !selected.includes(r.id));
      setFocusId(next?.id ?? null);
    }
    setSelected([]);
    toast(`${picked.length} approved`, "Bulk action recorded in audit trail");
  };

  const tabs: { id: StatusTab; label: string; count: number }[] = [
    { id: "open", label: "Waiting", count: pending.length },
    { id: "urgent", label: "Urgent", count: urgent },
    { id: "decided", label: "Decided", count: decidedCount },
  ];

  const stats = [
    { label: "In queue", value: String(pending.length), sub: "5 request types", tint: "var(--kpi-indigo)" },
    { label: "Urgent", value: String(urgent), sub: "high priority today", tint: "var(--kpi-rose)" },
    { label: "Value at stake", value: compact(queueValue), sub: "purchases · claims · payroll", tint: "var(--kpi-teal)" },
    { label: "Decided", value: String(decidedCount), sub: "this demo session", tint: "var(--kpi-blue)" },
  ];

  const allVisibleSelected = rows.length > 0 && rows.every((r) => selected.includes(r.id));
  const isDecidedView = tab === "decided";

  return (
    <div className="space-y-4 fade-up min-w-0 max-w-full">
      {/* Desk header — deliberately not a hero card */}
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--brand)" }}>
            <span aria-hidden className="h-[2px] w-7 rounded-full" style={{ background: "var(--brand)" }} />
            Triage desk · Management
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5">
            <h1 className="display text-[30px] sm:text-[34px] leading-none font-extrabold tracking-[-0.035em]">Approvals</h1>
            <span className="mono text-[10.5px] font-semibold rounded-md px-2 py-1" style={{ color: "var(--brand)", background: "color-mix(in srgb, var(--brand) 8%, transparent)", border: "1px solid color-mix(in srgb, var(--brand) 18%, transparent)" }}>
              {pending.length} waiting
            </span>
            {urgent ? <Badge tone="bad">{urgent} urgent</Badge> : <Badge tone="good">No urgent</Badge>}
          </div>
          <p className="text-[12.5px] muted mt-2 max-w-[72ch]">
            Central permission-checked inbox. One queue, one detail pane — every approve, return and reject writes an immutable audit event.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => toast("Policy matrix", "Approval limits by role (demo)")}>
            <ShieldCheck size={14} /> Policy matrix
          </Button>
          <Button onClick={bulkApprove}>
            <CheckCheck size={14} /> Approve selected
          </Button>
        </div>
      </div>

      {/* Editorial metric strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px rounded-xl overflow-hidden border min-w-0" style={{ background: "var(--border)", borderColor: "var(--border)" }} aria-label="Approval queue summary">
        {stats.map((s) => (
          <div key={s.label} className="p-4 min-w-0" style={{ background: "var(--card)" }}>
            <div className="flex items-center gap-1.5 min-w-0">
              <span aria-hidden className="w-1.5 h-1.5 rounded-sm shrink-0" style={{ background: s.tint }} />
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.13em] muted truncate">{s.label}</span>
            </div>
            <p className="display text-[26px] sm:text-[29px] leading-none font-extrabold tracking-tight tabular-nums mt-2.5 break-words">{s.value}</p>
            <p className="text-[10.5px] muted mt-1.5 truncate">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.55fr)_minmax(360px,0.85fr)] gap-4 items-start">
        {/* Queue */}
        <Card className="p-0 overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-2 px-4 sm:px-5 pt-4">
            <div className="min-w-0">
              <h2 className="display text-[14px] font-semibold tracking-[-0.01em]">Request queue</h2>
              <p className="text-[11px] muted mt-0.5">Newest first · click a request to open its detail pane</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold rounded-full px-2.5 py-1 shrink-0" style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}>
              <Layers3 size={11} /> {rows.length} shown
            </span>
          </div>

          <div role="tablist" aria-label="Queue status" className="flex gap-0.5 px-2 sm:px-3 border-b mt-3" style={{ borderColor: "var(--border)" }}>
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className="relative px-2.5 sm:px-3 py-2.5 text-[12px] font-semibold rounded-t-lg transition-colors"
                  style={{ color: active ? "var(--text)" : "var(--muted)" }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {t.label}
                    <span className="mono text-[10px] tabular-nums px-1.5 py-0.5 rounded" style={{ background: active ? "color-mix(in srgb, var(--brand) 10%, transparent)" : "var(--card-elev)", color: active ? "var(--brand)" : "var(--muted)" }}>
                      {t.count}
                    </span>
                  </span>
                  {active ? <span aria-hidden className="absolute inset-x-2 bottom-0 h-[2px] rounded-full" style={{ background: "var(--brand)" }} /> : null}
                </button>
              );
            })}
          </div>

          <div className="p-3 sm:p-4 border-b space-y-2.5" style={{ borderColor: "var(--border)" }}>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[170px]">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ID, requester, item…" aria-label="Search approvals" className="pl-9 h-9" />
              </div>
              {!isDecidedView ? (
                <Button size="sm" variant="ghost" onClick={toggleAllVisible} disabled={!rows.length} aria-pressed={allVisibleSelected}>
                  <ListChecks size={13} /> {allVisibleSelected ? "Clear view" : "Select view"}
                </Button>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Approval type filter">
              {TYPE_FILTERS.map((f) => (
                <NeuToggle key={f.value} label={`${f.label} approvals`} pressed={typeFilter === f.value} onClick={() => setTypeFilter(f.value)}>
                  {f.label}
                </NeuToggle>
              ))}
            </div>
          </div>

          {selected.length && !isDecidedView ? (
            <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 border-b min-w-0" style={{ background: "color-mix(in srgb, var(--brand) 6%, var(--card))", borderColor: "color-mix(in srgb, var(--brand) 16%, var(--border))" }}>
              <span className="text-[11.5px] font-semibold" style={{ color: "var(--brand)" }}>{selected.length} selected</span>
              <span className="text-[11px] muted">across the {tab === "urgent" ? "urgent" : "waiting"} view</span>
              <span className="flex-1" />
              <button onClick={() => setSelected([])} className="text-[11px] font-semibold px-2 py-1 rounded-md muted hover:text-[var(--text)] hover:bg-[var(--card-elev)]">
                Clear
              </button>
              <Button size="sm" onClick={bulkApprove}>
                <Check size={12} /> Approve
              </Button>
            </div>
          ) : null}

          {rows.length ? (
            <ul className="divide-y" style={{ borderColor: "var(--border)" }} aria-label="Approval requests">
              {rows.map((r) => {
                const meta = TYPE_META[r.type] ?? { icon: <Inbox size={14} />, tint: "var(--brand)", route: "Owner" };
                const isSel = selected.includes(r.id);
                const isFocus = focusId === r.id;
                const decidedAs = decisions[r.id];
                return (
                  <li
                    key={r.id}
                    className="relative transition-colors min-w-0"
                    style={{ background: isFocus ? "color-mix(in srgb, var(--brand) 4.5%, var(--card))" : undefined }}
                  >
                    {isFocus ? <span aria-hidden className="absolute left-0 top-2 bottom-2 w-[2.5px] rounded-r-full" style={{ background: "var(--brand)" }} /> : null}
                    <div className="flex items-start gap-2.5 px-3 sm:px-4 py-3 min-w-0">
                      {!isDecidedView ? (
                        <button
                          aria-label={`${isSel ? "Deselect" : "Select"} ${r.id} for bulk action`}
                          aria-pressed={isSel}
                          onClick={() => toggle(r.id)}
                          className="w-[18px] h-[18px] mt-0.5 rounded-[5px] grid place-items-center shrink-0 transition-colors"
                          style={isSel
                            ? { background: "var(--brand-solid)", color: "#fff" }
                            : { background: "var(--card-elev)", border: "1px solid var(--border-strong)", color: "transparent" }}
                        >
                          <Check size={11} strokeWidth={3.2} />
                        </button>
                      ) : (
                        <span aria-hidden className="w-[18px] shrink-0" />
                      )}

                      <span className="w-7 h-7 mt-0.5 rounded-lg grid place-items-center shrink-0" style={{ background: `color-mix(in srgb, ${meta.tint} 11%, transparent)`, color: meta.tint }}>
                        {meta.icon}
                      </span>

                      <div className="min-w-0 flex-1">
                        <button
                          onClick={() => setFocusId(r.id)}
                          aria-pressed={isFocus}
                          className="block w-full text-left rounded-md min-w-0 group"
                          aria-label={`Open detail for ${r.id} · ${r.detail}`}
                        >
                          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                            <span className="mono text-[10px] muted">{r.id}</span>
                            <span className="text-[11.5px] font-semibold">{r.type}</span>
                            <Badge tone={priorityTone(r.priority)}>{r.priority}</Badge>
                            <span className="text-[10px] muted inline-flex items-center gap-1"><Clock3 size={10} /> {r.age} ago</span>
                          </span>
                          <span className="flex items-start justify-between gap-2 mt-0.5">
                            <span className="block text-[13px] font-semibold leading-snug break-words min-w-0 group-hover:text-[var(--brand)] transition-colors">{r.detail}</span>
                            <span className="mono text-[12px] font-bold tabular-nums whitespace-nowrap shrink-0">{r.amount}</span>
                          </span>
                          <span className="block text-[10.5px] muted mt-0.5 truncate">By {r.by} · route to {meta.route}</span>
                        </button>

                        <div className="flex flex-wrap items-center gap-1.5 mt-2 min-w-0">
                          {decidedAs ? (
                            <Badge tone={decisionTone(decidedAs)}>{decidedAs}</Badge>
                          ) : (
                            <>
                              <Button size="sm" onClick={() => decide(r, "Approved")} aria-label={`Approve ${r.id}`}>
                                <Check size={12} /> Approve
                              </Button>
                              <Button size="sm" variant="secondary" onClick={() => decide(r, "Returned")} aria-label={`Return ${r.id}`}>
                                <Undo2 size={12} /> Return
                              </Button>
                              <Button size="sm" variant="danger" onClick={() => decide(r, "Rejected")} aria-label={`Reject ${r.id}`}>
                                <X size={12} /> Reject
                              </Button>
                            </>
                          )}
                          <button
                            onClick={() => setFocusId(r.id)}
                            className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-md muted hover:text-[var(--brand)] hover:bg-[var(--card-elev)] transition-colors"
                          >
                            Detail <ArrowUpRight size={11} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="py-14 px-4 text-center">
              <CircleCheck size={26} className="mx-auto" style={{ color: "var(--good)" }} />
              <p className="display text-[17px] font-bold mt-2">
                {isDecidedView
                  ? decidedCount ? "No matching decisions" : "No decisions yet"
                  : tab === "urgent" ? "No urgent requests" : q || typeFilter !== "All" ? "No matching requests" : "Inbox zero"}
              </p>
              <p className="text-[12px] muted mt-1 max-w-[38ch] mx-auto">
                {isDecidedView
                  ? "Action a waiting request and it will be filed here."
                  : tab === "urgent" ? "High-priority items are clear for this filter."
                    : q || typeFilter !== "All" ? "Try clearing the search or type filter."
                      : "Every request in this view has been actioned."}
              </p>
            </div>
          )}

          <div className="px-4 py-3 border-t flex items-start gap-2 min-w-0" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
            <Info size={12} className="mt-0.5 shrink-0" style={{ color: "var(--muted)" }} />
            <p className="text-[10.5px] muted leading-relaxed break-words">
              Approvals are separated by duty. Requesters can never approve their own entries, and every decision writes an immutable audit event.
            </p>
          </div>
        </Card>

        {/* Detail + policy rail */}
        <div className="space-y-4 min-w-0 self-start">
          <Card className="p-0 overflow-hidden">
            <div className="px-4 sm:px-5 py-3 border-b flex items-center justify-between gap-2" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-md grid place-items-center shrink-0" style={{ background: "color-mix(in srgb, var(--brand) 8%, transparent)", color: "var(--brand)" }}>
                  <Scale size={13} />
                </span>
                <h2 className="display text-[13px] font-semibold truncate">Request detail</h2>
              </div>
              <span className="mono text-[9.5px] uppercase tracking-[0.12em] muted shrink-0">No self-approval</span>
            </div>

            {focused ? (
              <div
                className="p-4 sm:p-5"
                style={{ background: "linear-gradient(155deg, color-mix(in srgb, var(--brand) 5%, var(--card)) 0%, var(--card) 55%)" }}
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="mono text-[10.5px] font-semibold px-1.5 py-0.5 rounded" style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}>{focused.id}</span>
                  <Badge tone={priorityTone(focused.priority)}>{focused.priority}</Badge>
                  {focusedDecision ? <Badge tone={decisionTone(focusedDecision)}>{focusedDecision}</Badge> : <Badge tone="info">Awaiting</Badge>}
                </div>
                <p className="display text-[19px] font-extrabold tracking-[-0.02em] mt-3 break-words leading-snug">{focused.detail}</p>
                <p className="text-[11.5px] muted mt-1 break-words">{focused.type} · raised by {focused.by}</p>

                <div className="flex items-end justify-between gap-3 mt-4 min-w-0">
                  <div className="min-w-0">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.14em] muted">Requested value</p>
                    <p className="mono text-[26px] font-bold tabular-nums leading-none mt-1 break-words">{focused.amount}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.14em] muted">Age</p>
                    <p className="text-[13px] font-bold mt-1 inline-flex items-center gap-1"><Clock3 size={12} className="muted" /> {focused.age}</p>
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-px rounded-lg overflow-hidden border mt-4" style={{ background: "var(--border)", borderColor: "var(--border)" }}>
                  <div className="p-2.5 min-w-0" style={{ background: "var(--card)" }}>
                    <dt className="text-[9px] uppercase tracking-[0.1em] muted">Policy route</dt>
                    <dd className="text-[11.5px] font-semibold mt-0.5 break-words">{TYPE_META[focused.type]?.route ?? "Owner"}</dd>
                  </div>
                  <div className="p-2.5 min-w-0" style={{ background: "var(--card)" }}>
                    <dt className="text-[9px] uppercase tracking-[0.1em] muted">Requested by</dt>
                    <dd className="text-[11.5px] font-semibold mt-0.5 break-words">{focused.by}</dd>
                  </div>
                  <div className="p-2.5 min-w-0" style={{ background: "var(--card)" }}>
                    <dt className="text-[9px] uppercase tracking-[0.1em] muted">Category</dt>
                    <dd className="text-[11.5px] font-semibold mt-0.5 break-words">{focused.type}</dd>
                  </div>
                  <div className="p-2.5 min-w-0" style={{ background: "var(--card)" }}>
                    <dt className="text-[9px] uppercase tracking-[0.1em] muted">Duty check</dt>
                    <dd className="text-[11.5px] font-semibold mt-0.5" style={{ color: "var(--good)" }}>Passed</dd>
                  </div>
                </dl>

                {focusedDecision ? (
                  <div className="mt-4">
                    <p className="text-[11px] muted">Decision recorded in this session.</p>
                    <Button variant="secondary" size="sm" className="mt-2" onClick={() => toast("Audit entry opened", `${focused.id} · immutable event (demo)`)}>
                      <ShieldCheck size={12} /> View audit entry
                    </Button>
                  </div>
                ) : (
                  <>
                    <label className="block mt-4">
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] muted mb-1">Decision note <span className="normal-case tracking-normal">(optional)</span></span>
                      <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        rows={2}
                        placeholder="Reason, clarification or instruction for the requester…"
                        className="w-full rounded-lg px-2.5 py-2 text-[12px] surface placeholder:text-[var(--faint)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--brand)] resize-y"
                      />
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 mt-3">
                      <Button size="sm" onClick={() => decide(focused, "Approved")}>
                        <Check size={13} /> Approve
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => decide(focused, "Returned")}>
                        <Undo2 size={13} /> Return
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => decide(focused, "Rejected")}>
                        <X size={13} /> Reject
                      </Button>
                    </div>
                  </>
                )}

                <div className="mt-3 flex items-center gap-1.5 text-[10px] muted">
                  <ShieldCheck size={11} style={{ color: "var(--kpi-indigo)" }} /> Signed as Alex Kapoor · Owner
                </div>
              </div>
            ) : (
              <div className="py-12 px-4 text-center">
                <Inbox size={22} className="mx-auto muted" />
                <p className="text-[13px] font-semibold mt-2">Nothing selected</p>
                <p className="text-[11.5px] muted mt-1">Pick a request from the queue to review it here.</p>
              </div>
            )}
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="display text-[13px] font-semibold">Policy checks</h2>
              <Badge tone="neutral">5 routes</Badge>
            </div>
            <ul className="space-y-2.5">
              {policy.map((p) => (
                <li key={p.label} className="flex items-center justify-between gap-2 text-[11.5px] min-w-0">
                  <span className="muted truncate">{p.label}</span>
                  <Badge tone={p.tone}>{p.route}</Badge>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="display text-[13px] font-semibold">Queue aging</h2>
              <span className="mono text-[10px] muted">live</span>
            </div>
            <ul className="space-y-3">
              {aging.map((a) => (
                <li key={a.label} className="min-w-0">
                  <div className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="muted">{a.label}</span>
                    <span className="font-bold tabular-nums">{a.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden mt-1.5" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                    <span className="block h-full rounded-full" style={{ width: `${(a.count / INBOX.length) * 100}%`, background: a.tint }} />
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="display text-[13px] font-semibold">Session ledger</h2>
              <Badge tone="info">{decidedCount}</Badge>
            </div>
            {log.length ? (
              <ul className="space-y-2.5">
                {log.slice(0, 4).map((l) => (
                  <li key={`${l.id}-${l.decision}`} className="flex items-center gap-2 min-w-0 text-[11.5px]">
                    <span className="mono muted shrink-0">{l.id}</span>
                    <span className="truncate min-w-0 flex-1">{l.type}</span>
                    <Badge tone={decisionTone(l.decision)}>{l.decision}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[11.5px] muted leading-relaxed">No decisions yet — action an item to see it filed here.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

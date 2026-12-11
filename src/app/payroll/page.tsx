"use client";

import { useState } from "react";
import {
  IndianRupee, Users, Timer, TriangleAlert, Search, Download, Send, Eye,
  Wallet, ReceiptText, ShieldCheck, CheckCircle2, CircleAlert, Landmark,
  BadgeCheck, Banknote, LockKeyhole, FileText,
} from "lucide-react";
import { Card, Badge, Button, Input, Avatar } from "@/components/ui";
import { toast } from "@/components/toast";
import { inr } from "@/lib/format";

type PayStatus = "Approved" | "Pending" | "Flagged";

type Pay = {
  id: string;
  name: string;
  role: string;
  dept: string;
  base: number;
  ot: number;
  ded: number;
  status: PayStatus;
};

const ROWS: Pay[] = [
  { id: "EMP-001", name: "Suresh Patil", role: "Manager", dept: "Management", base: 38000, ot: 2400, ded: 1800, status: "Approved" },
  { id: "EMP-002", name: "Ravi Jadhav", role: "Head Cook", dept: "Kitchen", base: 28000, ot: 3100, ded: 1200, status: "Approved" },
  { id: "EMP-003", name: "Amit Shinde", role: "Cashier", dept: "Front of house", base: 18000, ot: 900, ded: 600, status: "Pending" },
  { id: "EMP-005", name: "Kiran More", role: "Storekeeper", dept: "Stores", base: 17000, ot: 1200, ded: 500, status: "Flagged" },
  { id: "EMP-004", name: "Pooja Desai", role: "Steward", dept: "Front of house", base: 16000, ot: 800, ded: 400, status: "Pending" },
  { id: "EMP-007", name: "Vikas Pawar", role: "Cook", dept: "Kitchen", base: 19000, ot: 1500, ded: 450, status: "Approved" },
  { id: "EMP-006", name: "Neha Kulkarni", role: "Accountant", dept: "Accounts", base: 26000, ot: 0, ded: 2100, status: "Approved" },
  { id: "EMP-008", name: "Sneha Thorat", role: "Steward", dept: "Front of house", base: 16000, ot: 650, ded: 300, status: "Flagged" },
];

const netOf = (r: Pay) => r.base + r.ot - r.ded;
const FILTERS = ["All", "Approved", "Pending", "Flagged"] as const;
type Filter = (typeof FILTERS)[number];
const statusTone = (s: string) => (s === "Approved" ? "good" : s === "Flagged" ? "bad" : "warn");

export default function PayrollPage() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [selected, setSelected] = useState(ROWS[0].id);
  const [submitted, setSubmitted] = useState(false);

  const rows = ROWS.filter((r) => {
    const matchesQ = !q || `${r.name} ${r.role} ${r.dept} ${r.status} ${r.id}`.toLowerCase().includes(q.toLowerCase());
    const matchesF = filter === "All" || r.status === filter;
    return matchesQ && matchesF;
  });

  const payable = ROWS.reduce((s, r) => s + netOf(r), 0);
  const baseTotal = ROWS.reduce((s, r) => s + r.base, 0);
  const otTotal = ROWS.reduce((s, r) => s + r.ot, 0);
  const dedTotal = ROWS.reduce((s, r) => s + r.ded, 0);
  const flagged = ROWS.filter((r) => r.status === "Flagged").length;
  const active = ROWS.find((r) => r.id === selected) ?? ROWS[0];
  const gross = baseTotal + otTotal;
  const takeHomePct = Math.round((payable / gross) * 100);

  const checklist = [
    { label: "Attendance generated", meta: "12 Oct · automatic", done: true },
    { label: "Exceptions resolved", meta: flagged ? `${flagged} lines blocked` : "All clear", done: flagged === 0 },
    { label: "Manager review", meta: submitted ? "Submitted for lock" : "Not submitted", done: submitted },
    { label: "Owner lock", meta: submitted ? "Next in queue" : "Awaiting manager", done: false },
  ];
  const checklistDone = checklist.filter((c) => c.done).length;
  const checklistPct = Math.round((checklistDone / checklist.length) * 100);
  const currentStep = checklist.findIndex((c) => !c.done);

  const figures = [
    { label: "Base pay", value: inr(baseTotal), sub: "fixed salaries", icon: <Banknote size={13} />, tint: "var(--kpi-teal)" },
    { label: "Overtime", value: inr(otTotal), sub: "11.5h approved", icon: <Timer size={13} />, tint: "var(--kpi-blue)" },
    { label: "Deductions", value: inr(dedTotal), sub: "unpaid leave · advances", icon: <TriangleAlert size={13} />, tint: "var(--kpi-rose)" },
    { label: "Net payable", value: inr(payable), sub: "8 of 27 staff shown", icon: <Wallet size={13} />, tint: "var(--kpi-violet)" },
    { label: "Needs review", value: String(flagged), sub: "missing OUT · overlap", icon: <CircleAlert size={13} />, tint: "var(--kpi-orange)" },
  ];

  const costRows = [
    { label: "Base pay", value: baseTotal, tint: "var(--kpi-indigo)" },
    { label: "Overtime", value: otTotal, tint: "var(--kpi-teal)" },
    { label: "Deductions", value: dedTotal, tint: "var(--kpi-rose)" },
  ];

  return (
    <div className="space-y-4 fade-up min-w-0 max-w-full">
      <Card className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
          style={{ background: "linear-gradient(90deg, var(--kpi-violet), #db2777)" }}
        />
        <div className="flex flex-col lg:flex-row">
          <div className="flex-1 p-5 sm:p-6 min-w-0">
            <div className="flex items-start gap-3.5 min-w-0">
              <span
                className="w-11 h-11 rounded-2xl grid place-items-center shrink-0"
                style={{
                  color: "var(--kpi-violet)",
                  background: "color-mix(in srgb, var(--kpi-violet) 9%, var(--card))",
                  border: "1px solid color-mix(in srgb, var(--kpi-violet) 20%, var(--border))",
                }}
              >
                <IndianRupee size={20} strokeWidth={2.1} />
              </span>
              <div className="min-w-0">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] muted">Payroll studio · September 2026</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <h1 className="display text-[24px] sm:text-[28px] font-extrabold tracking-tight break-words">Salary run</h1>
                  <Badge tone={submitted ? "info" : "warn"}>{submitted ? "Submitted for lock" : "Pending lock"}</Badge>
                  <Badge tone="bad">{flagged} exceptions</Badge>
                </div>
                <p className="text-[12.5px] muted mt-1.5 max-w-[68ch] break-words">
                  Base + OT + incentives − deductions − unpaid leave = payable. One controlled run from attendance to bank sheet.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold" style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}>
                    <Users size={11} style={{ color: "var(--kpi-violet)" }} /> 27 staff on run
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold" style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}>
                    <BadgeCheck size={11} style={{ color: "var(--kpi-teal)" }} /> Attendance locked 12 Oct
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold" style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}>
                    <Landmark size={11} style={{ color: "var(--kpi-blue)" }} /> Paid by 01 Nov
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button variant="secondary" onClick={() => toast("Bank sheet exported", "HDFC · CSV ready (demo)")}>
                <Download size={14} /> Export bank sheet
              </Button>
              <button
                type="button"
                disabled={submitted}
                onClick={() => {
                  setSubmitted(true);
                  toast("Submitted", "Payroll sent to owner for lock (demo)");
                }}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3.5 text-[12.5px] font-medium text-white transition-all duration-150 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                style={{ background: "linear-gradient(135deg, #5b21b6, #7c3aed)", boxShadow: "0 1px 2px rgba(16,24,40,0.12)" }}
              >
                <Send size={14} /> {submitted ? "Submitted" : "Submit for approval"}
              </button>
            </div>
          </div>

          <div className="lg:w-[280px] border-t lg:border-t-0 lg:border-l p-5 flex flex-col justify-center min-w-0" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Register payable</p>
            <p className="display text-[26px] sm:text-[30px] font-extrabold tracking-tight tabular-nums leading-tight mt-1 break-words">{inr(payable)}</p>
            <p className="text-[10.5px] muted mt-1">8 of 27 staff shown · net of deductions</p>
            <div className="h-1.5 rounded-full overflow-hidden mt-3" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
              <span className="block h-full rounded-full" style={{ width: `${takeHomePct}%`, background: "linear-gradient(90deg, var(--kpi-violet), #db2777)" }} />
            </div>
            <p className="text-[9.5px] muted mt-1.5">Take-home ratio {takeHomePct}% of gross</p>
          </div>
        </div>

        <div className="border-t p-4 sm:p-5" style={{ borderColor: "var(--border)" }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Run progress</p>
              <p className="text-[11px] muted mt-0.5">{checklistDone} of {checklist.length} controls complete · owner lock is the final gate.</p>
            </div>
            <Badge tone={checklistPct === 100 ? "good" : "warn"}>{checklistPct}%</Badge>
          </div>
          <ol className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {checklist.map((step, i) => {
              const isCurrent = i === currentStep;
              return (
                <li key={step.label} className="flex items-start gap-2.5 min-w-0">
                  <span
                    className="w-7 h-7 rounded-full grid place-items-center text-[10px] font-bold shrink-0"
                    style={step.done
                      ? { color: "var(--good)", background: "var(--good-bg)", border: "1px solid color-mix(in srgb, var(--good) 22%, transparent)" }
                      : isCurrent
                        ? { color: "var(--kpi-violet)", background: "color-mix(in srgb, var(--kpi-violet) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--kpi-violet) 28%, transparent)" }
                        : { color: "var(--faint)", background: "var(--card-elev)", border: "1px solid var(--border)" }}
                  >
                    {step.done ? <CheckCircle2 size={13} /> : i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className={`text-[11px] truncate ${step.done ? "muted" : isCurrent ? "font-bold" : "muted"}`}>{step.label}</p>
                    <p className="text-[9px] muted mt-0.5 truncate">{step.meta}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="h-1.5 rounded-full overflow-hidden mt-3" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
            <span className="block h-full rounded-full transition-all" style={{ width: `${checklistPct}%`, background: "linear-gradient(90deg, var(--kpi-violet), #db2777)" }} />
          </div>
        </div>
      </Card>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-stretch">
          <div className="flex items-center gap-2.5 px-4 py-3 shrink-0" style={{ background: "var(--ink)", color: "var(--card)" }}>
            <ReceiptText size={15} />
            <div>
              <p className="text-[8.5px] font-semibold uppercase tracking-[0.14em] opacity-70">Run summary</p>
              <p className="text-[11.5px] font-bold">Sep 2026</p>
            </div>
          </div>
          {figures.map((f) => (
            <div key={f.label} className="flex-1 min-w-[145px] px-3.5 py-3 border-l" style={{ borderColor: "var(--border)" }}>
              <p className="flex items-center gap-1.5 text-[8.5px] font-semibold uppercase tracking-[0.12em] muted">
                <span style={{ color: f.tint }}>{f.icon}</span>
                <span className="truncate">{f.label}</span>
              </p>
              <p className="mono text-[15px] font-bold tabular-nums mt-1 break-words">{f.value}</p>
              <p className="text-[9px] muted mt-0.5 truncate">{f.sub}</p>
            </div>
          ))}
        </div>
      </Card>
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_380px] gap-4 items-start">
        <div className="space-y-4 min-w-0">
          <Card className="min-w-0 overflow-hidden">
            <div className="p-4 sm:p-5 border-b flex flex-wrap items-start justify-between gap-2" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg grid place-items-center shrink-0" style={{ color: "var(--kpi-violet)", background: "color-mix(in srgb, var(--kpi-violet) 9%, transparent)" }}>
                  <ReceiptText size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Ledger</p>
                  <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">Salary register</h2>
                  <p className="text-[11.5px] muted mt-0.5">Generated from approved attendance only · Sep 2026.</p>
                </div>
              </div>
              <Badge tone={flagged ? "bad" : "good"}>{flagged ? `${flagged} blocked` : "Ready to lock"}</Badge>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[180px] max-w-[320px]">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
                  <Input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search payroll…"
                    aria-label="Search payroll"
                    className="pl-9"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Payroll status filter">
                  {FILTERS.map((f) => {
                    const isActive = filter === f;
                    return (
                      <button
                        key={f}
                        type="button"
                        aria-label={`Show ${f} payroll rows`}
                        aria-pressed={isActive}
                        onClick={() => setFilter(f)}
                        className="h-7 px-2.5 rounded-full border text-[11px] font-medium transition-colors whitespace-nowrap"
                        style={isActive
                          ? {
                              color: "var(--kpi-violet)",
                              background: "color-mix(in srgb, var(--kpi-violet) 9%, transparent)",
                              borderColor: "color-mix(in srgb, var(--kpi-violet) 26%, transparent)",
                            }
                          : { color: "var(--muted)", background: "var(--card-elev)", borderColor: "var(--border)" }}
                      >
                        {f}
                      </button>
                    );
                  })}
                </div>
                <span className="ml-auto hidden sm:inline text-[10px] muted tabular-nums">{rows.length} lines</span>
              </div>

              <div className="mt-3 overflow-x-auto scroll-thin rounded-xl border max-w-full" style={{ borderColor: "var(--border)" }} role="region" aria-label="Payroll register" tabIndex={0}>
                <table className="w-full text-[12px] min-w-[760px]">
                  <caption className="sr-only">Salary register for September 2026</caption>
                  <thead>
                    <tr className="text-left text-[9px] uppercase tracking-[0.08em] muted" style={{ background: "var(--card-elev)" }}>
                      <th scope="col" className="py-2.5 px-3.5 font-semibold">Employee</th>
                      <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">Base</th>
                      <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">OT</th>
                      <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">Deductions</th>
                      <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">Payable</th>
                      <th scope="col" className="py-2.5 px-3.5 font-semibold">Status</th>
                      <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">Slip</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: "var(--border)" } as React.CSSProperties}>
                    {rows.map((r) => {
                      const isSelected = r.id === selected;
                      return (
                        <tr
                          key={r.id}
                          onClick={() => setSelected(r.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelected(r.id);
                            }
                          }}
                          tabIndex={0}
                          aria-current={isSelected ? "true" : undefined}
                          className="transition-colors cursor-pointer"
                          style={{
                            background: isSelected ? "color-mix(in srgb, var(--kpi-violet) 6%, var(--card))" : "var(--card)",
                            boxShadow: isSelected ? "inset 3px 0 0 var(--kpi-violet)" : undefined,
                          }}
                        >
                          <td className="py-2.5 px-3.5">
                            <span className="flex items-center gap-2.5 min-w-0">
                              <Avatar alt={r.name} size="sm" />
                              <span className="min-w-0">
                                <span className="font-bold block truncate">{r.name}</span>
                                <span className="block text-[9.5px] muted truncate">{r.role} · {r.id}</span>
                              </span>
                            </span>
                          </td>
                          <td className="py-2.5 px-3.5 text-right mono whitespace-nowrap tabular-nums">{inr(r.base)}</td>
                          <td className="py-2.5 px-3.5 text-right mono whitespace-nowrap tabular-nums">{r.ot ? inr(r.ot) : "—"}</td>
                          <td className="py-2.5 px-3.5 text-right mono whitespace-nowrap tabular-nums" style={{ color: r.ded ? "var(--kpi-rose)" : undefined }}>{r.ded ? `− ${inr(r.ded)}` : "—"}</td>
                          <td className="py-2.5 px-3.5 text-right mono font-bold whitespace-nowrap tabular-nums">{inr(netOf(r))}</td>
                          <td className="py-2.5 px-3.5">
                            <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                          </td>
                          <td className="py-2.5 px-3.5 text-right">
                            <button
                              type="button"
                              aria-label={`Preview payslip for ${r.name}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelected(r.id);
                                toast("Payslip preview", `${r.name} · Sep 2026`);
                              }}
                              className="w-8 h-8 rounded-lg grid place-items-center muted hover:text-[var(--text)] hover:bg-[var(--card-elev)] transition-colors"
                            >
                              <Eye size={15} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {rows.length === 0 ? (
                <div className="py-9 text-center">
                  <p className="text-[13px] font-semibold">No payroll lines match</p>
                  <p className="text-[11.5px] muted mt-1">Try a different filter or search.</p>
                </div>
              ) : null}

              <div className="mt-3 rounded-xl px-3 py-2.5 flex items-start gap-2.5 min-w-0" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                <ShieldCheck size={13} className="shrink-0 mt-0.5" style={{ color: "var(--kpi-violet)" }} />
                <p className="text-[10.5px] muted leading-relaxed break-words">
                  Locked payroll becomes read-only. Later corrections create a revision entry with reason and approver — never a silent edit.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4 sm:p-5 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Cost composition</p>
                <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">Where the run goes</h2>
                <p className="text-[11.5px] muted mt-0.5">Gross {inr(gross)} across 8 shown lines.</p>
              </div>
              <Badge tone="info">{takeHomePct}% take-home</Badge>
            </div>

            <div className="mt-3.5 grid grid-cols-1 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-4">
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.1em] muted">Gross composition</p>
                  <span className="mono text-[9.5px] muted">{inr(gross)}</span>
                </div>
                <div className="flex h-3 rounded-full overflow-hidden mt-1.5 border" style={{ background: "var(--card-elev)", borderColor: "var(--border)" }}>
                  {costRows.slice(0, 2).map((s) => (
                    <span key={s.label} className="block h-full" style={{ width: `${(s.value / gross) * 100}%`, background: s.tint }} title={`${s.label}: ${inr(s.value)}`} />
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2 mt-3.5">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.1em] muted">Net payable bridge</p>
                  <span className="mono text-[9.5px] muted">{inr(payable)}</span>
                </div>
                <div className="flex h-3 rounded-full overflow-hidden mt-1.5 border" style={{ background: "var(--card-elev)", borderColor: "var(--border)" }}>
                  <span className="block h-full" style={{ width: `${(payable / gross) * 100}%`, background: "var(--kpi-violet)" }} title={`Net payable: ${inr(payable)}`} />
                  <span className="block h-full" style={{ width: `${(dedTotal / gross) * 100}%`, background: "var(--kpi-rose)" }} title={`Deductions: ${inr(dedTotal)}`} />
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                  <span className="inline-flex items-center gap-1 text-[9px] muted"><span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--kpi-violet)" }} />Net payable</span>
                  <span className="inline-flex items-center gap-1 text-[9px] muted"><span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--kpi-rose)" }} />Deductions</span>
                </div>
              </div>

              <ul className="min-w-0 divide-y" style={{ borderColor: "var(--border)" } as React.CSSProperties}>
                {costRows.map((s) => (
                  <li key={s.label} className="flex items-center justify-between gap-2 py-2 first:pt-0">
                    <span className="flex items-center gap-2 min-w-0 text-[11px]">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: s.tint }} />
                      <span className="muted truncate">{s.label}</span>
                      <span className="text-[9px] muted tabular-nums shrink-0">{Math.round((s.value / gross) * 100)}%</span>
                    </span>
                    <span className="mono text-[11px] font-semibold tabular-nums shrink-0">{inr(s.value)}</span>
                  </li>
                ))}
                <li className="flex items-center justify-between gap-2 pt-2.5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.08em] muted">Net payable</span>
                  <span className="mono text-[13px] font-bold tabular-nums" style={{ color: "var(--kpi-violet)" }}>{inr(payable)}</span>
                </li>
              </ul>
            </div>
          </Card>
        </div>

        <div className="space-y-4 min-w-0">
          <Card className="p-4 sm:p-5 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg grid place-items-center shrink-0" style={{ color: "var(--kpi-violet)", background: "color-mix(in srgb, var(--kpi-violet) 9%, transparent)" }}>
                  <FileText size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Payslip preview</p>
                  <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">Document</h2>
                  <p className="text-[11px] muted mt-0.5 truncate">{active.name} · Sep 2026</p>
                </div>
              </div>
              <Badge tone={statusTone(active.status)}>{active.status}</Badge>
            </div>

            <div className="receipt p-4 mt-3 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em]">Tasty Trails</p>
                  <p className="text-[9px] muted mt-0.5">Restaurant 01 · Nashik</p>
                </div>
                <span className="text-[8px] font-bold uppercase tracking-[0.1em] border rounded px-1.5 py-0.5 shrink-0" style={{ borderColor: "color-mix(in srgb, var(--kpi-violet) 28%, var(--border))", color: "var(--kpi-violet)" }}>
                  Sep 2026
                </span>
              </div>
              <div className="border-t border-dashed my-3" style={{ borderColor: "var(--border)" }} />
              <p className="text-[8px] font-semibold uppercase tracking-[0.12em] muted">Employee</p>
              <p className="text-[14px] font-bold mt-0.5 break-words">{active.name}</p>
              <p className="text-[10px] muted break-words">{active.role} · {active.dept}</p>
              <p className="mono text-[9px] muted mt-0.5">{active.id} · Attendance locked 12 Oct</p>
              <div className="border-t border-dashed my-3" style={{ borderColor: "var(--border)" }} />
              <div className="space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="muted">Base pay</span>
                  <span className="mono font-semibold tabular-nums">{inr(active.base)}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="muted">Overtime</span>
                  <span className="mono font-semibold tabular-nums">+ {inr(active.ot)}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="muted">Deductions</span>
                  <span className="mono font-semibold tabular-nums" style={{ color: "var(--kpi-rose)" }}>− {inr(active.ded)}</span>
                </div>
              </div>
              <div className="border-t border-dashed my-3" style={{ borderColor: "var(--border)" }} />
              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[8px] font-semibold uppercase tracking-[0.12em] muted">Net payable</p>
                  <p className="text-[9px] muted mt-0.5">After attendance and leave</p>
                </div>
                <p className="display text-[18px] font-extrabold tabular-nums shrink-0">{inr(netOf(active))}</p>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[8.5px] muted">
                  <Landmark size={10} /> HDFC · **** 4412
                </span>
                <span className="text-[7.5px] font-bold uppercase tracking-[0.14em] px-1.5 py-0.5 rounded border" style={{ color: "var(--kpi-violet)", borderColor: "color-mix(in srgb, var(--kpi-violet) 28%, var(--border))" }}>
                  Preview
                </span>
              </div>
            </div>

            <Button size="sm" variant="secondary" className="w-full mt-3" onClick={() => toast("Payslip downloaded", `${active.name} · PDF (demo)`)}>
              <Download size={13.5} /> Download payslip
            </Button>
            <p className="text-[9px] muted mt-2 text-center leading-relaxed">Final PDF includes statutory earnings and deduction breakdown.</p>
          </Card>

          <Card className="p-4 sm:p-5 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Release controls</p>
                <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">Before owner lock</h2>
              </div>
              <Badge tone={checklistPct === 100 ? "good" : "warn"}>{checklistPct}%</Badge>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden mt-2.5" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
              <span className="block h-full rounded-full transition-all" style={{ width: `${checklistPct}%`, background: "linear-gradient(90deg, var(--kpi-violet), #db2777)" }} />
            </div>
            <ul className="mt-3 space-y-2.5">
              {checklist.map((c) => (
                <li key={c.label} className="flex items-start gap-2.5 min-w-0">
                  {c.done ? (
                    <CheckCircle2 size={14} className="shrink-0 mt-0.5" style={{ color: "var(--good)" }} />
                  ) : (
                    <CircleAlert size={14} className="shrink-0 mt-0.5" style={{ color: c.label === "Owner lock" ? "var(--faint)" : "var(--warn)" }} />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[11px] truncate ${c.done ? "muted" : "font-semibold"}`}>{c.label}</span>
                    <span className="block text-[9.5px] muted truncate">{c.meta}</span>
                  </span>
                  {c.label === "Owner lock" ? <LockKeyhole size={12} className="muted shrink-0 mt-0.5" /> : null}
                </li>
              ))}
            </ul>
            <div className="mt-3 pt-3 border-t" style={{ borderColor: "var(--border)" }}>
              <p className="text-[9.5px] muted leading-relaxed">
                Submit releases this run to the owner. After lock, revisions require a reason and approver.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

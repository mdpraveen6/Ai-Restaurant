"use client";

import { useState, type ReactNode } from "react";
import {
  Palmtree, CalendarDays, Check, X, Search, Plus, Clock3, Users,
  CalendarRange, CircleCheck, CircleX, Info, ChevronLeft, ChevronRight,
} from "lucide-react";
import { Card, Badge, Button, Input, Avatar } from "@/components/ui";
import { toast } from "@/components/toast";

type Leave = {
  id: string;
  who: string;
  role: string;
  type: string;
  from: string;
  to: string;
  days: number;
  balance: string;
  status: "Pending" | "Approved" | "Rejected";
  applied: string;
};

const INITIAL: Leave[] = [
  { id: "LV-089", who: "Ravi Jadhav", role: "Head Cook", type: "Sick", from: "14 Oct", to: "15 Oct", days: 2, balance: "6 left", status: "Pending", applied: "5h ago" },
  { id: "LV-090", who: "Amit Shinde", role: "Cashier", type: "Casual", from: "21 Oct", to: "22 Oct", days: 2, balance: "9 left", status: "Pending", applied: "4h ago" },
  { id: "LV-088", who: "Pooja Desai", role: "Steward", type: "Casual", from: "18 Oct", to: "18 Oct", days: 1, balance: "9 left", status: "Approved", applied: "1d ago" },
  { id: "LV-087", who: "Neha Kulkarni", role: "Accountant", type: "Earned", from: "13 Oct", to: "15 Oct", days: 3, balance: "11 left", status: "Approved", applied: "2d ago" },
  { id: "LV-086", who: "Vikas Pawar", role: "Cook", type: "Unpaid", from: "16 Oct", to: "16 Oct", days: 1, balance: "—", status: "Rejected", applied: "3d ago" },
  { id: "LV-085", who: "Sneha Thorat", role: "Steward", type: "Sick", from: "09 Oct", to: "09 Oct", days: 1, balance: "6 left", status: "Approved", applied: "5d ago" },
  { id: "LV-084", who: "Kiran More", role: "Storekeeper", type: "Casual", from: "05 Oct", to: "06 Oct", days: 2, balance: "9 left", status: "Approved", applied: "1w ago" },
  { id: "LV-083", who: "Sana Sheikh", role: "Host", type: "Earned", from: "01 Oct", to: "03 Oct", days: 3, balance: "11 left", status: "Approved", applied: "2w ago" },
];

const FILTERS = ["All", "Pending", "Approved", "Rejected"] as const;
type Filter = (typeof FILTERS)[number];
type Decision = "Approved" | "Rejected";

const TYPE_TINT: Record<string, string> = {
  Sick: "var(--kpi-rose)",
  Casual: "var(--kpi-teal)",
  Earned: "var(--kpi-indigo)",
  Unpaid: "var(--kpi-orange)",
};

const balances = [
  { type: "Sick", used: 4, total: 10, tint: "var(--kpi-rose)" },
  { type: "Casual", used: 3, total: 12, tint: "var(--kpi-teal)" },
  { type: "Earned", used: 4, total: 15, tint: "var(--kpi-indigo)" },
];

const away = [
  { name: "Neha Kulkarni", meta: "Sick · 13–15 Oct", days: "3 days", tone: "warn" },
  { name: "Pooja Desai", meta: "Casual · 18 Oct", days: "1 day", tone: "info" },
  { name: "Ravi Jadhav", meta: "Sick · 14–15 Oct", days: "2 days", tone: "warn" },
];

const MONTH_CELLS: (number | null)[] = [null, null, ...Array.from({ length: 31 }, (_, i) => i + 1), null, null];
const MONTH_ROWS = Array.from({ length: 5 }, (_, i) => MONTH_CELLS.slice(i * 7, i * 7 + 7));
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const statusTone = (s: string) => (s === "Approved" ? "good" : s === "Pending" ? "warn" : "bad");
const startDay = (s: string) => Number(s.match(/\d{1,2}/)?.[0] ?? "0");
const weekDayName = (day: number) => WEEKDAYS[(day + 1) % 7];

function LeavePill({
  active, onClick, label, children,
}: { active: boolean; onClick: () => void; label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className="h-7 px-2.5 rounded-full border text-[11px] font-medium transition-colors whitespace-nowrap"
      style={active
        ? {
            color: "var(--kpi-teal)",
            background: "color-mix(in srgb, var(--kpi-teal) 9%, transparent)",
            borderColor: "color-mix(in srgb, var(--kpi-teal) 26%, transparent)",
          }
        : { color: "var(--muted)", background: "var(--card-elev)", borderColor: "var(--border)" }}
    >
      {children}
    </button>
  );
}

function BalanceRing({ used, total, tint, label }: { used: number; total: number; tint: string; label: string }) {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const left = total - used;
  const pct = Math.round((left / total) * 100);
  return (
    <div className="flex flex-col items-center min-w-0" role="img" aria-label={`${label}: ${left} of ${total} days available`}>
      <div className="relative w-[68px] h-[68px]">
        <svg viewBox="0 0 68 68" className="w-full h-full -rotate-90" aria-hidden>
          <circle cx="34" cy="34" r={radius} fill="none" stroke="var(--border)" strokeWidth="6" />
          <circle
            cx="34"
            cy="34"
            r={radius}
            fill="none"
            stroke={tint}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - (pct / 100) * circumference}
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center text-[12.5px] font-extrabold tabular-nums">{pct}%</span>
      </div>
      <p className="text-[10.5px] font-bold mt-1 truncate max-w-full">{label}</p>
      <p className="text-[9.5px] muted tabular-nums">{left}/{total} left</p>
    </div>
  );
}

export default function LeavePage() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [decisions, setDecisions] = useState<Partial<Record<string, Decision>>>({});
  const [selectedDay, setSelectedDay] = useState(14);

  const statusOf = (r: Leave): Leave["status"] => decisions[r.id] ?? r.status;
  const rows = INITIAL.filter((r) => {
    const matchesQ = !q || `${r.id} ${r.who} ${r.role} ${r.type} ${statusOf(r)}`.toLowerCase().includes(q.toLowerCase());
    const matchesF = filter === "All" || statusOf(r) === filter;
    return matchesQ && matchesF;
  });

  const calendarLeaves = INITIAL.filter((r) => statusOf(r) !== "Rejected");
  const leavesOn = (day: number) => calendarLeaves.filter((r) => day >= startDay(r.from) && day <= startDay(r.to));
  const selectedLeaves = leavesOn(selectedDay);
  const pending = INITIAL.filter((r) => statusOf(r) === "Pending").length;
  const approved = INITIAL.filter((r) => statusOf(r) === "Approved").length;
  const availablePct = Math.round(((10 - 4) + (12 - 3) + (15 - 4)) / (10 + 12 + 15) * 100);
  const onLeaveToday = calendarLeaves.filter((r) => statusOf(r) === "Approved" && 14 >= startDay(r.from) && 14 <= startDay(r.to)).length;

  const decide = (r: Leave, decision: Decision) => {
    setDecisions((d) => ({ ...d, [r.id]: decision }));
    toast(`Leave ${decision.toLowerCase()}`, `${r.who} · ${r.from} → ${r.to}`);
  };

  return (
    <div className="space-y-4 fade-up min-w-0 max-w-full">
      <Card className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
          style={{ background: "linear-gradient(90deg, var(--kpi-teal), var(--kpi-blue))" }}
        />
        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex items-start gap-3.5 min-w-0">
              <span
                className="w-11 h-11 rounded-2xl grid place-items-center shrink-0"
                style={{
                  color: "var(--kpi-teal)",
                  background: "color-mix(in srgb, var(--kpi-teal) 9%, var(--card))",
                  border: "1px solid color-mix(in srgb, var(--kpi-teal) 20%, var(--border))",
                }}
              >
                <Palmtree size={20} strokeWidth={2.1} />
              </span>
              <div className="min-w-0">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] muted">People operations · Time off</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <h1 className="display text-[24px] sm:text-[28px] font-extrabold tracking-tight break-words">Leave calendar</h1>
                  <Badge tone={pending ? "warn" : "good"}>{pending} pending</Badge>
                  <Badge tone="good">{approved} approved</Badge>
                </div>
                <p className="text-[12.5px] muted mt-1.5 max-w-[68ch] break-words">
                  Balances linked to attendance and payroll — every approval flows straight through to the salary run.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <Button variant="secondary" onClick={() => toast("Leave calendar", "October 2026 (demo)")}>
                <CalendarRange size={14} /> Calendar
              </Button>
              <Button onClick={() => toast("Request drafted", "Leave request (demo)")}>
                <Plus size={14} /> New request
              </Button>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 rounded-xl border p-2.5 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => toast("September 2026", "Month navigation (demo)")}
                className="w-8 h-8 rounded-lg grid place-items-center muted hover:text-[var(--text)] hover:bg-[var(--card)] transition-colors"
              >
                <ChevronLeft size={15} />
              </button>
              <div className="px-2 min-w-0">
                <p className="text-[8.5px] font-semibold uppercase tracking-[0.14em] muted">Month view</p>
                <p className="display text-[15px] font-extrabold tracking-tight whitespace-nowrap">October 2026</p>
              </div>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => toast("November 2026", "Month navigation (demo)")}
                className="w-8 h-8 rounded-lg grid place-items-center muted hover:text-[var(--text)] hover:bg-[var(--card)] transition-colors"
              >
                <ChevronRight size={15} />
              </button>
              <button
                type="button"
                onClick={() => setSelectedDay(14)}
                className="ml-1 h-7 px-2 rounded-md text-[10px] font-semibold muted hover:text-[var(--text)] hover:bg-[var(--card)] transition-colors"
              >
                Today
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-[10px]">
                <Clock3 size={12} style={{ color: "var(--kpi-orange)" }} />
                <span className="muted">Pending</span>
                <span className="font-bold tabular-nums">{pending}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px]">
                <Palmtree size={12} style={{ color: "var(--kpi-rose)" }} />
                <span className="muted">On leave today</span>
                <span className="font-bold tabular-nums">{onLeaveToday}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px]">
                <CircleCheck size={12} style={{ color: "var(--kpi-teal)" }} />
                <span className="muted">Approved</span>
                <span className="font-bold tabular-nums">{approved}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px]">
                <Users size={12} style={{ color: "var(--kpi-indigo)" }} />
                <span className="muted">Pool left</span>
                <span className="font-bold tabular-nums">{availablePct}%</span>
              </span>
            </div>
          </div>
        </div>
      </Card>
      <Card className="min-w-0 overflow-hidden">
        <div className="p-4 sm:p-5 border-b flex flex-wrap items-start justify-between gap-2" style={{ borderColor: "var(--border)" }}>
          <div className="min-w-0">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Team calendar</p>
            <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">October 2026</h2>
            <p className="text-[11.5px] muted mt-0.5">Approved and pending leave spans, by day.</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {Object.entries(TYPE_TINT).map(([type, tint]) => (
              <span key={type} className="inline-flex items-center gap-1.5 text-[9.5px] muted">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: tint }} />
                {type}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5 text-[9.5px] muted">
              <span className="w-3.5 h-2 rounded-sm border border-dashed" style={{ borderColor: "var(--muted)" }} />
              Pending
            </span>
          </div>
        </div>

        <div className="p-3 sm:p-4 overflow-x-auto scroll-thin" role="region" aria-label="Leave calendar" tabIndex={0}>
          <table className="w-full min-w-[780px]">
            <caption className="sr-only">Leave calendar for October 2026</caption>
            <thead>
              <tr>
                {WEEKDAYS.map((d) => (
                  <th key={d} scope="col" className="px-2 pb-2 text-left text-[9px] font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--faint)" }}>
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MONTH_ROWS.map((week, wi) => (
                <tr key={wi}>
                  {week.map((day, di) => {
                    if (day === null) {
                      return (
                        <td key={`blank-${wi}-${di}`} className="p-0.5 align-top" aria-hidden>
                          <div className="min-h-[96px] rounded-lg" style={{ background: "color-mix(in srgb, var(--muted) 2%, transparent)" }} />
                        </td>
                      );
                    }
                    const leaves = leavesOn(day);
                    const isSelected = selectedDay === day;
                    const isToday = day === 14;
                    const weekend = di >= 5;
                    return (
                      <td key={day} className="p-0.5 align-top">
                        <button
                          type="button"
                          onClick={() => setSelectedDay(day)}
                          aria-pressed={isSelected}
                          aria-label={`${weekDayName(day)} ${day} October, ${leaves.length} on leave`}
                          className="relative w-full min-h-[96px] rounded-lg border p-1.5 text-left transition-colors hover:bg-[var(--card-elev)]"
                          style={{
                            borderColor: isSelected ? "color-mix(in srgb, var(--kpi-teal) 46%, var(--border))" : "var(--border)",
                            background: isSelected
                              ? "color-mix(in srgb, var(--kpi-teal) 7%, var(--card))"
                              : weekend
                                ? "color-mix(in srgb, var(--muted) 3%, var(--card))"
                                : "var(--card)",
                          }}
                        >
                          <span className="flex items-center justify-between gap-1">
                            <span
                              className="w-6 h-6 rounded-md grid place-items-center text-[11px] font-bold tabular-nums"
                              style={isToday ? { background: "#0f766e", color: "#fff" } : isSelected ? { color: "var(--kpi-teal)" } : undefined}
                            >
                              {day}
                            </span>
                            {isToday ? (
                              <span className="text-[8px] font-semibold uppercase tracking-[0.1em]" style={{ color: "var(--kpi-teal)" }}>Today</span>
                            ) : leaves.length ? (
                              <span className="text-[9px] font-semibold tabular-nums muted">{leaves.length}</span>
                            ) : null}
                          </span>
                          <span className="mt-1.5 flex flex-col gap-1 min-w-0">
                            {leaves.slice(0, 2).map((r) => {
                              const status = statusOf(r);
                              const tint = TYPE_TINT[r.type] ?? "var(--brand)";
                              return (
                                <span
                                  key={r.id}
                                  title={`${r.who} · ${r.type} · ${r.from}–${r.to}`}
                                  className="flex items-center gap-1 rounded-md px-1 py-0.5 text-[9px] font-semibold min-w-0"
                                  style={{
                                    color: tint,
                                    background: `color-mix(in srgb, ${tint} 11%, transparent)`,
                                    border: `1px ${status === "Pending" ? "dashed" : "solid"} color-mix(in srgb, ${tint} 26%, transparent)`,
                                  }}
                                >
                                  <span className="w-1 h-1 rounded-full shrink-0" style={{ background: tint }} />
                                  <span className="truncate">{r.who.split(" ")[0]}</span>
                                  {status === "Pending" ? <span className="ml-auto shrink-0 text-[8px] uppercase tracking-[0.06em]">P</span> : null}
                                </span>
                              );
                            })}
                            {leaves.length > 2 ? <span className="text-[8.5px] muted">+{leaves.length - 2} more</span> : null}
                          </span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t p-3 sm:p-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 min-w-0" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
          <span className="text-[9px] font-semibold uppercase tracking-[0.12em] muted shrink-0">Selected</span>
          <span className="text-[11px] font-bold shrink-0">{weekDayName(selectedDay)} {selectedDay} Oct</span>
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {selectedLeaves.length ? selectedLeaves.map((r) => {
              const tint = TYPE_TINT[r.type] ?? "var(--brand)";
              const status = statusOf(r);
              return (
                <span
                  key={r.id}
                  className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9.5px] font-medium min-w-0"
                  style={{
                    color: tint,
                    background: `color-mix(in srgb, ${tint} 8%, var(--card))`,
                    borderColor: `color-mix(in srgb, ${tint} 22%, var(--border))`,
                  }}
                >
                  <span className="w-1 h-1 rounded-full shrink-0" style={{ background: tint }} />
                  <span className="font-bold truncate">{r.who}</span>
                  <span className="muted truncate">{r.type} · {status}</span>
                </span>
              );
            }) : <span className="text-[10.5px] muted">No leave scheduled.</span>}
          </div>
        </div>
      </Card>
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)_minmax(0,0.85fr)] gap-4 items-start">
        <Card className="p-4 sm:p-5 lg:col-span-2 xl:col-span-1 min-w-0">
          <div className="flex items-start gap-2.5">
            <span className="w-8 h-8 rounded-lg grid place-items-center shrink-0" style={{ color: "var(--kpi-teal)", background: "color-mix(in srgb, var(--kpi-teal) 9%, transparent)" }}>
              <CalendarDays size={15} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Request inbox</p>
                  <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">Requests</h2>
                </div>
                <Badge tone={pending ? "warn" : "good"}>{pending ? `${pending} awaiting` : "Queue clear"}</Badge>
              </div>
              <p className="text-[11.5px] muted mt-0.5">Approved leave syncs to payroll automatically.</p>
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px] max-w-[280px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search requests…"
                aria-label="Search leave requests"
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Leave status filter">
              {FILTERS.map((f) => (
                <LeavePill key={f} active={filter === f} onClick={() => setFilter(f)} label={`Show ${f} leave requests`}>{f}</LeavePill>
              ))}
            </div>
          </div>

          <div className="mt-3 rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
            <ul className="max-h-[430px] overflow-y-auto scroll-thin" aria-label="Leave requests">
              {rows.map((r) => {
                const status = statusOf(r);
                const tint = TYPE_TINT[r.type] ?? "var(--brand)";
                return (
                  <li key={r.id} className="p-3 border-b last:border-b-0" style={{ borderColor: "var(--border)" }}>
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Avatar alt={r.who} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="text-[12px] font-bold truncate">{r.who}</p>
                          <Badge tone={statusTone(status)}>{status}</Badge>
                        </div>
                        <p className="text-[10px] muted truncate mt-0.5">{r.role} · applied {r.applied} · {r.id}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[9.5px] muted">
                          <span className="inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full" style={{ background: tint }} />
                            {r.type}
                          </span>
                          <span className="mono">{r.from} → {r.to}</span>
                          <span>{r.days} day{r.days > 1 ? "s" : ""}</span>
                          <span>{r.balance}</span>
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5">
                        {status === "Pending" ? (
                          <>
                            <button
                              type="button"
                              aria-label={`Approve leave for ${r.who}`}
                              onClick={() => decide(r, "Approved")}
                              className="w-7 h-7 rounded-lg grid place-items-center transition-colors"
                              style={{ background: "var(--good-bg)", color: "var(--good)" }}
                            >
                              <Check size={13} strokeWidth={2.5} />
                            </button>
                            <button
                              type="button"
                              aria-label={`Reject leave for ${r.who}`}
                              onClick={() => decide(r, "Rejected")}
                              className="w-7 h-7 rounded-lg grid place-items-center transition-colors"
                              style={{ background: "var(--bad-bg)", color: "var(--bad)" }}
                            >
                              <X size={13} strokeWidth={2.5} />
                            </button>
                          </>
                        ) : status === "Approved" ? (
                          <CircleCheck size={15} className="muted" />
                        ) : (
                          <CircleX size={15} className="muted" />
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            {rows.length === 0 ? (
              <div className="py-9 text-center px-3">
                <p className="text-[13px] font-semibold">No requests match</p>
                <p className="text-[11.5px] muted mt-1">Try a different filter or search.</p>
              </div>
            ) : null}
          </div>

          <div className="mt-3 rounded-xl px-3 py-2.5 flex items-start gap-2.5 min-w-0" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
            <Info size={13} className="shrink-0 mt-0.5" style={{ color: "var(--kpi-teal)" }} />
            <p className="text-[10.5px] muted leading-relaxed break-words">
              Sick leave under 2 days routes to the manager; earned leave above 3 days routes to the owner. No self-approval.
            </p>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Leave pool</p>
              <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">Balance rings</h2>
              <p className="text-[11.5px] muted mt-0.5">Company-wide availability.</p>
            </div>
            <Badge tone="info">{availablePct}% left</Badge>
          </div>
          <div className="mt-3.5 flex items-start justify-around gap-2">
            {balances.map((b) => <BalanceRing key={b.type} used={b.used} total={b.total} tint={b.tint} label={b.type} />)}
          </div>
          <div className="mt-4 pt-3 border-t" style={{ borderColor: "var(--border)" }}>
            <p className="text-[10.5px] muted leading-relaxed">
              <span className="font-bold text-[var(--text)] tabular-nums">{balances.reduce((s, b) => s + b.total - b.used, 0)} of {balances.reduce((s, b) => s + b.total, 0)} days</span> still available across sick, casual and earned leave.
            </p>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Cover watch</p>
              <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">Who&apos;s away</h2>
              <p className="text-[11.5px] muted mt-0.5">Upcoming approved leave.</p>
            </div>
            <Badge tone="warn">{away.length}</Badge>
          </div>
          <ul className="mt-3 space-y-3">
            {away.map((a) => (
              <li key={a.name} className="flex items-center gap-2.5 min-w-0">
                <Avatar alt={a.name} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[11.5px] font-bold truncate">{a.name}</span>
                  <span className="block text-[9.5px] muted truncate">{a.meta}</span>
                </span>
                <Badge tone={a.tone}>{a.days}</Badge>
              </li>
            ))}
          </ul>
          <div className="mt-4 pt-3 border-t" style={{ borderColor: "var(--border)" }}>
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] muted">Policy guardrails</p>
            <ul className="mt-2 space-y-1.5 text-[10px] muted">
              <li className="flex items-start gap-1.5"><span className="w-1 h-1 rounded-full mt-1.5 shrink-0" style={{ background: "var(--kpi-teal)" }} />Casual leave needs 2 days notice.</li>
              <li className="flex items-start gap-1.5"><span className="w-1 h-1 rounded-full mt-1.5 shrink-0" style={{ background: "var(--kpi-teal)" }} />Same-day sick leave needs a manager note.</li>
              <li className="flex items-start gap-1.5"><span className="w-1 h-1 rounded-full mt-1.5 shrink-0" style={{ background: "var(--kpi-teal)" }} />Max 2 people per section away at once.</li>
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { useState, type ReactNode } from "react";
import {
  CalendarClock, UserCheck, Clock3, Timer, Search, Wrench, Fingerprint,
  ChevronRight, ChevronLeft, AlarmClock, CheckCircle2, CircleAlert, Zap,
} from "lucide-react";
import { employees } from "@/mocks/data";
import { Card, Badge, Button, Input, Avatar } from "@/components/ui";
import { toast } from "@/components/toast";

type Att = {
  id: string;
  name: string;
  role: string;
  shift: string;
  inTime: string;
  late: string;
  ot: string;
  status: "Present" | "On leave" | "Scheduled" | "Missing OUT";
};

const ATT: Att[] = [
  ...employees.map((e, i) => ({
    id: `ATT-${100 + i}`,
    name: e.name,
    role: e.role,
    shift: e.shift,
    inTime: e.inTime,
    late: e.late,
    ot: e.late === "—" ? "—" : "—",
    status: e.status,
  })),
  { id: "ATT-108", name: "Rohit Salunke", role: "Waiter", shift: "11a–8p", inTime: "11:02a", late: "—", ot: "—", status: "Missing OUT" },
  { id: "ATT-109", name: "Sana Sheikh", role: "Host", shift: "11a–8p", inTime: "11:18a", late: "—", ot: "1.5h", status: "Present" },
];

const FILTERS = ["All", "Present", "Late", "Missing OUT", "Away"] as const;
type Filter = (typeof FILTERS)[number];

const SHIFTS = [
  { name: "Opening", window: "8:00a – 4:00p", start: 8, end: 16, in: 8, total: 9, lead: "Ravi Jadhav", tint: "var(--kpi-teal)" },
  { name: "Peak", window: "11:00a – 8:00p", start: 11, end: 20, in: 12, total: 14, lead: "Suresh Patil", tint: "var(--kpi-blue)" },
  { name: "Closing", window: "4:00p – 12:00a", start: 16, end: 24, in: 6, total: 7, lead: "Vikas Pawar", tint: "var(--kpi-orange)" },
];

const OT = [
  { id: "OT-201", name: "Ravi Jadhav", hrs: "2.5h", reason: "Banquet prep" },
  { id: "OT-202", name: "Kiran More", hrs: "1.5h", reason: "GRN backlog" },
  { id: "OT-203", name: "Sneha Thorat", hrs: "2.0h", reason: "Closing cover" },
];

const WEEK = [
  { day: "Mon", date: 13, present: 24, total: 27 },
  { day: "Tue", date: 14, present: 24, total: 27 },
  { day: "Wed", date: 15, present: 23, total: 27 },
  { day: "Thu", date: 16, present: 25, total: 27 },
  { day: "Fri", date: 17, present: 24, total: 27 },
  { day: "Sat", date: 18, present: 26, total: 27 },
  { day: "Sun", date: 19, present: 22, total: 27 },
];

const statusTone = (s: string) =>
  s === "Present" ? "good" : s === "Missing OUT" ? "bad" : s === "On leave" ? "warn" : "info";

const statusColor = (s: string) =>
  s === "Present" ? "var(--good)" : s === "Missing OUT" ? "var(--bad)" : s === "On leave" ? "var(--warn)" : "var(--info)";

const minutesOf = (t: string) => {
  if (t === "—") return 24 * 60 + 1;
  const match = t.match(/^(\d{1,2}):(\d{2})([ap])$/i);
  if (!match) return 24 * 60;
  let hours = Number(match[1]) % 12;
  if (match[3].toLowerCase() === "p") hours += 12;
  return hours * 60 + Number(match[2]);
};

const shiftEnd = (shift: string) => {
  const end = shift.split("–")[1] ?? "";
  const match = end.match(/^(\d{1,2})([ap])$/);
  return match ? `${match[1]}:00${match[2]}` : end || "—";
};

const sourceOf = (r: Att, corrected: boolean) => {
  if (corrected) return "Manager correction · audited";
  if (r.inTime === "—") return "No punch captured";
  return "Biometric · main door";
};

function PunchPill({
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
            color: "var(--kpi-blue)",
            background: "color-mix(in srgb, var(--kpi-blue) 9%, transparent)",
            borderColor: "color-mix(in srgb, var(--kpi-blue) 26%, transparent)",
          }
        : { color: "var(--muted)", background: "var(--card-elev)", borderColor: "var(--border)" }}
    >
      {children}
    </button>
  );
}

export default function AttendancePage() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [fixed, setFixed] = useState<string[]>([]);
  const [otApproved, setOtApproved] = useState<string[]>([]);
  const [selectedDay, setSelectedDay] = useState(14);

  const rows = ATT.filter((r) => {
    const matchesQ = !q || `${r.name} ${r.role} ${r.shift} ${r.status}`.toLowerCase().includes(q.toLowerCase());
    const matchesF =
      filter === "All" ? true
        : filter === "Late" ? r.late !== "—"
          : filter === "Away" ? r.status === "On leave" || r.status === "Scheduled"
            : r.status === filter;
    return matchesQ && matchesF;
  });

  const sortedRows = [...rows].sort((a, b) => minutesOf(a.inTime) - minutesOf(b.inTime) || a.name.localeCompare(b.name));
  const missing = ATT.filter((r) => r.status === "Missing OUT" && !fixed.includes(r.id));
  const late = ATT.filter((r) => r.late !== "—").length;
  const openMissing = missing.length;

  const stats = [
    { label: "Present", value: "24", sub: "of 27 scheduled", icon: <UserCheck size={14} />, tint: "var(--kpi-teal)" },
    { label: "Late arrivals", value: String(late), sub: "10-minute grace", icon: <AlarmClock size={14} />, tint: "var(--kpi-orange)" },
    { label: "Missing OUT", value: String(openMissing), sub: openMissing ? "needs same-day fix" : "all clear", icon: <CircleAlert size={14} />, tint: "var(--kpi-rose)" },
    { label: "Overtime", value: "11.5h", sub: "₹2,840 impact", icon: <Timer size={14} />, tint: "var(--kpi-indigo)" },
  ];

  const fixPunch = (id: string, name: string) => {
    setFixed((f) => [...f, id]);
    toast("Punch corrected", `${name} · OUT set to shift end`);
  };

  return (
    <div className="space-y-4 fade-up min-w-0 max-w-full">
      <Card className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
          style={{ background: "linear-gradient(90deg, var(--kpi-blue), var(--kpi-indigo))" }}
        />
        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex items-start gap-3.5 min-w-0">
              <span
                className="w-11 h-11 rounded-2xl grid place-items-center shrink-0"
                style={{
                  color: "var(--kpi-blue)",
                  background: "color-mix(in srgb, var(--kpi-blue) 9%, var(--card))",
                  border: "1px solid color-mix(in srgb, var(--kpi-blue) 20%, var(--border))",
                }}
              >
                <Fingerprint size={20} strokeWidth={2.1} />
              </span>
              <div className="min-w-0">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] muted">Workforce operations · Time clock</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <h1 className="display text-[24px] sm:text-[28px] font-extrabold tracking-tight break-words">Time clock</h1>
                  <Badge tone={openMissing ? "bad" : "good"}>{openMissing ? `${openMissing} missing OUT` : "All punches clear"}</Badge>
                  <Badge tone="warn">{late} late</Badge>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold"
                    style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
                  >
                    <span className="live-dot" aria-hidden />
                    <span className="mono">4:37p IST</span>
                  </span>
                </div>
                <p className="text-[12.5px] muted mt-1.5 max-w-[68ch] break-words">
                  Scheduled vs actual — live punches, late marks, overtime and missed clock-outs in one console.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <Button variant="secondary" onClick={() => toast("Correction raised", "Missing punch sent to manager (demo)")}>
                <Wrench size={14} /> Correct punch
              </Button>
              <Button onClick={() => toast("Attendance marked", "Evening shift (demo)")}>
                <UserCheck size={14} /> Mark attendance
              </Button>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-px overflow-hidden rounded-xl border" style={{ background: "var(--border)", borderColor: "var(--border)" }}>
            {stats.map((s) => (
              <div key={s.label} className="p-3 min-w-0" style={{ background: "var(--card)" }}>
                <dt className="flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] muted">
                  <span style={{ color: s.tint }}>{s.icon}</span>
                  <span className="truncate">{s.label}</span>
                </dt>
                <dd className="display text-[20px] font-extrabold tabular-nums leading-none mt-1.5">{s.value}</dd>
                <p className="text-[10.5px] muted mt-1 truncate">{s.sub}</p>
              </div>
            ))}
          </dl>
        </div>

        <div className="border-t" style={{ borderColor: "var(--border)" }}>
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 pt-3.5 pb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <CalendarClock size={13} className="shrink-0" style={{ color: "var(--kpi-blue)" }} />
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted truncate">Week 42 · 13–19 October 2026</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous week"
                onClick={() => toast("Previous week", "Week 41 · demo calendar")}
                className="w-7 h-7 rounded-md grid place-items-center muted hover:text-[var(--text)] hover:bg-[var(--card-elev)] transition-colors"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                onClick={() => setSelectedDay(14)}
                className="h-7 px-2 rounded-md text-[10.5px] font-semibold muted hover:text-[var(--text)] hover:bg-[var(--card-elev)] transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                aria-label="Next week"
                onClick={() => toast("Next week", "Week 43 · demo calendar")}
                className="w-7 h-7 rounded-md grid place-items-center muted hover:text-[var(--text)] hover:bg-[var(--card-elev)] transition-colors"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
          <div className="px-3 sm:px-4 pb-4 overflow-x-auto scroll-thin" role="region" aria-label="Week view" tabIndex={0}>
            <div className="grid grid-cols-7 gap-1.5 min-w-[580px]">
              {WEEK.map((d) => {
                const isActive = selectedDay === d.date;
                const isToday = d.date === 14;
                return (
                  <button
                    key={d.date}
                    type="button"
                    aria-label={`${d.day} ${d.date} October${isToday ? ", today" : ""}, ${d.present} of ${d.total} present`}
                    aria-pressed={isActive}
                    onClick={() => setSelectedDay(d.date)}
                    className="relative rounded-xl border px-2.5 py-2 text-left transition-colors hover:bg-[var(--card-elev)]"
                    style={isActive
                      ? {
                          background: "color-mix(in srgb, var(--kpi-blue) 8%, var(--card))",
                          borderColor: "color-mix(in srgb, var(--kpi-blue) 30%, var(--border))",
                        }
                      : { background: "var(--card)", borderColor: "var(--border)" }}
                  >
                    <span className="flex items-center justify-between gap-1">
                      <span className="text-[8.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: isActive ? "var(--kpi-blue)" : "var(--faint)" }}>{d.day}</span>
                      {isToday ? <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--kpi-blue)" }} aria-hidden /> : null}
                    </span>
                    <span className="display block text-[17px] font-extrabold leading-none mt-1 tabular-nums">{d.date}</span>
                    <span className="block text-[9px] muted mt-1 tabular-nums">{d.present}/{d.total} in</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Card>
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Shift coverage</p>
            <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">Coverage tracks</h2>
            <p className="text-[11.5px] muted mt-0.5">8:00a → 12:00a · clocked in vs scheduled.</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="good">88% staffed</Badge>
            <span className="mono text-[10px] muted tabular-nums">26 / 30</span>
          </div>
        </div>
        <div className="mt-3.5 grid grid-cols-1 lg:grid-cols-3 gap-3">
          {SHIFTS.map((s) => {
            const left = ((s.start - 8) / 16) * 100;
            const width = ((s.end - s.start) / 16) * 100;
            return (
              <div key={s.name} className="rounded-xl border p-3.5 min-w-0" style={{ background: "var(--card-elev)", borderColor: "var(--border)" }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-bold truncate">{s.name}</p>
                    <p className="mono text-[10px] muted mt-0.5">{s.window}</p>
                  </div>
                  <Badge tone={s.in === s.total ? "good" : "info"}>{s.in}/{s.total}</Badge>
                </div>
                <div className="relative mt-3 h-2.5 rounded-full overflow-hidden" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
                  <span
                    className="absolute inset-y-0 rounded-full"
                    style={{
                      left: `${left}%`,
                      width: `${width}%`,
                      background: `linear-gradient(90deg, ${s.tint}, color-mix(in srgb, ${s.tint} 42%, transparent))`,
                    }}
                  />
                </div>
                <div className="mt-1 flex justify-between text-[8px] mono muted">
                  <span>8a</span><span>12p</span><span>4p</span><span>8p</span><span>12a</span>
                </div>
                <p className="text-[9.5px] muted mt-1 truncate">Lead · {s.lead}</p>
              </div>
            );
          })}
        </div>
      </Card>
      <Card className="min-w-0 overflow-hidden">
        <div className="p-4 sm:p-5 border-b flex flex-wrap items-start justify-between gap-2" style={{ borderColor: "var(--border)" }}>
          <div className="min-w-0">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Live punch feed</p>
            <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">Punch timeline</h2>
            <p className="text-[11.5px] muted mt-0.5">Biometric and manual punches · corrections are audited.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold"
              style={{ background: "var(--good-bg)", border: "1px solid color-mix(in srgb, var(--good) 20%, transparent)", color: "var(--good)" }}
            >
              <span className="live-dot" aria-hidden /> Live
            </span>
            <Badge tone={openMissing ? "warn" : "good"}>{openMissing ? `${openMissing} exceptions` : "All clear"}</Badge>
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[190px] max-w-[320px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search punches, role, status…"
                aria-label="Search attendance"
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Attendance filter">
              {FILTERS.map((f) => (
                <PunchPill key={f} active={filter === f} onClick={() => setFilter(f)} label={`Show ${f} attendance`}>{f}</PunchPill>
              ))}
            </div>
            <span className="ml-auto hidden sm:inline text-[10px] muted tabular-nums">{sortedRows.length} records</span>
          </div>

          <div className="mt-3 rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
            <div className="max-h-[520px] overflow-y-auto scroll-thin">
              <ul aria-label="Punch timeline">
                {sortedRows.map((r) => {
                  const corrected = fixed.includes(r.id);
                  const shownStatus = corrected ? "Present" : r.status;
                  const offShift = r.status === "On leave" || r.status === "Scheduled";
                  return (
                    <li
                      key={r.id}
                      className="relative grid grid-cols-[52px_16px_minmax(0,1fr)] sm:grid-cols-[64px_18px_minmax(0,1fr)] gap-2 sm:gap-3 px-3 sm:px-4 py-3 border-b last:border-b-0"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <div className="text-right pt-0.5">
                        <p className="mono text-[11.5px] sm:text-[12px] font-semibold tabular-nums">{r.inTime === "—" ? "—" : r.inTime}</p>
                        <p className="text-[8px] uppercase tracking-[0.1em] muted mt-0.5">{r.inTime === "—" ? "No IN" : "In"}</p>
                      </div>
                      <div className="relative flex justify-center" aria-hidden>
                        <span className="absolute -top-3 -bottom-3 w-px" style={{ background: "var(--border)" }} />
                        <span
                          className="relative mt-1.5 w-2.5 h-2.5 rounded-full"
                          style={{ background: statusColor(shownStatus), boxShadow: "0 0 0 4px var(--card)" }}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Avatar alt={r.name} size="sm" />
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-bold truncate">{r.name}</p>
                              <p className="text-[10px] muted truncate">{r.role} · Scheduled {r.shift}</p>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            {r.late !== "—" ? <Badge tone="warn">+{r.late}</Badge> : null}
                            <Badge tone={statusTone(shownStatus)}>{corrected ? "Corrected" : r.status}</Badge>
                          </div>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9.5px] muted">
                          <span className="inline-flex items-center gap-1"><Clock3 size={10} />{sourceOf(r, corrected)}</span>
                          {offShift ? (
                            <span>No punch expected</span>
                          ) : (
                            <span>OUT due {shiftEnd(r.shift)}</span>
                          )}
                          {r.ot !== "—" ? <span className="mono">OT {r.ot}</span> : null}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            {sortedRows.length === 0 ? (
              <div className="py-10 text-center px-4">
                <p className="text-[13.5px] font-semibold">No punch records match</p>
                <p className="text-[12px] muted mt-1">Try a different search or filter.</p>
              </div>
            ) : null}
          </div>

          <div className="mt-3.5 rounded-xl px-3 py-2.5 flex items-start gap-2.5 min-w-0" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
            <Zap size={13} className="shrink-0 mt-0.5" style={{ color: "var(--kpi-blue)" }} />
            <p className="text-[11px] muted leading-relaxed break-words">
              Approved attendance is the only source for payroll. A missing punch blocks the salary line until a manager corrects it.
            </p>
          </div>
        </div>
      </Card>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,0.8fr)] gap-4 items-start">
        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Exceptions queue</p>
              <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">Missing clock-outs</h2>
              <p className="text-[11.5px] muted mt-0.5">Same-day fixes keep payroll unblocked.</p>
            </div>
            <Badge tone={missing.length ? "bad" : "good"}>{missing.length}</Badge>
          </div>
          {missing.length ? (
            <ul className="mt-3 space-y-2.5">
              {missing.map((m) => (
                <li key={m.id} className="rounded-xl border p-3 min-w-0" style={{ background: "var(--card-elev)", borderColor: "var(--border)" }}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar alt={m.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] font-bold truncate">{m.name}</p>
                      <p className="text-[10px] muted truncate">{m.role} · IN {m.inTime} · no OUT</p>
                    </div>
                    <Badge tone="bad">Exception</Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 min-w-0">
                    <p className="text-[9.5px] muted truncate">Shift ends {shiftEnd(m.shift)} · auto-fix needs approval</p>
                    <Button size="sm" variant="secondary" className="shrink-0" onClick={() => fixPunch(m.id, m.name)}>
                      Fix <ChevronRight size={13} />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-7 text-center">
              <CheckCircle2 size={22} className="mx-auto" style={{ color: "var(--good)" }} />
              <p className="text-[13px] font-semibold mt-2">All punches complete</p>
              <p className="text-[11.5px] muted mt-0.5">Nothing is waiting for correction.</p>
            </div>
          )}
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Overtime approvals</p>
              <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">Manager sign-off</h2>
              <p className="text-[11.5px] muted mt-0.5">6.0h waiting · 3 requests.</p>
            </div>
            <Badge tone="info">{OT.length - otApproved.length} open</Badge>
          </div>
          <ul className="mt-3 space-y-2.5">
            {OT.map((o) => {
              const done = otApproved.includes(o.id);
              return (
                <li key={o.id} className="rounded-xl border p-2.5 min-w-0" style={{ background: "var(--card-elev)", borderColor: "var(--border)" }}>
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11.5px] font-bold truncate">{o.name}</span>
                      <span className="block text-[9.5px] muted truncate">{o.reason} · {o.id}</span>
                    </span>
                    <span className="mono text-[11.5px] font-semibold shrink-0">{o.hrs}</span>
                    <Button
                      size="sm"
                      variant={done ? "secondary" : "primary"}
                      disabled={done}
                      className="shrink-0"
                      onClick={() => {
                        setOtApproved((a) => [...a, o.id]);
                        toast("Overtime approved", `${o.name} · ${o.hrs}`);
                      }}
                    >
                      {done ? <CheckCircle2 size={13} /> : "Approve"}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="min-w-0">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Shift rules</p>
            <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">Applied automatically</h2>
          </div>
          <ul className="mt-3 space-y-2.5 text-[11px] muted">
            <li className="flex items-start gap-2">
              <Clock3 size={13} className="mt-0.5 shrink-0" style={{ color: "var(--kpi-blue)" }} />
              <span className="break-words">10-minute grace, then a late mark.</span>
            </li>
            <li className="flex items-start gap-2">
              <Timer size={13} className="mt-0.5 shrink-0" style={{ color: "var(--kpi-blue)" }} />
              <span className="break-words">Overtime counts only after manager approval.</span>
            </li>
            <li className="flex items-start gap-2">
              <CalendarClock size={13} className="mt-0.5 shrink-0" style={{ color: "var(--kpi-blue)" }} />
              <span className="break-words">Weekly off rotates by section.</span>
            </li>
          </ul>
          <div className="mt-3 pt-3 border-t" style={{ borderColor: "var(--border)" }}>
            <p className="text-[9.5px] muted leading-relaxed">
              Biometric is the source of truth. Manual punches require a reason and manager approval.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

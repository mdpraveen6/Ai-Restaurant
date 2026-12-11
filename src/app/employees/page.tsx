"use client";

import { useState, type ReactNode } from "react";
import {
  Users, UserCheck, UserX, Clock3, Search, Plus, Mail, ShieldCheck,
  ArrowUpRight, CalendarClock, MapPin, Phone,
  SlidersHorizontal, X, CircleAlert, CheckCircle2,
} from "lucide-react";
import { employees } from "@/mocks/data";
import { Card, Badge, Button, Input, Avatar } from "@/components/ui";
import { toast } from "@/components/toast";

type Staff = {
  id: string;
  name: string;
  role: string;
  dept: string;
  shift: string;
  inTime: string;
  late: string;
  status: string;
  tenure: string;
};

type AvailabilityState = "shift" | "off" | "leave";

const DEPT_OF: Record<string, string> = {
  Manager: "Management",
  "Head Cook": "Kitchen",
  Cashier: "Front of house",
  Steward: "Front of house",
  Storekeeper: "Stores",
  Accountant: "Accounts",
  Cook: "Kitchen",
};

const TENURE = ["3y 2m", "5y 1m", "1y 8m", "2y 4m", "4y 0m", "2y 9m", "7m", "1y 2m"];
const PHONES = [
  "+91 98220 41102", "+91 98230 55118", "+91 90280 77431",
  "+91 94220 11876", "+91 97300 66241", "+91 98220 90355",
];

const STAFF: Staff[] = employees.map((e, i) => ({
  id: `EMP-${String(i + 1).padStart(3, "0")}`,
  name: e.name,
  role: e.role,
  dept: DEPT_OF[e.role] ?? "Operations",
  shift: e.shift,
  inTime: e.inTime,
  late: e.late,
  status: e.status,
  tenure: TENURE[i] ?? "1y",
}));

const FILTERS = ["All", "Present", "On leave", "Scheduled", "Missing OUT"] as const;
type Filter = (typeof FILTERS)[number];

const TEAMS = ["All teams", "Kitchen", "Front of house", "Stores", "Accounts", "Management"] as const;
type Team = (typeof TEAMS)[number];

const ROLES = ["All roles", ...Array.from(new Set(STAFF.map((s) => s.role)))];

const ROTA: Record<string, AvailabilityState[]> = {
  Manager: ["shift", "shift", "shift", "shift", "shift", "off", "off"],
  "Head Cook": ["shift", "shift", "off", "shift", "shift", "shift", "off"],
  Cashier: ["shift", "shift", "shift", "off", "shift", "shift", "off"],
  Steward: ["shift", "off", "shift", "shift", "shift", "shift", "off"],
  Storekeeper: ["shift", "shift", "shift", "shift", "off", "shift", "off"],
  Accountant: ["shift", "shift", "shift", "shift", "shift", "off", "off"],
  Cook: ["off", "shift", "shift", "shift", "shift", "shift", "off"],
  default: ["shift", "shift", "shift", "shift", "shift", "off", "off"],
};

const SECTION_META = [
  { name: "Kitchen", total: 9, present: 8, lead: "Ravi Jadhav", tint: "var(--kpi-teal)" },
  { name: "Front of house", total: 11, present: 10, lead: "Pooja Desai", tint: "var(--kpi-indigo)" },
  { name: "Stores", total: 2, present: 2, lead: "Kiran More", tint: "var(--kpi-blue)" },
  { name: "Accounts", total: 2, present: 1, lead: "Neha Kulkarni", tint: "var(--kpi-orange)" },
  { name: "Management", total: 3, present: 3, lead: "Suresh Patil", tint: "var(--kpi-violet)" },
];

const coverage = [
  { name: "Opening", window: "8a–4p", in: 8, total: 9, lead: "Ravi Jadhav", tint: "var(--kpi-teal)" },
  { name: "Peak", window: "11a–8p", in: 12, total: 14, lead: "Suresh Patil", tint: "var(--kpi-indigo)" },
  { name: "Closing", window: "4p–12a", in: 6, total: 7, lead: "Vikas Pawar", tint: "var(--kpi-orange)" },
];

const away = [
  { name: "Neha Kulkarni", role: "Accountant", reason: "Sick leave", meta: "Returns 16 Oct", tone: "warn" },
  { name: "Vikas Pawar", role: "Cook", reason: "Evening shift", meta: "Clocks in 4:00p", tone: "info" },
  { name: "Rohit Salunke", role: "Waiter", reason: "Week off", meta: "Returns 15 Oct", tone: "neutral" },
];

const statusTone = (s: string) =>
  s === "Present" ? "good" : s === "On leave" ? "warn" : s === "Missing OUT" ? "bad" : "info";

const statusColor = (s: string) =>
  s === "Present" ? "var(--good)" : s === "On leave" ? "var(--warn)" : s === "Missing OUT" ? "var(--bad)" : "var(--info)";

const numberIn = (s: Staff) => Number(s.id.replace(/\D/g, ""));

const availabilityFor = (s: Staff): AvailabilityState[] => {
  const base = ROTA[s.role] ?? ROTA.default;
  if (s.status === "On leave") return base.map((d, i) => (i === 1 ? "leave" : d));
  return base;
};

const docsFor = (s: Staff) => {
  const n = numberIn(s);
  return [
    { label: "Food safety certificate", meta: "FSSAI Level 1", ok: n % 6 !== 0 },
    { label: "Police verification", meta: "Valid through 2027", ok: true },
    { label: "POS & service training", meta: "Refreshed Aug 2026", ok: n % 4 !== 0 },
  ];
};

function Pill({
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
            color: "var(--kpi-indigo)",
            background: "color-mix(in srgb, var(--kpi-indigo) 9%, transparent)",
            borderColor: "color-mix(in srgb, var(--kpi-indigo) 26%, transparent)",
          }
        : { color: "var(--muted)", background: "var(--card-elev)", borderColor: "var(--border)" }}
    >
      {children}
    </button>
  );
}

export default function EmployeesPage() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [team, setTeam] = useState<Team>("All teams");
  const [role, setRole] = useState("All roles");
  const [selected, setSelected] = useState(STAFF[0].id);

  const rows = STAFF.filter((r) => {
    const haystack = `${r.name} ${r.role} ${r.dept} ${r.shift} ${r.status} ${r.id}`.toLowerCase();
    const matchesQ = !q || haystack.includes(q.toLowerCase());
    const matchesF = filter === "All" || r.status === filter;
    const matchesTeam = team === "All teams" || r.dept === team;
    const matchesRole = role === "All roles" || r.role === role;
    return matchesQ && matchesF && matchesTeam && matchesRole;
  });

  const active = STAFF.find((s) => s.id === selected) ?? STAFF[0];
  const late = STAFF.filter((r) => r.late !== "—").length;
  const missing = STAFF.filter((r) => r.status === "Missing OUT").length;
  const exceptions = late + missing;
  const hasFilters = Boolean(q) || filter !== "All" || team !== "All teams" || role !== "All roles";
  const docs = docsFor(active);
  const availability = availabilityFor(active);
  const contactEmail = `${active.name.toLowerCase().replace(/[^a-z ]/g, "").split(" ").join(".")}@tastytrails.in`;
  const contactPhone = PHONES[numberIn(active) % PHONES.length];

  const clearFilters = () => {
    setQ("");
    setFilter("All");
    setTeam("All teams");
    setRole("All roles");
  };

  const pickTeam = (next: Team) => {
    setTeam(next);
    setRole("All roles");
  };

  const stats = [
    { label: "Headcount", value: "27", sub: "5 sections · 11 roles", icon: <Users size={14} />, tint: "var(--kpi-indigo)" },
    { label: "On floor", value: "24", sub: "89% attendance", icon: <UserCheck size={14} />, tint: "var(--kpi-teal)" },
    { label: "Away today", value: "3", sub: "2 planned · 1 sick", icon: <UserX size={14} />, tint: "var(--kpi-orange)" },
    { label: "Exceptions", value: String(exceptions), sub: `${late} late · ${missing} missing OUT`, icon: <Clock3 size={14} />, tint: "var(--kpi-rose)" },
  ];

  return (
    <div className="space-y-4 fade-up min-w-0 max-w-full">
      <Card className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
          style={{ background: "linear-gradient(90deg, var(--kpi-indigo), color-mix(in srgb, var(--kpi-indigo) 35%, var(--kpi-violet)))" }}
        />
        <div className="relative p-5 sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex items-start gap-3.5 min-w-0">
              <span
                className="w-11 h-11 rounded-2xl grid place-items-center shrink-0"
                style={{
                  color: "var(--kpi-indigo)",
                  background: "color-mix(in srgb, var(--kpi-indigo) 9%, var(--card))",
                  border: "1px solid color-mix(in srgb, var(--kpi-indigo) 20%, var(--border))",
                }}
              >
                <Users size={20} strokeWidth={2.1} />
              </span>
              <div className="min-w-0">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] muted">People operations · Directory</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <h1 className="display text-[24px] sm:text-[28px] font-extrabold tracking-tight break-words">People directory</h1>
                  <Badge tone="good">24 present</Badge>
                  <Badge tone="warn">3 away</Badge>
                </div>
                <p className="text-[12.5px] muted mt-1.5 max-w-[66ch] break-words">
                  One searchable record for every person — role, section, shift eligibility, documents and live availability.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <Button variant="secondary" onClick={() => toast("Invites opened", "Send onboarding links (demo)")}>
                <Mail size={14} /> Invite
              </Button>
              <Button onClick={() => toast("Employee form opened", "New employee (demo)")}>
                <Plus size={14} /> Add employee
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
      </Card>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_330px] xl:grid-cols-[206px_minmax(0,1fr)_330px] gap-4 items-start">
        <aside className="hidden xl:block min-w-0">
          <Card className="p-3.5 xl:sticky xl:top-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Directory filters</p>
              <SlidersHorizontal size={13} className="muted" />
            </div>
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-semibold rounded-md px-1.5 py-1 transition-colors hover:bg-[var(--card-elev)]"
                style={{ color: "var(--kpi-indigo)" }}
              >
                <X size={11} /> Clear all
              </button>
            ) : null}

            <div className="mt-4 pt-3.5 border-t" style={{ borderColor: "var(--border)" }}>
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Team</p>
              <div className="mt-1.5 space-y-0.5">
                {TEAMS.map((t) => {
                  const count = t === "All teams" ? STAFF.length : STAFF.filter((s) => s.dept === t).length;
                  const isActive = team === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => pickTeam(t)}
                      className="w-full flex items-center justify-between gap-2 h-8 px-2 rounded-lg text-[11.5px] font-medium transition-colors hover:bg-[var(--card-elev)]"
                      style={isActive ? { color: "var(--kpi-indigo)", background: "color-mix(in srgb, var(--kpi-indigo) 8%, transparent)" } : undefined}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: isActive ? "var(--kpi-indigo)" : "var(--border-strong)" }} />
                        <span className="truncate">{t}</span>
                      </span>
                      <span className="mono text-[9.5px] tabular-nums shrink-0" style={{ color: isActive ? "var(--kpi-indigo)" : "var(--faint)" }}>{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t" style={{ borderColor: "var(--border)" }}>
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Role</p>
              <div className="mt-1.5 flex flex-wrap gap-1" role="group" aria-label="Filter by role">
                {ROLES.map((r) => (
                  <Pill key={r} active={role === r} onClick={() => setRole(r)} label={`Show ${r} roles`}>{r}</Pill>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t" style={{ borderColor: "var(--border)" }}>
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Status</p>
              <div className="mt-1.5 flex flex-wrap gap-1" role="group" aria-label="Filter by status">
                {FILTERS.map((f) => (
                  <Pill key={f} active={filter === f} onClick={() => setFilter(f)} label={`Show ${f} employees`}>{f}</Pill>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Documents</p>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold" style={{ color: "var(--good)" }}>
                  <ShieldCheck size={12} /> 24/27
                </span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden mt-2" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                <span className="block h-full rounded-full" style={{ width: "89%", background: "linear-gradient(90deg, var(--kpi-indigo), var(--kpi-teal))" }} />
              </div>
              <p className="text-[10px] muted mt-1.5 leading-relaxed">Three certificates are past renewal.</p>
            </div>
          </Card>
        </aside>

        <Card className="min-w-0">
          <div className="p-4 sm:p-5 border-b flex flex-wrap items-end justify-between gap-2" style={{ borderColor: "var(--border)" }}>
            <div className="min-w-0">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Directory index</p>
              <h2 className="display text-[17px] font-extrabold tracking-tight mt-0.5">People in the register</h2>
              <p className="text-[11.5px] muted mt-0.5">Select a person to open their spotlight.</p>
            </div>
            <Badge tone="info">{rows.length} shown</Badge>
          </div>
          <div className="p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[180px] max-w-[340px]">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search name, role, ID, shift…"
                  aria-label="Search employees"
                  className="pl-9 pr-8"
                />
                {q ? (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQ("")}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md grid place-items-center muted hover:text-[var(--text)] hover:bg-[var(--card-elev)]"
                  >
                    <X size={12} />
                  </button>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Employee status filter">
                {FILTERS.map((f) => (
                  <Pill key={f} active={filter === f} onClick={() => setFilter(f)} label={`Show ${f} employees`}>{f}</Pill>
                ))}
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2 xl:hidden">
              <select
                value={team}
                onChange={(e) => pickTeam(e.target.value as Team)}
                aria-label="Filter by team"
                className="h-8 rounded-lg surface px-2 text-[11.5px] font-medium"
              >
                {TEAMS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                aria-label="Filter by role"
                className="h-8 rounded-lg surface px-2 text-[11.5px] font-medium"
              >
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              {hasFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="h-8 px-2 rounded-lg text-[11px] font-semibold muted hover:text-[var(--text)] hover:bg-[var(--card-elev)]"
                >
                  Clear filters
                </button>
              ) : null}
            </div>

            <ul className="mt-4 rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }} aria-label="Employee directory">
              {rows.map((r) => {
                const isSelected = selected === r.id;
                return (
                  <li key={r.id} className="relative border-b last:border-b-0" style={{ borderColor: "var(--border)" }}>
                    <span
                      aria-hidden
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full"
                      style={{ background: isSelected ? "var(--kpi-indigo)" : "transparent" }}
                    />
                    <div className="flex items-stretch min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelected(r.id)}
                        aria-pressed={isSelected}
                        aria-label={`Show spotlight for ${r.name}, ${r.role}`}
                        className="flex-1 min-w-0 text-left px-3 sm:px-4 py-3 transition-colors hover:bg-[var(--card-elev)]"
                        style={isSelected ? { background: "color-mix(in srgb, var(--kpi-indigo) 5%, var(--card))" } : undefined}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="relative shrink-0 mt-0.5">
                            <Avatar alt={r.name} size="md" />
                            <span
                              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-[var(--card)]"
                              style={{ background: statusColor(r.status) }}
                              aria-hidden
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="text-[13px] font-bold truncate">{r.name}</span>
                              <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                            </span>
                            <span className="block text-[11px] muted truncate mt-0.5">{r.role} · {r.dept}</span>
                            <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] muted">
                              <span className="mono">{r.shift}</span>
                              <span>IN {r.inTime}</span>
                              {r.late !== "—" ? <span style={{ color: "var(--warn)" }}>+{r.late} late</span> : null}
                              <span className="mono">{r.id} · {r.tenure}</span>
                            </span>
                          </span>
                        </div>
                      </button>
                      <div className="flex items-center gap-0.5 px-1.5 shrink-0 border-l" style={{ borderColor: "var(--border)" }}>
                        <button
                          type="button"
                          aria-label={`Edit shift for ${r.name}`}
                          onClick={() => toast("Shift editor", `${r.name} · ${r.shift}`)}
                          className="w-8 h-8 rounded-lg grid place-items-center muted hover:text-[var(--text)] hover:bg-[var(--card-elev)] transition-colors"
                        >
                          <CalendarClock size={14} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Open profile for ${r.name}`}
                          onClick={() => { setSelected(r.id); toast("Profile opened", r.name); }}
                          className="w-8 h-8 rounded-lg grid place-items-center muted hover:text-[var(--text)] hover:bg-[var(--card-elev)] transition-colors"
                        >
                          <ArrowUpRight size={14} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {rows.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-[13.5px] font-semibold">No people match these filters</p>
                <p className="text-[12px] muted mt-1">Try another search, team or status.</p>
                <Button size="sm" variant="secondary" className="mt-3" onClick={clearFilters}>Clear filters</Button>
              </div>
            ) : null}

            <div className="mt-3.5 rounded-xl px-3 py-2.5 flex items-start gap-2.5 min-w-0" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
              <ShieldCheck size={14} className="shrink-0 mt-0.5" style={{ color: "var(--kpi-indigo)" }} />
              <p className="text-[11px] muted leading-relaxed break-words">
                A single employee record powers attendance, leave, payroll and audit. Role changes are permission-controlled and leave a trace.
              </p>
            </div>
          </div>
        </Card>

        <div className="space-y-4 min-w-0">
          <Card className="overflow-hidden">
            <div
              className="relative p-4 sm:p-5"
              style={{ background: "linear-gradient(155deg, color-mix(in srgb, var(--kpi-indigo) 9%, var(--card)), var(--card) 68%)" }}
            >
              <div aria-hidden className="pointer-events-none absolute -top-10 -right-8 w-28 h-28 rounded-full" style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--kpi-indigo) 14%, transparent), transparent)" }} />
              <div className="relative flex items-center justify-between gap-2">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.15em] muted">Employee spotlight</p>
                <Badge tone={statusTone(active.status)}>{active.status}</Badge>
              </div>
              <div className="relative mt-3.5 flex items-start gap-3 min-w-0">
                <Avatar alt={active.name} size="xl" />
                <div className="min-w-0">
                  <p className="display text-[18px] font-extrabold tracking-tight break-words">{active.name}</p>
                  <p className="text-[11.5px] muted mt-0.5 break-words">{active.role} · {active.dept}</p>
                  <p className="mono text-[9.5px] muted mt-1">{active.id} · {active.tenure} tenure</p>
                </div>
              </div>
              <div className="relative mt-4 grid grid-cols-3 gap-px overflow-hidden rounded-lg border" style={{ background: "var(--border)", borderColor: "var(--border)" }}>
                {[
                  { label: "Shift", value: active.shift },
                  { label: "Clock-in", value: active.inTime },
                  { label: "Late", value: active.late },
                ].map((s) => (
                  <div key={s.label} className="px-2 py-2 min-w-0" style={{ background: "var(--card)" }}>
                    <p className="text-[8.5px] font-semibold uppercase tracking-[0.1em] muted truncate">{s.label}</p>
                    <p className="mono text-[11px] font-semibold mt-0.5 truncate">{s.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              <ul className="space-y-2">
                <li className="flex items-start gap-2 min-w-0 text-[11.5px]">
                  <Mail size={13} className="shrink-0 mt-0.5 muted" />
                  <span className="min-w-0 break-words">{contactEmail}</span>
                </li>
                <li className="flex items-start gap-2 min-w-0 text-[11.5px]">
                  <Phone size={13} className="shrink-0 mt-0.5 muted" />
                  <span className="mono min-w-0 break-words">{contactPhone}</span>
                </li>
                <li className="flex items-start gap-2 min-w-0 text-[11.5px]">
                  <MapPin size={13} className="shrink-0 mt-0.5 muted" />
                  <span className="min-w-0 break-words">Restaurant 01 · Nashik</span>
                </li>
              </ul>

              <div className="pt-3.5 border-t" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Availability · this week</p>
                  <span className="text-[9.5px] muted">Mon–Sun</span>
                </div>
                <div className="mt-2 grid grid-cols-7 gap-1">
                  {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => {
                    const state = availability[i];
                    const palette = state === "shift"
                      ? { color: "var(--kpi-indigo)", background: "color-mix(in srgb, var(--kpi-indigo) 10%, transparent)", borderColor: "color-mix(in srgb, var(--kpi-indigo) 22%, transparent)" }
                      : state === "leave"
                        ? { color: "var(--warn)", background: "var(--warn-bg)", borderColor: "color-mix(in srgb, var(--warn) 22%, transparent)" }
                        : { color: "var(--faint)", background: "var(--card-elev)", borderColor: "var(--border)" };
                    return (
                      <div
                        key={i}
                        role="img"
                        aria-label={`Day ${i + 1}: ${state === "shift" ? "working shift" : state === "leave" ? "on leave" : "weekly off"}`}
                        className="h-8 rounded-md border grid place-items-center text-[10px] font-bold"
                        style={palette}
                      >
                        {d}
                      </div>
                    );
                  })}
                </div>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[9.5px] muted">
                  <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--kpi-indigo)" }} />Shift</span>
                  <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--warn)" }} />Leave</span>
                  <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--faint)" }} />Weekly off</span>
                </div>
              </div>

              <div className="pt-3.5 border-t" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Compliance</p>
                  <span className="text-[10px] muted">{docs.filter((d) => d.ok).length}/3 on file</span>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {docs.map((d) => (
                    <li key={d.label} className="flex items-center gap-2 min-w-0">
                      {d.ok ? <CheckCircle2 size={13} className="shrink-0" style={{ color: "var(--good)" }} /> : <CircleAlert size={13} className="shrink-0" style={{ color: "var(--warn)" }} />}
                      <span className="min-w-0 flex-1">
                        <span className="block text-[10.5px] font-semibold truncate">{d.label}</span>
                        <span className="block text-[9.5px] muted truncate">{d.meta}</span>
                      </span>
                      <span className="text-[9px] font-semibold uppercase tracking-[0.08em] shrink-0" style={{ color: d.ok ? "var(--good)" : "var(--warn)" }}>
                        {d.ok ? "Valid" : "Renew"}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="text-[9.5px] muted mt-2">Directory total · 24 of 27 complete</p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button size="sm" variant="secondary" className="w-full" onClick={() => toast("Shift editor", `${active.name} · ${active.shift}`)}>
                  <CalendarClock size={13} /> Shift
                </Button>
                <Button size="sm" className="w-full" onClick={() => toast("Profile opened", active.name)}>
                  <ArrowUpRight size={13} /> Profile
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Not on the floor</p>
                <h3 className="display text-[14px] font-bold tracking-tight mt-0.5">Away today</h3>
              </div>
              <Badge tone="neutral">{away.length}</Badge>
            </div>
            <ul className="mt-3 space-y-3">
              {away.map((a) => (
                <li key={a.name} className="flex items-center gap-2.5 min-w-0">
                  <Avatar alt={a.name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11.5px] font-bold truncate">{a.name}</span>
                    <span className="block text-[10px] muted truncate">{a.role} · {a.meta}</span>
                  </span>
                  <Badge tone={a.tone}>{a.reason}</Badge>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)] gap-4">
        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Occupancy</p>
              <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">Section summaries</h2>
              <p className="text-[11.5px] muted mt-0.5">Headcount and on-floor cover across five sections.</p>
            </div>
            <Badge tone="good">24 present</Badge>
          </div>
          <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {SECTION_META.map((s) => (
              <div key={s.name} className="rounded-xl p-3 min-w-0 border" style={{ background: "var(--card-elev)", borderColor: "var(--border)" }}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold truncate">{s.name}</p>
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: s.tint }} aria-hidden />
                </div>
                <p className="display text-[18px] font-extrabold tabular-nums mt-1 leading-none">
                  {s.present}
                  <span className="text-[10.5px] font-semibold muted"> / {s.total}</span>
                </p>
                <div className="h-1.5 rounded-full overflow-hidden mt-2" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
                  <span className="block h-full rounded-full" style={{ width: `${(s.present / s.total) * 100}%`, background: `linear-gradient(90deg, ${s.tint}, color-mix(in srgb, ${s.tint} 45%, transparent))` }} />
                </div>
                <p className="text-[9.5px] muted mt-1.5 truncate">Lead · {s.lead}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">Live floor</p>
              <h2 className="display text-[15px] font-extrabold tracking-tight mt-0.5">Shift coverage</h2>
              <p className="text-[11.5px] muted mt-0.5">Clocked in vs scheduled today.</p>
            </div>
            <Badge tone="good">88% staffed</Badge>
          </div>
          <ul className="mt-3.5 space-y-3.5">
            {coverage.map((s) => (
              <li key={s.name} className="min-w-0">
                <div className="flex items-center justify-between gap-2 text-[11.5px] min-w-0">
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: s.tint }} />
                    <span className="font-bold truncate">{s.name}</span>
                    <span className="muted mono text-[9.5px] whitespace-nowrap">{s.window}</span>
                  </span>
                  <span className="font-bold tabular-nums shrink-0">{s.in}/{s.total}</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden mt-1.5" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                  <span className="block h-full rounded-full" style={{ width: `${(s.in / s.total) * 100}%`, background: `linear-gradient(90deg, ${s.tint}, color-mix(in srgb, ${s.tint} 45%, transparent))` }} />
                </div>
                <p className="text-[9.5px] muted mt-1 truncate">Lead · {s.lead}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

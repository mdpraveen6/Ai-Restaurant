"use client";

import { useEffect, useState } from "react";
import {
  Flame, Check, Printer, Clock3, ChefHat, ClipboardCheck, Snowflake,
  Thermometer, CookingPot, CircleCheckBig, ThermometerSnowflake,
  Search, Flag, ListChecks, MonitorPlay, Soup, Hash, Timer,
  CircleAlert, X, Zap, UtensilsCrossed,
} from "lucide-react";
import { Badge } from "@/components/ui";
import { LiveDot } from "@/components/effects";
import { useMounted } from "@/components/theme-provider";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

const kots = [
  { id: "KOT-412", table: "T-12", items: ["2× Paneer Tikka", "1× Dal Fry"], station: "Tandoor", age: "6m", status: "Firing" },
  { id: "KOT-411", table: "T-04", items: ["1× Veg Biryani", "2× Raita"], station: "Main", age: "11m", status: "Ready" },
  { id: "KOT-410", table: "Parcel", items: ["3× Masala Dosa"], station: "South", age: "14m", status: "Ready" },
  { id: "KOT-409", table: "T-09", items: ["1× Paneer Lababdar", "4× Naan"], station: "Main", age: "19m", status: "Delayed" },
];

const FILTERS = ["All", "Firing", "Ready", "Delayed"] as const;

const PREP_ITEMS = ["Paneer marination", "Dosa batter fermented", "Naan dough proofing", "Gravies topped up"];

const HYGIENE = [
  { label: "Walk-in 3.8°C", value: "ok", icon: <Snowflake size={15} />, tint: "var(--kpi-blue)" },
  { label: "Dairy fridge 4.2°C", value: "ok", icon: <ThermometerSnowflake size={15} />, tint: "var(--kpi-teal)" },
  { label: "Freezer −18°C", value: "ok", icon: <Thermometer size={15} />, tint: "var(--kpi-indigo)" },
  { label: "Gas + equipment check", value: "signed", icon: <ClipboardCheck size={15} />, tint: "var(--kpi-violet)" },
];

const STATIONS = [
  { id: "Tandoor", label: "Tandoor", note: "Clay oven", icon: <Flame size={15} />, tint: "#f97316" },
  { id: "Main", label: "Main line", note: "Curries & rice", icon: <CookingPot size={15} />, tint: "#e11d48" },
  { id: "South", label: "South counter", note: "Dosa & idli", icon: <Soup size={15} />, tint: "#d97706" },
];

const SLA_MINUTES = 20;
const SLA_SECONDS = SLA_MINUTES * 60;

const statusColor = (status: string) =>
  status === "Ready" ? "var(--good)" : status === "Delayed" ? "var(--bad)" : "var(--warn)";

const parseAge = (age: string) => (parseInt(age, 10) || 0) * 60;

const fmtCountdown = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const FILTER_TONE: Record<(typeof FILTERS)[number], string> = {
  All: "var(--ink)",
  Firing: "#ea580c",
  Ready: "#0f766e",
  Delayed: "#be123c",
};

export default function OrdersPage() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [served, setServed] = useState<string[]>([]);
  const [prep, setPrep] = useState<string[]>(["Paneer marination", "Dosa batter fermented"]);
  const [pinned, setPinned] = useState<string[]>([]);
  const [checked, setChecked] = useState<Record<string, string[]>>({
    "KOT-411": ["1× Veg Biryani", "2× Raita"],
    "KOT-410": ["3× Masala Dosa"],
  });
  const [elapsed, setElapsed] = useState(0);
  const mounted = useMounted();

  useEffect(() => {
    const id = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const rows = kots.filter(
    (r) =>
      (filter === "All" || r.status === filter) &&
      (!q || `${r.id} ${r.table} ${r.items.join(" ")} ${r.station} ${r.status}`.toLowerCase().includes(q.toLowerCase()))
  );
  const togglePrep = (t: string) => setPrep((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));

  const live = kots.filter((k) => !served.includes(k.id)).length;
  const ready = kots.filter((k) => k.status === "Ready" && !served.includes(k.id)).length;
  const delayed = kots.filter((k) => k.status === "Delayed" && !served.includes(k.id)).length;
  const prepPct = Math.round((prep.length / PREP_ITEMS.length) * 100);
  const avgAge = Math.round(kots.reduce((sum, k) => sum + parseInt(k.age, 10), 0) / kots.length);
  const clock = mounted ? new Date().toLocaleTimeString("en-GB", { hour12: false }) : "--:--:--";

  const SUMMARY = [
    { label: "Live KOTs", value: String(live), sub: "on the line", icon: <Flame size={16} /> },
    { label: "Ready to serve", value: String(ready), sub: "at the pass", icon: <CircleCheckBig size={16} /> },
    { label: "Delayed", value: String(delayed), sub: "past target", icon: <Timer size={16} /> },
    { label: "Prep done", value: `${prep.length}/${PREP_ITEMS.length}`, sub: "line check", icon: <ChefHat size={16} /> },
  ];
  const STAT_TINTS = ["#fdba74", "#6ee7b7", "#fda4af", "#fcd34d"];

  const toggleDish = (ticketId: string, item: string) => {
    setChecked((prev) => {
      const list = prev[ticketId] ?? [];
      return { ...prev, [ticketId]: list.includes(item) ? list.filter((x) => x !== item) : [...list, item] };
    });
  };

  const togglePin = (id: string) => {
    setPinned((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    toast(pinned.includes(id) ? "Priority cleared" : "Priority flagged", `${id} · pass updated (demo)`);
  };

  const bump = (id: string, table: string, unchecked: number) => {
    setServed((s) => [...s, id]);
    toast(
      `${id} bumped`,
      unchecked > 0 ? `${unchecked} dish${unchecked > 1 ? "es" : ""} unchecked · ${table} handed over (demo)` : `${table} handed over to the floor (demo)`,
      "success"
    );
  };

  const recall = (id: string, table: string) => {
    setServed((s) => s.filter((x) => x !== id));
    toast(`${id} recalled`, `${table} back on the pass (demo)`);
  };

  const reprint = (id: string) => toast("Printing ticket", `${id} reprint sent to station printer (demo)`);

  return (
    <div className="fade-up min-w-0 max-w-full space-y-3.5">
      <section
        className="overflow-hidden rounded-2xl border"
        style={{ borderColor: "var(--border)", background: "var(--card)", boxShadow: "var(--shadow-pop)" }}
        aria-label="Kitchen display board"
      >
        {/* Live header */}
        <header className="relative isolate overflow-hidden">
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(560px 220px at 10% -20%, rgba(249, 115, 22, 0.3), transparent 64%), radial-gradient(500px 240px at 90% 130%, rgba(225, 29, 72, 0.24), transparent 62%), linear-gradient(115deg, #190d0a 0%, #2b100c 56%, #3a1111 100%)",
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.1) 0 1px, transparent 1px 30px)",
              maskImage: "radial-gradient(700px 220px at 30% 0%, black, transparent 78%)",
              WebkitMaskImage: "radial-gradient(700px 220px at 30% 0%, black, transparent 78%)",
            }}
          />
          <div className="relative flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                style={{
                  background: "linear-gradient(150deg, rgba(251, 146, 60, 0.3), rgba(225, 29, 72, 0.16))",
                  border: "1px solid rgba(253, 186, 116, 0.35)",
                  color: "#fed7aa",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.14), 0 10px 24px -14px rgba(249,115,22,0.8)",
                }}
              >
                <Flame size={19} strokeWidth={2.1} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.24em]" style={{ color: "rgba(254, 215, 170, 0.66)" }}>
                    Kitchen board · The pass
                  </p>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em]"
                    style={{ background: "rgba(249, 115, 22, 0.16)", border: "1px solid rgba(253, 186, 116, 0.3)", color: "#fed7aa" }}
                  >
                    <LiveDot /> Live
                  </span>
                </div>
                <h1 className="display mt-0.5 truncate text-[19px] font-bold tracking-tight text-white sm:text-[21px]">
                  Dinner service · <span className="mono text-[17px] font-semibold tabular-nums sm:text-[19px]">{clock}</span>
                </h1>
                <p className="mt-0.5 truncate text-[10px] font-medium" style={{ color: "rgba(254, 226, 226, 0.58)" }}>
                  SLA {SLA_MINUTES}:00 · {live} live · avg fire {avgAge}m · 3 stations firing
                </p>
              </div>
            </div>

            <div className="order-last grid w-full min-w-0 flex-1 grid-cols-2 gap-1.5 sm:grid-cols-4 xl:order-none xl:w-auto xl:max-w-[560px]">
              {SUMMARY.map((s, i) => (
                <div
                  key={s.label}
                  className="min-w-0 rounded-lg px-2.5 py-1.5"
                  style={{ background: "rgba(255,255,255,0.055)", border: "1px solid rgba(255,255,255,0.09)" }}
                >
                  <div className="flex items-center justify-between gap-1">
                    <p className="truncate text-[8px] font-semibold uppercase tracking-[0.1em]" style={{ color: "rgba(254, 226, 226, 0.55)" }}>
                      {s.label}
                    </p>
                    <span className="shrink-0" style={{ color: STAT_TINTS[i] }}>
                      {s.icon}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-baseline justify-between gap-1">
                    <p className="mono text-[13px] font-bold tabular-nums text-white">{s.value}</p>
                    <p className="truncate text-[8px]" style={{ color: "rgba(254, 226, 226, 0.5)" }}>{s.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => toast("KOT display", "Opening fullscreen kitchen view (demo)")}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold transition-colors hover:bg-white/15"
                style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", color: "#ffedd5" }}
              >
                <MonitorPlay size={13} /> <span className="hidden sm:inline">KOT Display</span>
              </button>
            </div>
          </div>
          <div className="relative flex flex-wrap items-center gap-x-3 gap-y-1 border-t px-4 py-1.5 sm:px-5" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            {STATIONS.map((station) => {
              const lane = kots.filter((k) => k.station === station.id && !served.includes(k.id));
              const laneAvg = lane.length ? Math.round(lane.reduce((sum, k) => sum + parseInt(k.age, 10), 0) / lane.length) : 0;
              return (
                <span key={station.id} className="inline-flex items-center gap-1.5 text-[8.5px] font-semibold uppercase tracking-[0.1em]" style={{ color: "rgba(254, 226, 226, 0.6)" }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: station.tint }} />
                  {station.label} {lane.length} · {laneAvg ? `${laneAvg}m` : "clear"}
                </span>
              );
            })}
            <span className="ml-auto inline-flex items-center gap-1 text-[8.5px] font-semibold uppercase tracking-[0.1em]" style={{ color: "rgba(254, 226, 226, 0.45)" }}>
              <Zap size={9} /> Pass printer online
            </span>
          </div>
        </header>

        {/* Controls */}
        <div
          className="flex flex-wrap items-center gap-2 border-b px-3 py-2.5 sm:px-4"
          style={{ borderColor: "var(--border)", background: "var(--card)" }}
        >
          <div className="relative w-full sm:w-[230px]">
            <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search ticket, table, dish…"
              aria-label="Search kitchen tickets"
              className="h-8 w-full rounded-lg pl-7.5 pr-7 text-[11.5px] outline-none transition-all placeholder:text-[var(--faint)] focus:ring-2 focus:ring-[var(--ring)]"
              style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--text)" }}
            />
            {q ? (
              <button
                type="button"
                onClick={() => setQ("")}
                aria-label="Clear ticket search"
                className="absolute right-1.5 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-md muted hover:bg-[var(--card)] hover:text-[var(--text)]"
              >
                <X size={11} />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Ticket status filter">
            {FILTERS.map((f) => {
              const active = filter === f;
              const count = f === "All" ? kots.length : kots.filter((k) => k.status === f).length;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${f} tickets, ${count}`}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "inline-flex h-7 items-center gap-1.5 rounded-lg border px-2 text-[10.5px] font-semibold transition-all active:scale-[0.98]",
                    active ? "border-transparent text-white" : "text-[var(--muted)] hover:text-[var(--text)]"
                  )}
                  style={
                    active
                      ? { background: FILTER_TONE[f], boxShadow: "0 4px 10px -6px rgba(0,0,0,0.5)" }
                      : { background: "var(--card-elev)", borderColor: "var(--border)" }
                  }
                >
                  {f}
                  <span
                    className={cn("rounded-full px-1 text-[8.5px] font-bold tabular-nums", active ? "bg-white/20 text-white" : "text-[var(--faint)]")}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="ml-auto hidden items-center gap-2.5 md:flex" aria-label="SLA legend">
            {[
              { label: "On time", tone: "var(--good)" },
              { label: "At risk", tone: "var(--warn)" },
              { label: "Over SLA", tone: "var(--bad)" },
            ].map((l) => (
              <span key={l.label} className="inline-flex items-center gap-1 text-[8.5px] font-semibold uppercase tracking-[0.08em] muted">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: l.tone }} />
                {l.label}
              </span>
            ))}
          </div>
        </div>

        {/* Station lanes */}
        <div className="p-2.5 sm:p-3" style={{ background: "var(--card-elev)" }}>
          <div className="flex gap-2.5 overflow-x-auto pb-1 scroll-thin lg:grid lg:grid-cols-3 lg:gap-3 lg:overflow-visible">
            {STATIONS.map((station) => {
              const tickets = rows.filter((k) => k.station === station.id);
              const laneLive = tickets.filter((k) => !served.includes(k.id));
              const laneAvg = laneLive.length
                ? Math.round(laneLive.reduce((sum, k) => sum + parseInt(k.age, 10), 0) / laneLive.length)
                : 0;
              const loadPct = Math.min(100, Math.round((laneAvg / SLA_MINUTES) * 100));

              return (
                <section
                  key={station.id}
                  aria-label={`${station.label} station lane`}
                  className="flex w-[294px] shrink-0 flex-col overflow-hidden rounded-xl border sm:w-[324px] lg:w-auto lg:shrink"
                  style={{
                    borderColor: "var(--border)",
                    background: "color-mix(in srgb, var(--card) 52%, var(--card-elev))",
                  }}
                >
                  <div className="border-b px-3 py-2.5" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
                    <div className="flex items-center gap-2">
                      <span
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                        style={{
                          background: `color-mix(in srgb, ${station.tint} 12%, transparent)`,
                          border: `1px solid color-mix(in srgb, ${station.tint} 22%, transparent)`,
                          color: station.tint,
                        }}
                      >
                        {station.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <h2 className="display truncate text-[12px] font-bold">{station.label}</h2>
                          <span className="mono shrink-0 text-[9px] font-semibold tabular-nums muted">
                            {tickets.length} {tickets.length === 1 ? "ticket" : "tickets"}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[9px] muted">
                          {station.note} · avg {laneAvg ? `${laneAvg}m` : "—"} · SLA {SLA_MINUTES}m
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5">
                      <div
                        className="h-1 flex-1 overflow-hidden rounded-full"
                        style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
                        aria-hidden
                      >
                        <span className="block h-full rounded-full transition-all duration-500" style={{ width: `${loadPct}%`, background: station.tint }} />
                      </div>
                      <span
                        className="mono text-[8px] font-bold tabular-nums"
                        style={{ color: loadPct >= 100 ? "var(--bad)" : "var(--muted)" }}
                      >
                        {loadPct}%
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-2.5 p-2">
                    {tickets.map((k) => {
                      const done = served.includes(k.id);
                      const ageSec = parseAge(k.age) + elapsed;
                      const remain = SLA_SECONDS - ageSec;
                      const late = remain < 0;
                      const atRisk = !late && remain <= 300;
                      const countdown = done ? "—" : late ? `+${fmtCountdown(-remain)}` : fmtCountdown(remain);
                      const tone = done
                        ? "var(--muted)"
                        : k.status === "Ready"
                          ? "var(--good)"
                          : late || k.status === "Delayed"
                            ? "var(--bad)"
                            : atRisk
                              ? "var(--warn)"
                              : station.tint;
                      const slaTone = done ? "var(--muted)" : late || k.status === "Delayed" ? "var(--bad)" : atRisk ? "var(--warn)" : "var(--good)";
                      const rush = !done && (pinned.includes(k.id) || k.status === "Delayed" || remain <= 180);
                      const doneItems = k.items.filter((item) => done || (checked[k.id] ?? []).includes(item)).length;
                      const unchecked = k.items.length - doneItems;
                      const agePct = Math.min(100, Math.round((ageSec / SLA_SECONDS) * 100));
                      const bumpBg =
                        k.status === "Ready"
                          ? "linear-gradient(135deg, #0f766e, #047857)"
                          : `linear-gradient(135deg, ${station.tint}, #be123c)`;

                      return (
                        <article
                          key={k.id}
                          className={cn(
                            "relative min-w-0 overflow-hidden rounded-xl border transition-all duration-200",
                            done ? "opacity-60" : "hover:shadow-[var(--shadow-pop)]"
                          )}
                          style={{
                            background: "var(--receipt-bg)",
                            borderColor: rush ? "color-mix(in srgb, var(--bad) 38%, var(--border))" : "var(--border)",
                          }}
                          aria-label={`${k.id} for ${k.table}, ${done ? "served" : k.status}, ${countdown} SLA`}
                        >
                          <span
                            aria-hidden
                            className="absolute inset-x-0 top-0 h-[3px]"
                            style={{
                              background: `linear-gradient(90deg, ${tone}, color-mix(in srgb, ${tone} 18%, transparent))`,
                            }}
                          />

                          <div className="px-3 pb-1.5 pt-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <p className="mono text-[13px] font-extrabold tracking-tight">{k.id}</p>
                                  <span
                                    className="inline-flex items-center rounded-full px-1.5 py-0.5 text-[7.5px] font-bold uppercase tracking-[0.05em]"
                                    style={{
                                      color: done ? "var(--muted)" : statusColor(k.status),
                                      background: `color-mix(in srgb, ${done ? "var(--muted)" : statusColor(k.status)} 9%, transparent)`,
                                      border: `1px solid color-mix(in srgb, ${done ? "var(--muted)" : statusColor(k.status)} 16%, transparent)`,
                                    }}
                                  >
                                    {done ? "Served" : k.status}
                                  </span>
                                  {rush ? (
                                    <span
                                      className="inline-flex items-center gap-0.5 rounded-[4px] px-1 py-0.5 text-[7px] font-bold uppercase tracking-[0.08em]"
                                      style={{ color: "var(--bad)", background: "var(--bad-bg)", border: "1px solid color-mix(in srgb, var(--bad) 22%, transparent)" }}
                                    >
                                      <CircleAlert size={8} /> Rush
                                    </span>
                                  ) : null}
                                </div>
                                <p className="mt-0.5 flex items-center gap-1 text-[9.5px] muted">
                                  <Hash size={9} /> {k.table}
                                  <span style={{ color: "var(--faint)" }}>·</span>
                                  {k.station}
                                </p>
                              </div>
                              <div className="shrink-0 text-right">
                                <p
                                  className="mono text-[15px] font-extrabold leading-none tabular-nums"
                                  style={{ color: done ? "var(--muted)" : slaTone }}
                                >
                                  {countdown}
                                </p>
                                <p
                                  className="mt-0.5 text-[7.5px] font-bold uppercase tracking-[0.12em]"
                                  style={{ color: late ? "var(--bad)" : "var(--muted)" }}
                                >
                                  {done ? "handed over" : late ? "over SLA" : "SLA left"}
                                </p>
                              </div>
                            </div>

                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span className="text-[8px] font-semibold uppercase tracking-[0.1em] muted">
                                Age {Math.floor(ageSec / 60)}m
                              </span>
                              <span className="text-[8px] font-bold uppercase tracking-[0.08em]" style={{ color: slaTone }}>
                                {done ? "closed" : late ? "Late" : atRisk ? "At risk" : "On time"}
                              </span>
                            </div>
                            <div
                              className="mt-1 h-1.5 overflow-hidden rounded-full"
                              style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
                              aria-hidden
                            >
                              <span
                                className="block h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${done ? 100 : agePct}%`,
                                  background: done ? "var(--muted)" : `linear-gradient(90deg, ${tone}, ${slaTone})`,
                                }}
                              />
                            </div>
                          </div>

                          <div className="mt-1 flex items-center justify-between gap-2 px-3">
                            <span className="text-[8.5px] font-semibold muted">
                              <span className="mono font-bold tabular-nums">{doneItems}/{k.items.length}</span> plated
                            </span>
                            {!done ? (
                              <button
                                type="button"
                                aria-pressed={pinned.includes(k.id)}
                                onClick={() => togglePin(k.id)}
                                aria-label={`${pinned.includes(k.id) ? "Remove priority from" : "Mark priority for"} ${k.id}`}
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.06em] transition-all active:scale-[0.97]",
                                  pinned.includes(k.id) ? "text-white" : "muted hover:text-[var(--text)]"
                                )}
                                style={
                                  pinned.includes(k.id)
                                    ? { background: "var(--bad)", border: "1px solid var(--bad)" }
                                    : { background: "var(--card-elev)", border: "1px solid var(--border)" }
                                }
                              >
                                <Flag size={9} /> Priority
                              </button>
                            ) : null}
                          </div>

                          <ul className="px-1.5 py-1">
                            {k.items.map((item) => {
                              const [qty, ...name] = item.split("×");
                              const hasQty = name.length > 0;
                              const isChecked = done || (checked[k.id] ?? []).includes(item);
                              return (
                                <li key={item}>
                                  <button
                                    type="button"
                                    onClick={() => toggleDish(k.id, item)}
                                    disabled={done}
                                    aria-pressed={isChecked}
                                    aria-label={`${isChecked ? "Uncheck" : "Check off"} ${item} for ${k.id}`}
                                    className={cn(
                                      "flex w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left transition-colors disabled:cursor-default",
                                      !done && "hover:bg-black/[0.035] dark:hover:bg-white/[0.05]"
                                    )}
                                  >
                                    <span
                                      className={cn(
                                        "grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border transition-all duration-150",
                                        isChecked ? "border-transparent text-white" : "surface"
                                      )}
                                      style={isChecked ? { background: "var(--good)" } : undefined}
                                    >
                                      {isChecked ? <Check size={10} strokeWidth={3.5} /> : null}
                                    </span>
                                    {hasQty ? (
                                      <span
                                        className="mono shrink-0 rounded-[4px] px-1 text-[8.5px] font-bold tabular-nums"
                                        style={{
                                          background: `color-mix(in srgb, ${station.tint} 9%, transparent)`,
                                          color: station.tint,
                                          border: `1px solid color-mix(in srgb, ${station.tint} 16%, transparent)`,
                                        }}
                                      >
                                        {qty.trim()}×
                                      </span>
                                    ) : null}
                                    <span
                                      className={cn(
                                        "min-w-0 flex-1 break-words text-[11.5px] font-semibold leading-snug",
                                        isChecked && "line-through opacity-60"
                                      )}
                                    >
                                      {hasQty ? name.join("×").trim() : item}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>

                          <div className="mt-auto flex items-center gap-1.5 border-t border-dashed px-2.5 py-2" style={{ borderColor: "var(--border)" }}>
                            {!done ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => bump(k.id, k.table, unchecked)}
                                  className="inline-flex h-7 flex-1 items-center justify-center gap-1.5 rounded-lg text-[10px] font-bold text-white transition-all hover:brightness-105 active:translate-y-px"
                                  style={{ background: bumpBg, boxShadow: "0 5px 12px -8px rgba(190, 18, 60, 0.75)" }}
                                  aria-label={`Bump ${k.id}${unchecked > 0 ? `, ${unchecked} dishes unchecked` : ""}`}
                                >
                                  <Check size={12} strokeWidth={3} /> Bump
                                </button>
                                <button
                                  type="button"
                                  onClick={() => reprint(k.id)}
                                  aria-label={`Reprint ${k.id}`}
                                  className="grid h-7 w-7 place-items-center rounded-lg border transition-colors hover:bg-[var(--card-elev)]"
                                  style={{ borderColor: "var(--border)", background: "var(--card)" }}
                                >
                                  <Printer size={12} />
                                </button>
                              </>
                            ) : (
                              <>
                                <span className="min-w-0 flex-1 truncate text-[8px] font-semibold uppercase tracking-[0.1em] muted">
                                  Served · {k.table}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => reprint(k.id)}
                                  aria-label={`Reprint ${k.id}`}
                                  className="grid h-7 w-7 place-items-center rounded-lg border transition-colors hover:bg-[var(--card-elev)]"
                                  style={{ borderColor: "var(--border)", background: "var(--card)" }}
                                >
                                  <Printer size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => recall(k.id, k.table)}
                                  className="inline-flex h-7 items-center justify-center rounded-lg border px-2 text-[9.5px] font-bold transition-colors hover:bg-[var(--card-elev)]"
                                  style={{ borderColor: "var(--border)", background: "var(--card)" }}
                                  aria-label={`Recall ${k.id} to the pass`}
                                >
                                  Recall
                                </button>
                              </>
                            )}
                          </div>
                        </article>
                      );
                    })}

                    {tickets.length === 0 ? (
                      <div
                        className="grid flex-1 place-items-center rounded-lg border border-dashed px-3 py-8 text-center"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <div>
                          <UtensilsCrossed size={16} className="mx-auto" style={{ color: "var(--faint)" }} />
                          <p className="display mt-2 text-[11.5px] font-semibold">Lane clear</p>
                          <p className="mt-1 text-[9.5px] muted">No tickets match this view.</p>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </section>
              );
            })}
          </div>

        </div>
      </section>

      {/* Line readiness */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        <section className="panel overflow-hidden" aria-label="Preparation checklist">
          <div className="flex items-center gap-3 border-b px-4 py-3" style={{ borderColor: "var(--border)" }}>
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
              style={{ background: "color-mix(in srgb, #f97316 11%, transparent)", color: "#ea580c" }}
            >
              <ListChecks size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <h2 className="display text-[13px] font-bold tracking-tight">Line check · evening prep</h2>
                <Badge tone={prepPct === 100 ? "good" : "warn"}>{prep.length}/{PREP_ITEMS.length} done</Badge>
              </div>
              <p className="mt-0.5 text-[10px] muted">Check off prep before the dinner rush. Resets at close.</p>
            </div>
            <div
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full"
              style={{ background: `conic-gradient(#f97316 ${prepPct * 3.6}deg, var(--card-elev) 0)` }}
              role="img"
              aria-label={`${prepPct}% of prep complete`}
            >
              <span className="grid h-8 w-8 place-items-center rounded-full text-[9px] font-bold tabular-nums" style={{ background: "var(--card)" }}>
                {prepPct}%
              </span>
            </div>
          </div>
          <ul className="grid grid-cols-1 gap-1 p-2.5 sm:grid-cols-2">
            {PREP_ITEMS.map((item) => {
              const isChecked = prep.includes(item);
              return (
                <li key={item} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => togglePrep(item)}
                    aria-pressed={isChecked}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--card-elev)]"
                  >
                    <span
                      className={cn(
                        "grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-all",
                        isChecked ? "border-transparent text-white" : "surface"
                      )}
                      style={isChecked ? { background: "linear-gradient(135deg, #f97316, #be123c)" } : undefined}
                    >
                      {isChecked ? <Check size={12} strokeWidth={3.2} /> : null}
                    </span>
                    <span className={cn("min-w-0 flex-1 break-words text-[12px] font-medium leading-snug", isChecked && "opacity-65 line-through")}>
                      {item}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="px-4 pb-3.5">
            <div className="h-1.5 overflow-hidden rounded-full" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
              <span
                className="block h-full rounded-full transition-all duration-500"
                style={{ width: `${prepPct}%`, background: "linear-gradient(90deg, #f97316, #e11d48)" }}
              />
            </div>
          </div>
        </section>

        <section className="panel overflow-hidden" aria-label="Hygiene and temperature log">
          <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3" style={{ borderColor: "var(--border)" }}>
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
              style={{ background: "color-mix(in srgb, var(--kpi-teal) 11%, transparent)", color: "var(--kpi-teal)" }}
            >
              <Snowflake size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <h2 className="display text-[13px] font-bold tracking-tight">Cold chain · today</h2>
                <Badge tone="good">All clear</Badge>
              </div>
              <p className="mt-0.5 text-[10px] muted">Walk-in, dairy and freezer log · last check 6:10p</p>
            </div>
          </div>
          <ul className="divide-y p-2.5">
            {HYGIENE.map((h) => (
              <li
                key={h.label}
                className="flex min-w-0 items-center justify-between gap-2 rounded-lg px-2 py-2.5 transition-colors hover:bg-[var(--card-elev)]"
                style={{ borderColor: "var(--border)" }}
              >
                <span className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
                    style={{ background: `color-mix(in srgb, ${h.tint} 10%, transparent)`, color: h.tint }}
                  >
                    {h.icon}
                  </span>
                  <span className="mono truncate text-[11px] font-semibold tabular-nums">{h.label}</span>
                </span>
                <Badge tone="good">{h.value}</Badge>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div
        className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border px-3.5 py-2"
        style={{ borderColor: "var(--border)", background: "var(--card)" }}
      >
        <span className="inline-flex items-center gap-1.5 text-[8.5px] font-bold uppercase tracking-[0.12em] muted">
          <Clock3 size={10} /> KDS-02
        </span>
        <span className="text-[8.5px] muted">Auto-refresh 1s</span>
        <span style={{ color: "var(--faint)" }}>·</span>
        <span className="text-[8.5px] muted">SLA target {SLA_MINUTES} min</span>
        <span style={{ color: "var(--faint)" }}>·</span>
        <span className="inline-flex items-center gap-1.5 text-[8.5px] muted">
          <span className="live-dot" /> Pass printer online
        </span>
        <span className="ml-auto inline-flex items-center gap-1 text-[8.5px] font-semibold" style={{ color: "var(--warn)" }}>
          <CircleAlert size={10} /> Bump clears the ticket from the pass
        </span>
      </div>

    </div>
  );
}

"use client";

import { useId, useState } from "react";
import {
  Truck, IndianRupee, TriangleAlert, Search, Plus, ChevronRight,
  Star, ArrowUpRight, ArrowDownRight, CalendarDays, Wallet, FileText,
  SearchX, Phone, Clock3,
} from "lucide-react";
import { suppliers } from "@/mocks/data";
import { Card, Badge, Button, Input } from "@/components/ui";
import { LiveDot } from "@/components/effects";
import { toast } from "@/components/toast";
import { inr } from "@/lib/format";
import { cn } from "@/lib/utils";

const money = (v: string) => Number(v.replace(/[^0-9]/g, "")) || 0;

type Supplier = (typeof suppliers)[number];
type StatusFilter = "All" | "OK" | "Review";

type SupplierMeta = {
  category: string;
  contact: string;
  terms: string;
  since: string;
  rating: number;
  onTime: number;
  buyer: string;
  next: { day: string; time: string; items: string };
  history: number[];
  invoices: { id: string; date: string; amount: number }[];
  tint: string;
};

const META: Record<string, SupplierMeta> = {
  "Sharma Dairy": {
    category: "Dairy & cold",
    contact: "Rakesh Sharma",
    terms: "Net 15",
    since: "2019",
    rating: 4.6,
    onTime: 92,
    buyer: "Alex Kapoor",
    next: { day: "Tomorrow", time: "06:30", items: "Paneer 20 kg · Milk 40 L" },
    history: [350, 352, 355, 358, 360, 362, 365, 370, 375, 382, 386, 390],
    invoices: [
      { id: "INV-2418", date: "02 Dec", amount: 18600 },
      { id: "INV-2431", date: "08 Dec", amount: 6000 },
    ],
    tint: "var(--kpi-indigo)",
  },
  "Nashik Veg Mart": {
    category: "Fresh produce",
    contact: "Meena Patil",
    terms: "Net 7",
    since: "2021",
    rating: 4.8,
    onTime: 97,
    buyer: "Suresh Patil",
    next: { day: "Tomorrow", time: "07:15", items: "Tomato 15 kg · Onion 25 kg" },
    history: [56, 57, 55, 56, 58, 57, 59, 58, 59, 60, 60, 60],
    invoices: [
      { id: "NVM-812", date: "05 Dec", amount: 8400 },
      { id: "NVM-819", date: "09 Dec", amount: 2800 },
    ],
    tint: "var(--kpi-teal)",
  },
  "Shree Oil Depot": {
    category: "Oils & fats",
    contact: "J. Agarwal",
    terms: "Net 30",
    since: "2018",
    rating: 4.9,
    onTime: 99,
    buyer: "Alex Kapoor",
    next: { day: "Monday", time: "11:00", items: "Oil 4 tins · Ghee 2 tins" },
    history: [2600, 2590, 2575, 2580, 2565, 2555, 2560, 2545, 2550, 2548, 2552, 2550],
    invoices: [],
    tint: "var(--kpi-orange)",
  },
  "Grain House": {
    category: "Staples",
    contact: "Farhan Ali",
    terms: "Net 21",
    since: "2020",
    rating: 4.7,
    onTime: 95,
    buyer: "Neha Kulkarni",
    next: { day: "Friday", time: "09:00", items: "Basmati 60 kg · Flour 25 kg" },
    history: [124, 125, 126, 125, 127, 128, 127, 129, 128, 130, 129, 130],
    invoices: [
      { id: "GH-1044", date: "01 Dec", amount: 20000 },
      { id: "GH-1051", date: "07 Dec", amount: 12800 },
    ],
    tint: "var(--kpi-blue)",
  },
};

const STATUS_FILTERS: StatusFilter[] = ["All", "OK", "Review"];

const changeOf = (values: number[]) => {
  const first = values[0];
  const last = values[values.length - 1];
  return first ? ((last - first) / first) * 100 : 0;
};

const signedPct = (n: number) => `${n > 0 ? "+" : ""}${n.toFixed(1)}%`;

const initialsOf = (name: string) =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("");

function Sparkline({ values, tint, label, height = 38 }: { values: number[]; tint: string; label: string; height?: number }) {
  const rawId = useId();
  const gid = `spark-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const width = 160;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width;
    const y = height - 5 - ((v - min) / span) * (height - 10);
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  const lastPoint = points[points.length - 1] ?? `${width},${height / 2}`;
  const [lastX, lastY] = lastPoint.split(",");
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="w-full h-full overflow-visible"
      role="img"
      aria-label={label}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tint} stopOpacity="0.22" />
          <stop offset="100%" stopColor={tint} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${height} ${points.join(" ")} ${width},${height}`} fill={`url(#${gid})`} />
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke={tint}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={lastX} cy={lastY} r={2.4} fill={tint} />
    </svg>
  );
}

function RateMove({ change }: { change: number }) {
  const up = change > 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className="inline-flex items-center gap-0.5 mono text-[10px] font-bold tabular-nums whitespace-nowrap"
      style={{ color: up ? "var(--bad)" : "var(--good)" }}
    >
      <Icon size={10} /> {signedPct(change)}
    </span>
  );
}

export default function SuppliersPage() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [activeName, setActiveName] = useState(suppliers[0].name);

  const payable = suppliers.reduce((s, r) => s + money(r.due), 0);
  const reviewCount = suppliers.filter((r) => r.status === "Review").length;

  const totalPayable = payable;

  const movers = suppliers
    .map((s) => ({ supplier: s, change: changeOf(META[s.name].history) }))
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, 2);

  const term = q.trim().toLowerCase();
  const filtered = suppliers.filter((s) => {
    const meta = META[s.name];
    const matchesStatus = status === "All" || s.status === status;
    const haystack = `${s.name} ${s.items} ${s.status} ${meta.category} ${meta.contact}`.toLowerCase();
    return matchesStatus && (!term || haystack.includes(term));
  });

  const active: Supplier | null = filtered.find((s) => s.name === activeName) ?? filtered[0] ?? null;
  const activeMeta = active ? META[active.name] : null;

  const statusCount = (f: StatusFilter) => (f === "All" ? suppliers.length : suppliers.filter((s) => s.status === f).length);

  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      {/* Desk header */}
      <header className="pb-4 border-b min-w-0" style={{ borderColor: "var(--border)" }}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">
              <LiveDot /> Procurement · partner desk
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <h1 className="display text-[27px] sm:text-[31px] font-extrabold tracking-tight break-words">Partner desk</h1>
              <Badge tone={reviewCount === 0 ? "good" : "warn"}>{reviewCount} rate review</Badge>
            </div>
            <p className="text-[12.5px] sm:text-[13px] muted mt-1 max-w-[70ch] break-words">
              Rate history, payables and dockings for every approved supplier — one trusted relationship view.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => toast("Payables exported", `${suppliers.length} partners · CSV (demo)`)}>
              <FileText size={14} /> Export payables
            </Button>
            <Button onClick={() => toast("Supplier form", "Opened (demo)")}>
              <Plus size={14} /> New Supplier
            </Button>
          </div>
        </div>
      </header>

      {/* Comparison strip */}
      <Card className="p-0 overflow-hidden min-w-0 max-w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr_1fr] min-w-0">
          <div className="p-4 border-b lg:border-b-0 lg:border-r min-w-0" style={{ borderColor: "var(--border)" }}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] muted">Payables distribution</p>
              <span className="mono text-[13px] font-bold tabular-nums whitespace-nowrap">{inr(totalPayable)}</span>
            </div>
            <div
              className="flex h-2.5 rounded-full overflow-hidden mt-2.5"
              style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
              role="img"
              aria-label={`Payables split: ${suppliers.map((s) => `${s.name} ${s.due}`).join(", ")}`}
            >
              {totalPayable > 0
                ? suppliers.map((s) => {
                    const due = money(s.due);
                    if (due === 0) return null;
                    return (
                      <span
                        key={s.name}
                        title={`${s.name} · ${s.due}`}
                        style={{ width: `${(due / totalPayable) * 100}%`, background: META[s.name].tint }}
                      />
                    );
                  })
                : null}
            </div>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1 mt-2.5">
              {suppliers.map((s) => (
                <li key={s.name} className="flex items-center gap-1.5 min-w-0">
                  <span aria-hidden className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: META[s.name].tint }} />
                  <span className="text-[10.5px] muted truncate">{s.name}</span>
                  <span className="mono text-[10px] font-semibold ml-auto shrink-0 tabular-nums">{s.due}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 border-b lg:border-b-0 lg:border-r min-w-0" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] muted">Rate pressure · 90d</p>
              <span className="text-[9px] muted shrink-0">{reviewCount} flagged</span>
            </div>
            <ul className="mt-2 space-y-1.5">
              {movers.map(({ supplier, change }) => (
                <li key={supplier.name} className="flex items-center gap-2 min-w-0">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold truncate">{supplier.name}</p>
                    <p className="text-[9px] muted truncate">{supplier.rate}</p>
                  </div>
                  <div className="w-14 h-6 shrink-0">
                    <Sparkline
                      values={META[supplier.name].history}
                      tint={META[supplier.name].tint}
                      height={24}
                      label={`${supplier.name} rate history, ${signedPct(change)} over 90 days`}
                    />
                  </div>
                  <RateMove change={change} />
                </li>
              ))}
            </ul>
            <p className="text-[9.5px] muted mt-2 flex items-center gap-1">
              <TriangleAlert size={9} style={{ color: "var(--warn)" }} /> Sharma Dairy paneer rate under review.
            </p>
          </div>

          <div className="p-4 min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] muted">Next dockings</p>
            <ul className="mt-2 space-y-1.5">
              {suppliers.slice(0, 2).map((s) => (
                <li key={s.name} className="flex items-start gap-2 min-w-0">
                  <span
                    className="w-6 h-6 rounded-md grid place-items-center shrink-0 mt-0.5"
                    style={{ background: `color-mix(in srgb, ${META[s.name].tint} 10%, transparent)`, color: META[s.name].tint }}
                  >
                    <Truck size={11} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold truncate">
                      {s.name} · {META[s.name].next.day} {META[s.name].next.time}
                    </p>
                    <p className="text-[9px] muted truncate">{META[s.name].next.items}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="text-[9px] muted mt-2 flex items-center gap-1">
              <Clock3 size={9} /> Dock 2 · GRNs auto-draft on arrival.
            </p>
          </div>
        </div>
      </Card>

      {/* Toolbar */}
      <div className="flex flex-wrap items-end justify-between gap-3 min-w-0">
        <div className="min-w-0">
          <p className="text-[9px] font-semibold uppercase tracking-[0.12em] muted">Relationships</p>
          <h2 className="display text-[16px] font-bold mt-0.5">Supplier book</h2>
          <p className="text-[11px] muted mt-0.5" aria-live="polite">
            {filtered.length} of {suppliers.length} partners · select a card for the detail rail
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex items-center gap-0.5 p-0.5 rounded-lg"
            style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
            role="group"
            aria-label="Filter suppliers by status"
          >
            {STATUS_FILTERS.map((f) => (
              <button
                key={f}
                aria-pressed={status === f}
                onClick={() => setStatus(f)}
                className={cn(
                  "h-8 px-2.5 rounded-[7px] text-[11.5px] font-medium transition-colors whitespace-nowrap",
                  status === f ? "text-[var(--text)]" : "muted hover:text-[var(--text)]"
                )}
                style={status === f ? { background: "var(--card)", boxShadow: "var(--shadow-xs)" } : undefined}
              >
                {f}
                <span className="mono text-[9px] ml-1 opacity-60 tabular-nums">{statusCount(f)}</span>
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-[238px] max-w-full min-w-0">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search partners, supplies…"
              aria-label="Search suppliers"
              className="pl-9"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_358px] gap-5 items-start min-w-0">
        {/* Relationship cards */}
        <section className="min-w-0 max-w-full" aria-label="Supplier relationships">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filtered.map((s) => {
              const meta = META[s.name];
              const due = money(s.due);
              const change = changeOf(meta.history);
              const isActive = active?.name === s.name;
              return (
                <article
                  key={s.name}
                  className="panel panel-hover relative rounded-[var(--radius)] min-w-0 max-w-full overflow-hidden"
                  style={isActive
                    ? { borderColor: `color-mix(in srgb, ${meta.tint} 55%, var(--border))`, boxShadow: `0 0 0 1px color-mix(in srgb, ${meta.tint} 18%, transparent), var(--shadow-sm)` }
                    : undefined}
                >
                  <button
                    type="button"
                    onClick={() => setActiveName(s.name)}
                    aria-pressed={isActive}
                    aria-label={`Open detail for ${s.name}, ${s.status}, payable ${s.due}`}
                    className="absolute inset-0 z-10 rounded-[var(--radius)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--ring)]"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-[2px]"
                    style={{ background: isActive ? meta.tint : "transparent" }}
                  />
                  <div className="p-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className="w-10 h-10 rounded-xl grid place-items-center text-[11px] font-bold shrink-0"
                        style={{
                          background: `color-mix(in srgb, ${meta.tint} 11%, transparent)`,
                          color: meta.tint,
                          border: `1px solid color-mix(in srgb, ${meta.tint} 16%, transparent)`,
                        }}
                      >
                        {initialsOf(s.name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="display text-[13.5px] font-bold tracking-tight truncate">{s.name}</h3>
                          <Badge tone={s.status === "OK" ? "good" : "warn"}>{s.status}</Badge>
                        </div>
                        <p className="text-[10px] muted truncate mt-0.5">{meta.category} · {s.items}</p>
                      </div>
                      <span className="flex items-center gap-1 shrink-0 text-[10px] muted pt-0.5" aria-label={`Rated ${meta.rating} of 5`}>
                        <Star size={10} style={{ color: "var(--warn)" }} /> {meta.rating}
                      </span>
                    </div>

                    <div className="flex items-end gap-3 mt-3 min-w-0">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[8.5px] font-semibold uppercase tracking-[0.1em] muted">Rate history · 90d</p>
                          <RateMove change={change} />
                        </div>
                        <div className="h-9 mt-1">
                          <Sparkline
                            values={meta.history}
                            tint={meta.tint}
                            label={`${s.name} rate history, from ${meta.history[0]} to ${meta.history[meta.history.length - 1]}, ${signedPct(change)}`}
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[9px] muted mt-1">
                          <span className="truncate">{s.rate}</span>
                          <span className="shrink-0">since {meta.since}</span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-[8.5px] font-semibold uppercase tracking-[0.1em] muted">Payable</p>
                        <p
                          className="mono text-[14px] font-bold mt-0.5 tabular-nums whitespace-nowrap"
                          style={{ color: due === 0 ? "var(--good)" : "var(--text)" }}
                        >
                          {s.due}
                        </p>
                        <p className="text-[9px] muted mt-0.5 whitespace-nowrap">{meta.terms}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-3">
                      <div
                        className="rounded-lg px-2.5 py-1.5 min-w-0"
                        style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
                      >
                        <p className="text-[8px] font-semibold uppercase tracking-[0.09em] muted flex items-center gap-1">
                          <Truck size={9} /> Next delivery
                        </p>
                        <p className="text-[10.5px] font-semibold mt-0.5 truncate">{meta.next.day} · {meta.next.time}</p>
                      </div>
                      <div
                        className="rounded-lg px-2.5 py-1.5 min-w-0"
                        style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
                      >
                        <p className="text-[8px] font-semibold uppercase tracking-[0.09em] muted">On-time</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="mono text-[10.5px] font-semibold tabular-nums">{meta.onTime}%</span>
                          <span className="h-1 flex-1 rounded-full overflow-hidden" style={{ background: "var(--border)" }} aria-hidden>
                            <span className="block h-full rounded-full" style={{ width: `${meta.onTime}%`, background: meta.onTime >= 95 ? "var(--good)" : "var(--warn)" }} />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="px-4 pb-2.5 flex items-center justify-between gap-2">
                    <span className="text-[9px] muted truncate">Buyer · {meta.buyer}</span>
                    <ChevronRight size={12} className="muted shrink-0" aria-hidden />
                  </div>
                </article>
              );
            })}
          </div>

          {filtered.length === 0 ? (
            <Card className="p-0 min-w-0">
              <div className="py-12 px-4 text-center">
                <span className="mx-auto w-11 h-11 rounded-xl grid place-items-center" style={{ background: "var(--card-elev)", color: "var(--muted)" }}>
                  <SearchX size={18} />
                </span>
                <p className="display text-[13.5px] font-semibold mt-3">No partners match</p>
                <p className="text-[11.5px] muted mt-1">Try another status or clear the search.</p>
                <Button size="sm" variant="secondary" className="mt-3" onClick={() => { setQ(""); setStatus("All"); }}>
                  Reset desk
                </Button>
              </div>
            </Card>
          ) : null}
        </section>

        {/* Detail rail */}
        <aside className="min-w-0 max-w-full" aria-label="Supplier detail">
          {active && activeMeta ? (
            <Card className="p-0 overflow-hidden xl:sticky xl:top-4 min-w-0">
              <div
                className="relative p-4 border-b min-w-0"
                style={{
                  borderColor: "var(--border)",
                  background: `linear-gradient(135deg, color-mix(in srgb, ${activeMeta.tint} 8%, var(--card)), var(--card))`,
                }}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className="w-11 h-11 rounded-xl grid place-items-center text-[12px] font-bold shrink-0"
                    style={{
                      background: `color-mix(in srgb, ${activeMeta.tint} 12%, transparent)`,
                      color: activeMeta.tint,
                      border: `1px solid color-mix(in srgb, ${activeMeta.tint} 18%, transparent)`,
                    }}
                  >
                    {initialsOf(active.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[8.5px] font-semibold uppercase tracking-[0.12em] muted">Selected partner</p>
                    <h2 className="display text-[17px] font-bold tracking-tight break-words">{active.name}</h2>
                    <p className="text-[10px] muted mt-0.5 break-words">{activeMeta.category} · since {activeMeta.since}</p>
                  </div>
                  <Badge tone={active.status === "OK" ? "good" : "warn"}>{active.status}</Badge>
                </div>
                <dl className="grid grid-cols-3 gap-2 mt-3 min-w-0">
                  <div className="rounded-lg px-2 py-1.5 min-w-0" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
                    <dt className="text-[8px] font-semibold uppercase tracking-[0.08em] muted flex items-center gap-1"><Star size={8} /> Rating</dt>
                    <dd className="mono text-[11px] font-bold mt-0.5">{activeMeta.rating}</dd>
                  </div>
                  <div className="rounded-lg px-2 py-1.5 min-w-0" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
                    <dt className="text-[8px] font-semibold uppercase tracking-[0.08em] muted">On-time</dt>
                    <dd className="mono text-[11px] font-bold mt-0.5">{activeMeta.onTime}%</dd>
                  </div>
                  <div className="rounded-lg px-2 py-1.5 min-w-0" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
                    <dt className="text-[8px] font-semibold uppercase tracking-[0.08em] muted">Terms</dt>
                    <dd className="mono text-[11px] font-bold mt-0.5">{activeMeta.terms}</dd>
                  </div>
                </dl>
              </div>

              <div className="p-4 space-y-4 min-w-0">
                <section aria-labelledby="rate-history-title">
                  <div className="flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p id="rate-history-title" className="text-[9px] font-semibold uppercase tracking-[0.1em] muted">Rate history · 90 days</p>
                      <p className="mono text-[13px] font-bold mt-0.5 break-words">{active.rate}</p>
                    </div>
                    <RateMove change={changeOf(activeMeta.history)} />
                  </div>
                  <div className="h-16 mt-2">
                    <Sparkline
                      values={activeMeta.history}
                      tint={activeMeta.tint}
                      height={64}
                      label={`${active.name} rate history from ${activeMeta.history[0]} to ${activeMeta.history[activeMeta.history.length - 1]}`}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[9px] muted mt-1">
                    <span>Open · {activeMeta.history[0]}</span>
                    <span>Now · {activeMeta.history[activeMeta.history.length - 1]}</span>
                  </div>
                </section>

                <section
                  className="rounded-xl border p-3 min-w-0"
                  style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}
                  aria-labelledby="payables-title"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p id="payables-title" className="text-[9px] font-semibold uppercase tracking-[0.1em] muted">Open payables</p>
                      <p
                        className="mono text-[17px] font-bold mt-0.5 tabular-nums break-words"
                        style={{ color: money(active.due) === 0 ? "var(--good)" : "var(--text)" }}
                      >
                        {active.due}
                      </p>
                    </div>
                    <Badge tone={money(active.due) === 0 ? "good" : "neutral"}>
                      {money(active.due) === 0 ? "Settled" : activeMeta.terms}
                    </Badge>
                  </div>
                  {activeMeta.invoices.length > 0 ? (
                    <ul className="mt-2">
                      {activeMeta.invoices.map((inv) => (
                        <li
                          key={inv.id}
                          className="flex items-center justify-between gap-2 py-1.5 border-t first:border-t-0 text-[10.5px] min-w-0"
                          style={{ borderColor: "var(--border)" }}
                        >
                          <span className="mono muted truncate">{inv.id}</span>
                          <span className="muted shrink-0">{inv.date}</span>
                          <span className="mono font-semibold shrink-0 tabular-nums">{inr(inv.amount)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[10.5px] muted mt-2">No open invoices · account settled.</p>
                  )}
                  <div className="flex items-center justify-between gap-2 text-[9px] muted mt-2 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
                    <span>{activeMeta.invoices.length} open invoice{activeMeta.invoices.length === 1 ? "" : "s"}</span>
                    <span>Next run 15 Dec</span>
                  </div>
                </section>

                <section aria-labelledby="next-delivery-title">
                  <p id="next-delivery-title" className="text-[9px] font-semibold uppercase tracking-[0.1em] muted">Next delivery</p>
                  <div
                    className="rounded-xl p-3 mt-1.5 flex items-start gap-2.5 min-w-0"
                    style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
                  >
                    <span
                      className="w-7 h-7 rounded-lg grid place-items-center shrink-0"
                      style={{ background: `color-mix(in srgb, ${activeMeta.tint} 10%, transparent)`, color: activeMeta.tint }}
                    >
                      <CalendarDays size={13} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11.5px] font-semibold">{activeMeta.next.day} · {activeMeta.next.time}</p>
                      <p className="text-[10px] muted break-words">{activeMeta.next.items}</p>
                      <p className="text-[9px] muted mt-0.5">Dock 2 · GRN auto-draft</p>
                    </div>
                  </div>
                </section>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    size="sm"
                    onClick={() => toast("Payment logged", `${active.name} · ${active.due} queued (demo)`)}
                  >
                    <Wallet size={13} /> Log payment
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => toast("Ledger opened", `${active.name} · rate & invoice history (demo)`)}
                  >
                    <FileText size={13} /> View ledger
                  </Button>
                </div>

                <p className="text-[9.5px] muted flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center">
                  <span>Buyer · {activeMeta.buyer}</span>
                  <span aria-hidden>·</span>
                  <span className="inline-flex items-center gap-1"><Phone size={9} /> {activeMeta.contact}</span>
                </p>
              </div>
            </Card>
          ) : (
            <Card className="p-0 min-w-0">
              <div className="py-12 px-4 text-center">
                <span className="mx-auto w-11 h-11 rounded-xl grid place-items-center" style={{ background: "var(--card-elev)", color: "var(--muted)" }}>
                  <SearchX size={18} />
                </span>
                <p className="display text-[13.5px] font-semibold mt-3">No partner selected</p>
                <p className="text-[11.5px] muted mt-1">Clear the filters to open a detail rail.</p>
                <Button size="sm" variant="secondary" className="mt-3" onClick={() => { setQ(""); setStatus("All"); }}>
                  Reset desk
                </Button>
              </div>
            </Card>
          )}
        </aside>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius)] border px-4 py-3 min-w-0" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
        <p className="text-[10.5px] muted break-words">
          <IndianRupee size={10} className="inline align-[-1px]" /> {inr(payable)} payable across {suppliers.length} partners ·
          {" "}{reviewCount} rate review · top due {inr(Math.max(...suppliers.map((s) => money(s.due))))}.
        </p>
        <p className="text-[9px] muted">Rates from latest invoices · 90-day window</p>
      </div>
    </div>
  );
}

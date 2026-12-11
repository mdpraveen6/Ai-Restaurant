"use client";

import { useState, type FormEvent } from "react";
import {
  Trash2, CalendarDays, TriangleAlert, Scale, Search, Plus, UserRound,
  Package, IndianRupee, TrendingUp, ClipboardList, NotebookPen, ArrowRight,
  CircleDollarSign, Sparkles,
} from "lucide-react";
import { Card, Badge, Button, Input } from "@/components/ui";
import { toast } from "@/components/toast";
import { inr } from "@/lib/format";
import { cn } from "@/lib/utils";

type WasteReason = "Spoiled" | "Expired" | "Overcooked" | "Trimming";
type ReasonFilter = WasteReason | "All";

type WasteEntry = {
  id: string;
  item: string;
  reason: WasteReason;
  by: string;
  time: string;
  value: number;
};

const rows: WasteEntry[] = [
  { id: "w-1", item: "Tomato 3kg", reason: "Spoiled", by: "Kitchen", time: "2:40p", value: 180 },
  { id: "w-2", item: "Milk 4L", reason: "Expired", by: "Store", time: "10:20a", value: 240 },
  { id: "w-3", item: "Naan 6pc", reason: "Overcooked", by: "Tandoor", time: "1:15p", value: 150 },
  { id: "w-4", item: "Veg trim 2kg", reason: "Trimming", by: "Kitchen", time: "12:05p", value: 120 },
];

const REASONS: { key: WasteReason; tint: string; weekCount: number }[] = [
  { key: "Spoiled", tint: "var(--kpi-rose)", weekCount: 6 },
  { key: "Expired", tint: "var(--kpi-orange)", weekCount: 5 },
  { key: "Overcooked", tint: "var(--warn)", weekCount: 4 },
  { key: "Trimming", tint: "var(--kpi-teal)", weekCount: 9 },
];

const WEEK = [
  { day: "Mon", value: 480 },
  { day: "Tue", value: 520 },
  { day: "Wed", value: 610 },
  { day: "Thu", value: 540 },
  { day: "Fri", value: 730 },
  { day: "Sat", value: 550 },
  { day: "Sun", value: 690 },
];

const WEEK_BASE = 4120;
const TODAY_BASE = 690;
const WEEK_BUDGET = 5000;
const DAILY_TARGET = 1000;
const STOCK_VARIANCE = 4850;
const WEEK_LOGS = REASONS.reduce((s, r) => s + r.weekCount, 0);

const reasonTint = (reason: WasteReason) => REASONS.find((r) => r.key === reason)?.tint ?? "var(--kpi-orange)";

const nowLabel = () => {
  const d = new Date();
  const h = d.getHours();
  const suffix = h >= 12 ? "p" : "a";
  const hour = h % 12 || 12;
  return `${hour}:${String(d.getMinutes()).padStart(2, "0")}${suffix}`;
};

export default function WastagePage() {
  const [entries, setEntries] = useState<WasteEntry[]>(rows);
  const [q, setQ] = useState("");
  const [reasonFilter, setReasonFilter] = useState<ReasonFilter>("All");
  const [item, setItem] = useState("");
  const [reason, setReason] = useState<WasteReason>("Spoiled");
  const [value, setValue] = useState("");

  const todayTotal = entries.reduce((s, r) => s + r.value, 0);
  const addedValue = todayTotal - TODAY_BASE;
  const weekTotal = WEEK_BASE + addedValue;
  const weekPercent = Math.round((weekTotal / WEEK_BUDGET) * 100);
  const dailyPercent = Math.min(100, Math.round((todayTotal / DAILY_TARGET) * 100));
  const deltaYesterday = todayTotal - WEEK[5].value;

  const filtered = entries.filter((r) => {
    const matchesQ = !q || `${r.item} ${r.reason} ${r.by} ${r.time}`.toLowerCase().includes(q.toLowerCase());
    const matchesReason = reasonFilter === "All" || r.reason === reasonFilter;
    return matchesQ && matchesReason;
  });

  const reasonCosts = REASONS.map((meta) => {
    const matching = entries.filter((r) => r.reason === meta.key);
    return {
      ...meta,
      value: matching.reduce((s, r) => s + r.value, 0),
      count: matching.length,
    };
  });
  const maxReasonCost = Math.max(...reasonCosts.map((r) => r.value), 1);
  const ringTotal = Math.max(reasonCosts.reduce((s, r) => s + r.value, 0), 1);

  const filteredTotal = filtered.reduce((s, r) => s + r.value, 0);
  const topReason = REASONS.reduce((a, b) => (b.weekCount > a.weekCount ? b : a), REASONS[0]);
  const heatMax = Math.max(...WEEK.map((d) => d.value));

  const size = 160;
  const stroke = 15;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const ringSegments = reasonCosts
    .filter((r) => r.value > 0)
    .map((r) => ({ ...r, fraction: r.value / ringTotal }));
  const arcs = ringSegments.map((r, i) => {
    const priorFraction = ringSegments.slice(0, i).reduce((s, x) => s + x.fraction, 0);
    return {
      ...r,
      dash: Math.max(r.fraction * circumference - 4, 2),
      offset: priorFraction * circumference,
    };
  });

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const amount = Number(value);
    if (!item.trim() || !Number.isFinite(amount) || amount <= 0) {
      toast("Entry incomplete", "Add an item and a cost above ₹0", "error");
      return;
    }
    const entry: WasteEntry = {
      id: `w-${Date.now()}`,
      item: item.trim(),
      reason,
      by: "Kitchen",
      time: nowLabel(),
      value: Math.round(amount),
    };
    setEntries((prev) => [entry, ...prev]);
    setItem("");
    setValue("");
    toast("Wastage logged", `${entry.item} · ${inr(entry.value)} · ${entry.reason}`, "success");
  };

  const focusQuickLog = () => {
    const field = document.getElementById("waste-quick-log-item");
    if (field instanceof HTMLInputElement) field.focus();
    toast("Quick log ready", "Add item, reason and cost value");
  };

  return (
    <div className="space-y-4 sm:space-y-5 fade-up min-w-0 max-w-full">
      {/* Ledger masthead */}
      <Card className="relative p-0 overflow-hidden min-w-0 max-w-full">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
          style={{ background: "linear-gradient(90deg, var(--kpi-orange), var(--kpi-rose), var(--kpi-violet))", opacity: 0.85 }}
        />
        <div className="p-5 sm:p-6">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_310px] lg:items-stretch">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className="relative w-10 h-10 rounded-xl grid place-items-center shrink-0"
                  style={{
                    background: "color-mix(in srgb, var(--kpi-orange) 8%, transparent)",
                    border: "1px solid color-mix(in srgb, var(--kpi-orange) 24%, transparent)",
                    color: "var(--kpi-orange)",
                    boxShadow: "inset 0 0 0 3px var(--card)",
                  }}
                >
                  <Trash2 size={18} strokeWidth={2.1} />
                </span>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] muted">Waste ledger · kitchen &amp; store</p>
                <span
                  className="mono text-[9px] font-semibold rounded px-1.5 py-0.5"
                  style={{ color: "var(--muted)", background: "var(--card-elev)", border: "1px solid var(--border)" }}
                >
                  № 014
                </span>
              </div>
              <h1 className="display text-[24px] sm:text-[29px] font-extrabold tracking-tight mt-3 break-words">
                Wastage &amp; Stock Counts
              </h1>
              <p className="text-[13px] muted mt-1 max-w-[66ch]">
                A costed ledger of every gram that leaves the kitchen early — reason, owner and landed value, posted the moment it is logged.
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-3.5">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold"
                  style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
                >
                  <ClipboardList size={11} style={{ color: "var(--kpi-orange)" }} /> {entries.length} entries today
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold"
                  style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
                >
                  <TriangleAlert size={11} style={{ color: "var(--kpi-rose)" }} /> Top reason: {topReason.key} · {topReason.weekCount} logs
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold"
                  style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
                >
                  <Scale size={11} style={{ color: "var(--kpi-teal)" }} /> Stock variance {inr(STOCK_VARIANCE)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-4">
                <Button variant="ink" onClick={focusQuickLog}>
                  <Plus size={14} /> Log Wastage
                </Button>
                <Button variant="secondary" onClick={() => toast("Stock count started", "Kitchen section (demo)")}>
                  <Scale size={14} /> Stock Count
                </Button>
                <span className="text-[10px] muted flex items-center gap-1.5 sm:ml-1">
                  <CalendarDays size={11} /> Ledger day · Tue 14 Oct
                </span>
              </div>
            </div>

            <div
              className="relative rounded-xl p-4 min-w-0 overflow-hidden"
              style={{
                background: "linear-gradient(155deg, color-mix(in srgb, var(--kpi-orange) 7%, var(--card-elev)), var(--card-elev))",
                border: "1px solid var(--border)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.11em] muted">Cost of waste · today</p>
                <Badge tone={deltaYesterday > 0 ? "warn" : "good"}>
                  <TrendingUp size={10} /> {deltaYesterday >= 0 ? "+" : "−"}{inr(Math.abs(deltaYesterday))} vs yesterday
                </Badge>
              </div>
              <p className="mono text-[27px] sm:text-[30px] font-bold tracking-tight mt-1.5 tabular-nums break-words">{inr(todayTotal)}</p>
              <p className="text-[10.5px] muted mt-1">
                across {entries.length} entries · {inr(weekTotal)} this week
              </p>
              <div className="mt-3">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.08em] muted">Daily target</span>
                  <span className="mono text-[10px] muted tabular-nums">{inr(todayTotal)} / {inr(DAILY_TARGET)}</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
                  <span
                    className="block h-full rounded-full transition-[width] duration-300"
                    style={{ width: `${dailyPercent}%`, background: "linear-gradient(90deg, var(--kpi-orange), var(--kpi-rose))" }}
                  />
                </div>
                <p className="text-[9px] muted mt-1.5">
                  {dailyPercent >= 100 ? "Above the daily cost envelope — review prep yields." : `${100 - dailyPercent}% of today's envelope remains.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-12 min-w-0">
        {/* Cost of waste ring */}
        <Card className="lg:col-span-5 p-0 overflow-hidden min-w-0 max-w-full">
          <div className="px-4 pt-4 pb-3 border-b flex flex-wrap items-center justify-between gap-2 min-w-0" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                style={{ background: "color-mix(in srgb, var(--kpi-orange) 10%, transparent)", color: "var(--kpi-orange)" }}
              >
                <CircleDollarSign size={15} strokeWidth={2.1} />
              </span>
              <div className="min-w-0">
                <p className="display text-[12.5px] font-semibold truncate">Cost of waste</p>
                <p className="text-[10px] muted truncate">Today · split by reason</p>
              </div>
            </div>
            <span className="text-[10px] mono muted tabular-nums">{entries.length} entries</span>
          </div>

          <div className="p-4 min-w-0">
            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4 min-w-0">
              <div className="relative w-[164px] h-[164px] shrink-0 mx-auto">
                <svg
                  viewBox={`0 0 ${size} ${size}`}
                  width="100%"
                  height="100%"
                  role="img"
                  aria-label={`Cost of waste today ${inr(todayTotal)}, split by ${reasonCosts.map((r) => `${r.key} ${inr(r.value)}`).join(", ")}`}
                >
                  <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--card-elev)" strokeWidth={stroke} />
                  {arcs.map((arc) => (
                    <circle
                      key={arc.key}
                      cx={size / 2}
                      cy={size / 2}
                      r={radius}
                      fill="none"
                      stroke={arc.tint}
                      strokeWidth={stroke}
                      strokeDasharray={`${arc.dash} ${circumference - arc.dash}`}
                      strokeDashoffset={-arc.offset}
                      transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 grid place-items-center pointer-events-none">
                  <div className="text-center min-w-0 px-2">
                    <p className="text-[8.5px] font-semibold uppercase tracking-[0.12em] muted">Today</p>
                    <p className="mono text-[22px] font-bold tracking-tight tabular-nums leading-tight break-words">{inr(todayTotal)}</p>
                    <p className="text-[9px] muted">{dailyPercent}% of target</p>
                  </div>
                </div>
              </div>

              <ul className="w-full min-w-0 space-y-2" aria-label="Waste cost by reason">
                {reasonCosts.map((r) => {
                  const share = Math.round((r.value / ringTotal) * 100);
                  return (
                    <li key={r.key} className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: r.tint }} />
                      <span className="text-[11px] font-medium truncate">{r.key}</span>
                      <span className="text-[9px] muted shrink-0">· {r.count} entry{r.count === 1 ? "" : "s"}</span>
                      <span className="ml-auto mono text-[11px] font-semibold tabular-nums whitespace-nowrap">{inr(r.value)}</span>
                      <span className="text-[9px] mono muted w-7 text-right shrink-0 tabular-nums">{share}%</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="border-t px-4 py-3 min-w-0" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[9px] font-semibold uppercase tracking-[0.09em] muted">Week to date</p>
              <p className="mono text-[10.5px] font-semibold tabular-nums">{inr(weekTotal)} <span className="muted font-normal">/ {inr(WEEK_BUDGET)}</span></p>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden mt-1.5" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
              <span
                className="block h-full rounded-full"
                style={{ width: `${Math.min(100, weekPercent)}%`, background: "linear-gradient(90deg, var(--kpi-orange), var(--kpi-rose))" }}
              />
            </div>
            <p className="text-[9.5px] muted mt-1.5 break-words">
              Rolling 7 days · {weekPercent}% of the {inr(WEEK_BUDGET)} kitchen waste budget.
            </p>
          </div>
        </Card>

        {/* Quick log */}
        <Card className="lg:col-span-7 p-0 overflow-hidden min-w-0 max-w-full flex flex-col">
          <div className="px-4 pt-4 pb-3 border-b flex flex-wrap items-center justify-between gap-2 min-w-0" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                style={{ background: "color-mix(in srgb, var(--accent) 10%, transparent)", color: "var(--accent)" }}
              >
                <NotebookPen size={15} strokeWidth={2.1} />
              </span>
              <div className="min-w-0">
                <p className="display text-[12.5px] font-semibold truncate">Quick log</p>
                <p className="text-[10px] muted truncate">Capture a loss before service moves on</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold" style={{ color: "var(--good)" }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--good)" }} /> Ledger live
            </span>
          </div>

          <form onSubmit={submit} className="p-4 min-w-0 flex flex-1 flex-col">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_140px]">
              <label className="block min-w-0">
                <span className="block text-[9px] font-semibold uppercase tracking-[0.09em] muted mb-1.5">Item &amp; quantity</span>
                <Input
                  id="waste-quick-log-item"
                  value={item}
                  onChange={(e) => setItem(e.target.value)}
                  placeholder="e.g. Tomato 3kg"
                  aria-label="Waste item and quantity"
                />
              </label>
              <label className="block min-w-0">
                <span className="block text-[9px] font-semibold uppercase tracking-[0.09em] muted mb-1.5">Cost value (₹)</span>
                <div className="relative">
                  <IndianRupee size={13} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
                  <Input
                    type="number"
                    min={1}
                    inputMode="numeric"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="180"
                    aria-label="Cost value in rupees"
                    className="pl-8 mono tabular-nums"
                  />
                </div>
              </label>
            </div>

            <div className="mt-3.5 mb-3">
              <span className="block text-[9px] font-semibold uppercase tracking-[0.09em] muted mb-1.5" id="reason-label">Reason</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" role="group" aria-labelledby="reason-label">
                {REASONS.map((r) => {
                  const active = reason === r.key;
                  return (
                    <button
                      key={r.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setReason(r.key)}
                      className="inline-flex items-center justify-center gap-1.5 h-8 px-2 rounded-lg text-[10.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap min-w-0"
                      style={{
                        color: active ? r.tint : "var(--muted)",
                        background: active ? `color-mix(in srgb, ${r.tint} 9%, var(--card))` : "var(--card)",
                        border: `1px solid ${active ? `color-mix(in srgb, ${r.tint} 28%, var(--border))` : "var(--border)"}`,
                      }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: r.tint, opacity: active ? 1 : 0.5 }} />
                      {r.key}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mt-auto pt-3.5 border-t min-w-0" style={{ borderColor: "var(--border)" }}>
              <p className="text-[9.5px] muted flex items-center gap-1.5 min-w-0">
                <Sparkles size={11} style={{ color: "var(--kpi-orange)" }} />
                Posts to today&apos;s ledger at landed cost · owner Kitchen
              </p>
              <Button type="submit" disabled={!item.trim() || !value} className="shrink-0">
                <Plus size={14} /> Log entry
              </Button>
            </div>
          </form>
        </Card>
      </div>

      {/* Reason taxonomy + heat strip */}
      <Card className="p-0 overflow-hidden min-w-0 max-w-full">
        <div className="px-5 pt-4 pb-3 border-b flex flex-wrap items-center justify-between gap-2 min-w-0" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
              style={{ background: "color-mix(in srgb, var(--kpi-violet) 10%, transparent)", color: "var(--kpi-violet)" }}
            >
              <Scale size={15} strokeWidth={2.1} />
            </span>
            <div className="min-w-0">
              <p className="display text-[12.5px] font-semibold truncate">Reason taxonomy</p>
              <p className="text-[10px] muted truncate">Where waste comes from · today versus the rolling week</p>
            </div>
          </div>
          <Badge tone="neutral">{WEEK_LOGS} logs this week</Badge>
        </div>

        <div className="p-4 sm:p-5 grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(230px,0.8fr)] min-w-0">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[9px] font-semibold uppercase tracking-[0.1em] muted">Cost share by reason</p>
              <p className="mono text-[9.5px] muted tabular-nums">{inr(todayTotal)} today</p>
            </div>
            <ul className="space-y-2.5 mt-2.5" aria-label="Waste reason taxonomy">
              {reasonCosts.map((r) => {
                const share = Math.round((r.value / ringTotal) * 100);
                return (
                  <li key={r.key} className="min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: r.tint }} />
                      <p className="text-[11px] font-semibold truncate">{r.key}</p>
                      <p className="text-[9px] muted truncate">· {r.count} today · {r.weekCount} this week</p>
                      <p className="ml-auto mono text-[10.5px] font-semibold tabular-nums shrink-0">{inr(r.value)}</p>
                      <p className="text-[9px] mono muted w-8 text-right tabular-nums shrink-0">{share}%</p>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden mt-1.5" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: `${Math.max((r.value / maxReasonCost) * 100, r.value > 0 ? 4 : 0)}%`,
                          background: `linear-gradient(90deg, ${r.tint}, color-mix(in srgb, ${r.tint} 55%, transparent))`,
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="text-[9.5px] muted mt-3 leading-snug break-words">
              Trimming is the most frequent reason this week. Spoilage carries the highest cost per entry — worth a prep-yield check.
            </p>
          </div>

          <div className="min-w-0 lg:border-l lg:pl-5" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[9px] font-semibold uppercase tracking-[0.1em] muted">7-day heat · daily cost</p>
              <span className="mono text-[9.5px] muted tabular-nums">Σ {inr(WEEK_BASE)}</span>
            </div>
            <div
              className="grid grid-cols-7 gap-1.5 mt-2.5"
              role="group"
              aria-label={`Daily waste cost last 7 days: ${WEEK.map((d) => `${d.day} ${inr(d.value)}`).join(", ")}`}
            >
              {WEEK.map((d, i) => {
                const intensity = 10 + Math.round((d.value / heatMax) * 42);
                const isToday = i === WEEK.length - 1;
                return (
                  <div key={d.day} className="min-w-0">
                    <div
                      role="img"
                      aria-label={`${d.day}: ${inr(d.value)}`}
                      title={`${d.day} · ${inr(d.value)}`}
                      className="h-12 rounded-md transition-colors"
                      style={{
                        background: `color-mix(in srgb, var(--kpi-orange) ${intensity}%, var(--card-elev))`,
                        border: isToday
                          ? "1px solid color-mix(in srgb, var(--kpi-orange) 55%, var(--border))"
                          : "1px solid var(--border)",
                        boxShadow: isToday ? "0 0 0 2px color-mix(in srgb, var(--kpi-orange) 12%, transparent)" : undefined,
                      }}
                    />
                    <p className={cn("text-[8.5px] text-center mt-1 truncate", isToday ? "font-bold" : "muted")}>{isToday ? "Today" : d.day}</p>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-2 mt-2.5">
              <span className="text-[8px] uppercase tracking-[0.06em] muted">Low</span>
              <div className="flex flex-1 gap-0.5" aria-hidden>
                {[18, 28, 38, 48].map((opacity) => (
                  <span
                    key={opacity}
                    className="h-1 flex-1 rounded-full"
                    style={{ background: `color-mix(in srgb, var(--kpi-orange) ${opacity}%, var(--card-elev))` }}
                  />
                ))}
              </div>
              <span className="text-[8px] uppercase tracking-[0.06em] muted">High</span>
            </div>
            <div className="rounded-lg px-2.5 py-2 mt-3" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[9px] font-semibold uppercase tracking-[0.08em] muted">Daily average</p>
                <p className="mono text-[11px] font-semibold tabular-nums">{inr(Math.round(weekTotal / 7))}</p>
              </div>
              <div className="flex items-center justify-between gap-2 mt-1">
                <p className="text-[9px] font-semibold uppercase tracking-[0.08em] muted">Peak day</p>
                <p className="mono text-[10.5px] font-semibold tabular-nums">Fri · {inr(730)}</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Entry ledger */}
      <Card className="p-0 overflow-hidden min-w-0 max-w-full">
        <div className="px-5 pt-4 pb-3 border-b min-w-0" style={{ borderColor: "var(--border)" }}>
          <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                style={{ background: "color-mix(in srgb, var(--kpi-rose) 9%, transparent)", color: "var(--kpi-rose)" }}
              >
                <UserRound size={15} />
              </span>
              <div className="min-w-0">
                <p className="display text-[13px] font-semibold truncate">Entry ledger</p>
                <p className="text-[10.5px] muted truncate">Item, reason, person, time and landed cost</p>
              </div>
              <Badge tone={filtered.length ? "neutral" : "warn"}>{filtered.length} shown</Badge>
            </div>
            <div className="relative w-full sm:w-[250px] min-w-0">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search wastage…"
                aria-label="Search wastage"
                className="pl-9"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 mt-2.5" role="group" aria-label="Filter by waste reason">
            {(["All", ...REASONS.map((r) => r.key)] as ReasonFilter[]).map((f) => {
              const active = reasonFilter === f;
              const count = f === "All" ? entries.length : entries.filter((r) => r.reason === f).length;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setReasonFilter(f)}
                  className="inline-flex items-center gap-1 h-7 px-2 rounded-md text-[9.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  style={
                    active
                      ? { color: "var(--kpi-rose)", background: "color-mix(in srgb, var(--kpi-rose) 8%, transparent)", border: "1px solid color-mix(in srgb, var(--kpi-rose) 22%, transparent)" }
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

        <div className="px-4 sm:px-5 py-2 min-w-0">
          <div className="flex items-center justify-between gap-2 py-1.5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] muted">Today · Tue 14 Oct</p>
            <p className="mono text-[9.5px] muted tabular-nums">{filtered.length} entries · {inr(filteredTotal)}</p>
          </div>

          <ul role="list" aria-label="Wastage entry ledger" className="min-w-0">
            {filtered.map((r, index) => {
              const tint = reasonTint(r.reason);
              return (
                <li
                  key={r.id}
                  className="grid grid-cols-[52px_minmax(0,1fr)_auto] sm:grid-cols-[64px_minmax(0,1fr)_130px_auto] gap-2.5 sm:gap-3 py-3 items-start transition-colors rounded-lg px-1.5 -mx-1.5 hover:bg-[var(--card-elev)] min-w-0"
                  style={{ borderBottom: "1px dashed var(--border)" }}
                >
                  <div className="min-w-0">
                    <p className="mono text-[10.5px] font-semibold tabular-nums">{r.time}</p>
                    <p className="mono text-[8.5px] muted mt-0.5">#{String(index + 1).padStart(2, "0")}</p>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <span
                        className="w-6 h-6 rounded-md grid place-items-center shrink-0"
                        style={{ background: `color-mix(in srgb, ${tint} 9%, transparent)`, color: tint }}
                      >
                        <Package size={12} />
                      </span>
                      <p className="text-[12px] font-semibold break-words">{r.item}</p>
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-semibold whitespace-nowrap"
                        style={{ color: tint, background: `color-mix(in srgb, ${tint} 8%, transparent)`, border: `1px solid color-mix(in srgb, ${tint} 18%, transparent)` }}
                      >
                        <span className="w-1 h-1 rounded-full" style={{ background: tint }} />
                        {r.reason}
                      </span>
                    </div>
                    <p className="text-[9.5px] muted mt-1 flex items-center gap-1.5 sm:hidden">
                      <UserRound size={9} /> {r.by} · posted at landed cost
                    </p>
                  </div>

                  <div className="hidden sm:block min-w-0">
                    <p className="text-[8.5px] font-semibold uppercase tracking-[0.08em] muted">Logged by</p>
                    <p className="text-[10.5px] font-medium mt-0.5 truncate flex items-center gap-1.5">
                      <UserRound size={10} className="muted shrink-0" /> {r.by}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="mono text-[12px] font-bold tabular-nums">{inr(r.value)}</p>
                    <p className="text-[8.5px] muted mt-0.5">landed</p>
                  </div>
                </li>
              );
            })}
          </ul>

          {filtered.length === 0 && (
            <div className="py-10 text-center">
              <span className="mx-auto w-10 h-10 rounded-xl grid place-items-center" style={{ background: "var(--card-elev)", color: "var(--muted)" }}>
                <Search size={17} />
              </span>
              <p className="display text-[13.5px] font-semibold mt-3">No entries match</p>
              <p className="text-[11.5px] muted mt-1">Try another reason filter or clear the search.</p>
              <Button
                size="sm"
                variant="secondary"
                className="mt-3"
                onClick={() => { setQ(""); setReasonFilter("All"); }}
              >
                Reset ledger
              </Button>
            </div>
          )}
        </div>

        <div className="border-t px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 min-w-0" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
          <p className="text-[10px] muted break-words">
            {filtered.length} entries in view · <span className="mono font-semibold" style={{ color: "var(--text)" }}>{inr(filteredTotal)}</span> at landed cost
          </p>
          <button
            type="button"
            onClick={() => toast("Stock variance opened", `${inr(STOCK_VARIANCE)} count vs system (demo)`)}
            className="inline-flex items-center gap-1 text-[10px] font-semibold rounded-md px-2 py-1 transition-colors shrink-0"
            style={{ color: "var(--kpi-teal)", background: "color-mix(in srgb, var(--kpi-teal) 7%, transparent)", border: "1px solid color-mix(in srgb, var(--kpi-teal) 18%, transparent)" }}
          >
            Review variance <ArrowRight size={11} />
          </button>
        </div>
      </Card>
    </div>
  );
}

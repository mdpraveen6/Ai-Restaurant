"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle, Armchair, ArrowUpRight, CalendarDays, Check, CheckCircle2,
  ChefHat, ChevronRight, Clock3, ClipboardCheck, Download, FileText, Inbox,
  ListChecks, Package, Play, ReceiptText, Send, ShoppingBag, Sparkles, Timer,
  Wallet, X,
} from "lucide-react";
import {
  activity, alerts, approvals, channelSplit, inventory, kpis,
  restaurant, revenueSeries,
} from "@/mocks/data";
import { Badge, Button, Card } from "@/components/ui";
import { LiveDot } from "@/components/effects";
import { CHANNEL_COLORS, RevenueChart } from "@/components/charts";
import { toast } from "@/components/toast";
import { inr } from "@/lib/format";
import { cn } from "@/lib/utils";

type Range = "Today" | "Week" | "Month";
type TableState = "seated" | "ordering" | "check" | "reserved" | "free";
type FloorZone = { name: string; tables: TableState[] };

const RANGE_OPTIONS: Range[] = ["Today", "Week", "Month"];

const revenueKpi = kpis.find((k) => k.id === "revenue");
const ordersKpi = kpis.find((k) => k.id === "orders");
const foodCostKpi = kpis.find((k) => k.id === "foodcost");
const varianceKpi = kpis.find((k) => k.id === "variance");
const approvalsKpi = kpis.find((k) => k.id === "approvals");

const RANGE_META: Record<
  Range,
  { total: string; delta: string; caption: string; orders: string; note: string; tag: string }
> = {
  Today: {
    total: revenueKpi?.value ?? "₹1,28,450",
    delta: "+12.8%",
    caption: "vs last Tue",
    orders: `${ordersKpi?.value ?? "342"} orders`,
    note: "Peak 1–2p · ₹22,100",
    tag: "Intraday · 11a–9p",
  },
  Week: {
    total: "₹8,42,300",
    delta: "+9.4%",
    caption: "vs last week",
    orders: "2,284 orders",
    note: "Fri–Sat · 38% of trade",
    tag: "7 days · Mon–Sun",
  },
  Month: {
    total: "₹31,08,900",
    delta: "+11.2%",
    caption: "vs last month",
    orders: "9,640 orders",
    note: "Run-rate +4.6% vs plan",
    tag: "31 days · October",
  },
};

const RANGE_SERIES: Record<Range, { t: string; today: number; prev: number }[]> = {
  Today: revenueSeries,
  Week: [
    { t: "Mon", today: 96500, prev: 90000 },
    { t: "Tue", today: 112300, prev: 103000 },
    { t: "Wed", today: 108400, prev: 103500 },
    { t: "Thu", today: 118600, prev: 108000 },
    { t: "Fri", today: 142800, prev: 124000 },
    { t: "Sat", today: 168200, prev: 146500 },
    { t: "Sun", today: 95500, prev: 95000 },
  ],
  Month: [
    { t: "01", today: 248000, prev: 220000 },
    { t: "04", today: 286000, prev: 250000 },
    { t: "07", today: 301000, prev: 268000 },
    { t: "10", today: 322000, prev: 286000 },
    { t: "13", today: 305000, prev: 274000 },
    { t: "16", today: 348000, prev: 310000 },
    { t: "19", today: 355000, prev: 322000 },
    { t: "22", today: 332000, prev: 304000 },
    { t: "25", today: 318000, prev: 292000 },
    { t: "28", today: 293900, prev: 269000 },
  ],
};

const KPI_BADGES: Record<string, { label: string; tone: string }> = {
  revenue: { label: "+12.8%", tone: "good" },
  orders: { label: "+8.4%", tone: "good" },
  foodcost: { label: "Target", tone: "neutral" },
  variance: { label: "Unexplained", tone: "warn" },
  labour: { label: "Target", tone: "neutral" },
  approvals: { label: "2 urgent", tone: "warn" },
};

const APPROVAL_META: Record<string, { icon: ReactNode; tint: string }> = {
  "Purchase request": { icon: <ShoppingBag size={14} />, tint: "var(--kpi-indigo)" },
  "Leave request": { icon: <CalendarDays size={14} />, tint: "var(--kpi-blue)" },
  "Expense claim": { icon: <ReceiptText size={14} />, tint: "var(--kpi-orange)" },
  "Stock adjustment": { icon: <Package size={14} />, tint: "var(--kpi-rose)" },
  "Payroll submission": { icon: <Wallet size={14} />, tint: "var(--kpi-violet)" },
};

const FLOOR_ZONES: FloorZone[] = [
  {
    name: "Main room",
    tables: ["seated", "seated", "seated", "free", "seated", "ordering", "seated", "seated", "reserved", "check", "free", "seated"],
  },
  {
    name: "Terrace",
    tables: ["seated", "seated", "free", "seated", "ordering", "seated", "reserved", "seated"],
  },
  {
    name: "Bar",
    tables: ["seated", "check", "free", "reserved", "seated"],
  },
];

const isOccupied = (state: TableState) => state === "seated" || state === "ordering" || state === "check";
const ALL_TABLES = FLOOR_ZONES.flatMap((zone) => zone.tables);
const OCCUPIED_TABLES = ALL_TABLES.filter(isOccupied).length;
const OCCUPANCY_PCT = Math.round((OCCUPIED_TABLES / ALL_TABLES.length) * 100);

const parWidth = (stock: string, min: string) => {
  const onHand = parseFloat(stock);
  const par = parseFloat(min);
  if (!Number.isFinite(onHand) || !Number.isFinite(par) || par <= 0) return 0;
  return Math.max(6, Math.min(100, Math.round((onHand / par) * 100)));
};

const KITCHEN_QUEUE = [
  { id: "T-12", items: 4, mins: 2, state: "ok" as const },
  { id: "T-04", items: 6, mins: 6, state: "ok" as const },
  { id: "Z-221", items: 3, mins: 13, state: "breach" as const },
  { id: "S-118", items: 2, mins: 14, state: "breach" as const },
];

const QUICK_ACTIONS: { href: string; label: string; note: string; icon: ReactNode; tint: string }[] = [
  { href: "/pos", label: "New sale", note: "POS", icon: <ShoppingBag size={14} />, tint: "var(--kpi-indigo)" },
  { href: "/cash-closing", label: "Close the day", note: "Cash", icon: <Wallet size={14} />, tint: "var(--kpi-teal)" },
  { href: "/inventory", label: "Count stock", note: "Store", icon: <Package size={14} />, tint: "var(--kpi-orange)" },
  { href: "/purchase-orders", label: "Raise PO", note: "Purchase", icon: <ClipboardCheck size={14} />, tint: "var(--kpi-rose)" },
  { href: "/daily-ops", label: "Daily ops", note: "Checklist", icon: <ListChecks size={14} />, tint: "var(--kpi-blue)" },
  { href: "/reports", label: "Open reports", note: "Reports", icon: <FileText size={14} />, tint: "var(--kpi-violet)" },
];

const AI_INSIGHTS = [
  { id: "ai1", title: "Food cost above target", what: "31.4% vs 30.0% target (+1.4 pts).", impact: "≈ ₹1,800/day margin drag.", action: "Review wastage", href: "/wastage", detector: "food-cost v2.3" },
  { id: "ai2", title: "Vegetable wastage 2.1× baseline", what: "Trimming waste up vs 14-day avg.", impact: "Prep SOP drift likely.", action: "Check prep SOP", href: "/recipes", detector: "wastage v1.8" },
  { id: "ai3", title: "Cash variance ₹2,450", what: "Physical exceeds expected, counter 1.", impact: "Needs same-day review.", action: "Reconcile", href: "/reconciliation", detector: "cash v3.1" },
  { id: "ai4", title: "Invoice mismatch curator", what: "Sharma Dairy +₹480 vs PO rate.", impact: "Payable hold suggested.", action: "Match GRN", href: "/grn", detector: "invoice v2.0" },
];

const answerFor = (question: string) => {
  const q = question.toLowerCase();
  if (q.includes("waste")) return "Vegetable trim is running 2.1× baseline and is the clearest drag on food cost. Check the prep SOP and the mid-day dairy count before LOCK; if trim normalises, food cost should fall about 0.8 pts.";
  if (q.includes("cash")) return "Cash is ₹2,450 over expected at counter 1. Reconcile the 1–2p bills first — three voids sit in the same window. Hold the shift handover until the count is signed.";
  if (q.includes("stock") || q.includes("inventory")) return "Three SKUs sit below par: tomato, cooking oil and cheese. Cheese is the only critical line. Raise a purchase request for the lunch build and log the variance against tomorrow's count.";
  if (q.includes("labour") || q.includes("staff")) return "Labour is 18.6%, inside the 20% guardrail. Two clock-outs are missing, but coverage is 24/27. Fix the exceptions before payroll lock, not after.";
  return "Food cost is 31.4% against a 30.0% target — a 1.4 pt drag. Vegetable trim waste at 2.1× baseline is the clearest driver. Verify the mid-day dairy count, then re-run the margin check after LOCK.";
};

function ModuleTag({ index, children, dark = false }: { index: string; children: ReactNode; dark?: boolean }) {
  return (
    <p
      className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.17em]"
      style={dark ? { color: "rgba(255,255,255,0.55)" } : { color: "var(--muted)" }}
    >
      <span className="mono text-[8.5px] font-medium" style={dark ? { color: "rgba(255,255,255,0.55)" } : undefined}>{index}</span>
      <span aria-hidden className="h-px w-4" style={{ background: dark ? "rgba(255,255,255,0.18)" : "var(--border-strong)" }} />
      <span>{children}</span>
    </p>
  );
}

export default function Dashboard() {
  const total = channelSplit.reduce((sum, channel) => sum + channel.value, 0);
  const [range, setRange] = useState<Range>("Today");
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);
  const [decided, setDecided] = useState<Record<string, "Approved" | "Rejected">>({});
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [aiQ, setAiQ] = useState("");
  const [aiA, setAiA] = useState<string | null>(null);

  const meta = RANGE_META[range];
  const lowStock = inventory.filter((item) => item.status !== "ok");
  const criticalStock = lowStock.filter((item) => item.status === "critical").length;
  const visibleApprovals = [...approvals]
    .sort((a, b) => (b.priority === "High" ? 1 : 0) - (a.priority === "High" ? 1 : 0))
    .slice(0, 4);
  const decidedCount = Object.keys(decided).length;
  const approvalTotal = Math.max(Number(approvalsKpi?.value ?? 7), 1);
  const openApprovals = Math.max(approvalTotal - decidedCount, 0);
  const urgentCount = approvals.filter((item) => item.priority === "High" && !decided[item.id]).length;
  const activeAlerts = alerts.filter((alert) => !dismissedAlerts.includes(alert.id));
  const railAlerts = activeAlerts.slice(0, 3);
  const openSignals = AI_INSIGHTS.filter((signal) => !dismissed.includes(signal.id)).slice(0, 3);

  const askAi = (prompt?: string) => {
    const question = (prompt ?? aiQ).trim();
    if (!question) return;
    setAiQ(question);
    setAiA(answerFor(question));
    toast("AI brief ready", "Grounded in today's demo data");
  };

  const dismissAlert = (id: string, title: string) => {
    setDismissedAlerts((current) => [...current, id]);
    toast("Alert dismissed", `${id} · ${title} moved to watch archive`);
  };

  return (
    <div className="fade-up min-w-0 max-w-full">
      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-12">
        {/* Starting card */}
        <Card
          className="relative flex h-full min-w-0 flex-col overflow-hidden p-0 xl:col-span-12"
          style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--brand) 4%, var(--card)) 0%, var(--card) 48%)" }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{ background: "linear-gradient(90deg, #4f46e5, #0d9488, #7c3aed)", opacity: 0.9 }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-24 h-[300px] w-[300px] rounded-full"
            style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--brand) 8%, transparent), transparent)" }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -left-16 h-[240px] w-[240px] rounded-full"
            style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--kpi-teal) 6%, transparent), transparent)" }}
          />

          <div className="relative z-10 p-5 sm:p-6 lg:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[9px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--muted)" }}>
                <span className="inline-flex items-center gap-1.5" style={{ color: "var(--good)" }}>
                  <LiveDot /> Live demo
                </span>
                <span aria-hidden className="h-px w-5" style={{ background: "var(--border-strong)" }} />
                <span className="mono font-medium tracking-[0.08em]">{restaurant.date}</span>
                <span aria-hidden className="h-px w-5" style={{ background: "var(--border-strong)" }} />
                <span className="truncate">{restaurant.branch}</span>
              </div>

              <div
                className="inline-flex items-center gap-0.5 rounded-lg p-0.5"
                style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
                role="group"
                aria-label="Dashboard period"
              >
                {RANGE_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setRange(option)}
                    aria-pressed={range === option}
                    className={cn(
                      "h-7 rounded-md px-3 text-[9.5px] font-semibold uppercase tracking-[0.08em] transition-colors",
                      range === option ? "" : "muted hover:text-[var(--text)]"
                    )}
                    style={range === option ? { background: "var(--ink)", color: "var(--card)" } : undefined}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-x-8 gap-y-5 xl:flex-row xl:items-end xl:justify-between">
              <div className="min-w-0 flex-1">
                <h1 className="display break-words text-[30px] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-[36px] lg:text-[40px]">
                  Good morning, Alex.
                </h1>
                <p className="mt-1.5 text-[13.5px] font-medium sm:text-[14px]">The floor is already humming.</p>
                <p className="mt-2 max-w-[72ch] text-[12.5px] leading-relaxed muted sm:text-[13px]">
                  Revenue <span className="font-semibold tnum" style={{ color: "var(--text)" }}>{meta.total}</span> · {meta.orders} ·{" "}
                  <span className="font-semibold" style={{ color: "var(--warn)" }}>{urgentCount} exceptions</span> need eyes before the lunch rush. Everything else is on track.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/daily-ops"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[12.5px] font-medium transition-all hover:brightness-110"
                  style={{ background: "var(--ink)", color: "var(--card)", boxShadow: "var(--shadow-xs)" }}
                >
                  <Play size={14} /> Start Daily Operations
                </Link>
                <Link
                  href="/reports"
                  className="surface inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[12.5px] font-medium transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--card-elev)]"
                >
                  <FileText size={14} /> Morning brief
                </Link>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 border-t pt-4 sm:grid-cols-3" style={{ borderColor: "var(--border)" }}>
              <div className="py-2.5 sm:py-0 sm:pr-6">
                <p className="text-[8.5px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--muted)" }}>Occupancy</p>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <p className="display text-[26px] font-semibold leading-none tracking-[-0.03em] tnum">{OCCUPANCY_PCT}%</p>
                  <p className="text-[10px] font-semibold" style={{ color: "var(--good)" }}>+9 pts vs Tue</p>
                </div>
              </div>
              <div className="border-t py-2.5 sm:border-t-0 sm:border-l sm:px-6 sm:py-0" style={{ borderColor: "var(--border)" }}>
                <p className="text-[8.5px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--muted)" }}>Avg. ticket</p>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <p className="display text-[26px] font-semibold leading-none tracking-[-0.03em] tnum">₹376</p>
                  <p className="text-[10px] font-semibold" style={{ color: "var(--good)" }}>+4.1%</p>
                </div>
              </div>
              <div className="border-t py-2.5 sm:border-t-0 sm:border-l sm:pl-6 sm:py-0" style={{ borderColor: "var(--border)" }}>
                <p className="text-[8.5px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--muted)" }}>KOT live</p>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <p className="display text-[26px] font-semibold leading-none tracking-[-0.03em] tnum">14</p>
                  <p className="text-[10px] font-semibold" style={{ color: "var(--warn)" }}>2 breaching SLA</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Overview KPIs */}
        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 xl:col-span-12 xl:grid-cols-6">
          {kpis.map((kpi) => {
            const badge = KPI_BADGES[kpi.id];
            const positive = kpi.id === "revenue" || kpi.id === "orders";
            return (
              <Card key={kpi.id} className="flex h-full min-w-0 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <Badge tone={badge?.tone}>
                    {positive && <ArrowUpRight size={10} />}
                    {badge?.label}
                  </Badge>
                </div>
                <p className="display mt-3 break-words text-[20px] font-semibold leading-none tracking-[-0.03em] tnum sm:text-[22px]">{kpi.value}</p>
                <p className="mt-1.5 text-[10.5px] font-medium leading-snug">{kpi.label}</p>
                <p className="mt-0.5 text-[9px] leading-snug muted">{kpi.delta}</p>
              </Card>
            );
          })}
        </div>

        {/* 02 — revenue pulse */}
        {/* 02 — revenue pulse */}
        <Card className="flex h-full min-w-0 flex-col p-0 xl:col-span-12">
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <ModuleTag index="02">Revenue pulse</ModuleTag>
                <h2 className="display mt-1.5 text-[19px] font-semibold tracking-[-0.025em]">What the room earned.</h2>
                <p className="mt-1 text-[11.5px] muted">Net sales · {meta.tag}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div
                  className="inline-flex items-center gap-0.5 rounded-lg p-0.5"
                  style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
                  role="group"
                  aria-label="Revenue period"
                >
                  {RANGE_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setRange(option)}
                      aria-pressed={range === option}
                      className={cn(
                        "h-7 rounded-md px-2.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] transition-colors",
                        range === option ? "" : "muted hover:text-[var(--text)]"
                      )}
                      style={range === option ? { background: "var(--ink)", color: "var(--card)" } : undefined}
                    >
                      {option}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => toast("Report exported", `${range} revenue · PDF ready (demo)`)}
                  className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-[10px] font-medium transition-colors hover:bg-[var(--card-elev)]"
                  style={{ borderColor: "var(--border)", color: "var(--muted)", background: "var(--card)" }}
                >
                  <Download size={12} /> Export
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-end gap-x-4 gap-y-2">
              <p className="display break-words text-[38px] font-semibold leading-none tracking-[-0.04em] tnum sm:text-[44px]">{meta.total}</p>
              <span className="inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-[10px] font-semibold" style={{ color: "var(--good)", background: "var(--good-bg)", border: "1px solid color-mix(in srgb, var(--good) 16%, transparent)" }}>
                <ArrowUpRight size={11} /> {meta.delta}
              </span>
              <p className="pb-1 text-[10.5px] muted">{meta.caption}</p>
              <span className="ml-auto hidden rounded-full border px-2 py-1 text-[9.5px] muted mono sm:inline" style={{ borderColor: "var(--border)" }}>{meta.orders}</span>
            </div>

            <div className="mt-4 min-w-0 overflow-hidden">
              <RevenueChart data={RANGE_SERIES[range]} />
            </div>
          </div>

          <div className="mt-auto border-t px-5 py-4 sm:px-6" style={{ borderColor: "var(--border)" }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[8.5px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--muted)" }}>Channel mix</p>
              <p className="text-[9.5px] muted">{meta.note}</p>
            </div>
            <div
              className="mt-2.5 flex h-1.5 w-full overflow-hidden rounded-full"
              role="img"
              aria-label={channelSplit.map((channel) => `${channel.name} ${Math.round((channel.value / total) * 100)} percent`).join(", ")}
              style={{ background: "var(--border)" }}
            >
              {channelSplit.map((channel, index) => (
                <span
                  key={channel.name}
                  style={{ width: `${(channel.value / total) * 100}%`, background: CHANNEL_COLORS[index % CHANNEL_COLORS.length] }}
                />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[9.5px] muted">
              {channelSplit.map((channel, index) => (
                <span key={channel.name} className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: CHANNEL_COLORS[index % CHANNEL_COLORS.length] }} aria-hidden />
                  <span className="font-medium" style={{ color: "var(--text)" }}>{channel.name}</span>
                  <span className="tnum">{Math.round((channel.value / total) * 100)}%</span>
                  <span className="hidden tnum sm:inline" style={{ color: "var(--muted)" }}>{inr(channel.value)}</span>
                </span>
              ))}
            </div>
          </div>
        </Card>

        {/* 03 — kitchen SLA */}
        <Card className="flex h-full min-w-0 flex-col p-5 xl:col-span-4">
          <div className="flex items-start justify-between gap-2">
            <ModuleTag index="03">Kitchen SLA</ModuleTag>
            <Badge tone="warn">2 over</Badge>
          </div>

          <div className="mt-3 flex items-end justify-between gap-3">
            <div>
              <p className="display text-[32px] font-semibold leading-none tracking-[-0.04em] tnum">14</p>
              <p className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>Live tickets</p>
            </div>
            <div className="text-right">
              <p className="display text-[20px] font-semibold leading-none tnum" style={{ color: "var(--good)" }}>82%</p>
              <p className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>Within 12m</p>
            </div>
          </div>
          <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full" style={{ background: "var(--card-elev)" }} aria-hidden>
            <span style={{ width: "82%", background: "var(--good)" }} />
            <span className="flex-1" style={{ background: "var(--bad)" }} />
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[8.5px] muted">
            <span>12 inside</span>
            <span className="inline-flex items-center gap-1"><Timer size={9} /> 12m window</span>
            <span style={{ color: "var(--bad)" }}>2 over</span>
          </div>

          <ul className="mt-4 flex-1 space-y-2.5" aria-label="Open kitchen tickets">
            {KITCHEN_QUEUE.map((ticket) => (
              <li key={ticket.id} aria-label={`${ticket.id}, ${ticket.items} items, ${ticket.mins} minutes, ${ticket.state === "breach" ? "past SLA" : "within SLA"}`}>
                <div className="flex items-center gap-2">
                  <span className="mono w-10 shrink-0 text-[10px] font-medium tnum">{ticket.id}</span>
                  <span className="min-w-0 flex-1 truncate text-[9.5px] muted">{ticket.items} items</span>
                  <span className="mono shrink-0 text-[10px] font-medium tnum" style={{ color: ticket.state === "breach" ? "var(--bad)" : "var(--muted)" }}>{ticket.mins}m</span>
                  {ticket.state === "breach" && (
                    <span className="shrink-0 rounded px-1 py-0.5 text-[6.5px] font-bold tracking-[0.06em]" style={{ color: "var(--bad)", background: "var(--bad-bg)" }}>LATE</span>
                  )}
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full" style={{ background: "var(--card-elev)" }}>
                  <span
                    className="block h-full rounded-full"
                    style={{
                      width: `${Math.min(100, Math.round((ticket.mins / 16) * 100))}%`,
                      background: ticket.state === "breach" ? "var(--bad)" : "var(--good)",
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between gap-2 border-t pt-3" style={{ borderColor: "var(--border)" }}>
            <span className="inline-flex items-center gap-1.5 text-[10px] muted"><ChefHat size={11} /> Food cost</span>
            <span className="text-[10.5px] font-semibold tnum" style={{ color: "var(--bad)" }}>{foodCostKpi?.value}</span>
            <Link href="/wastage" className="inline-flex items-center gap-0.5 text-[9.5px] font-medium transition-colors hover:underline" style={{ color: "var(--brand)" }}>
              Review <ArrowUpRight size={10} />
            </Link>
          </div>
        </Card>

        {/* 04 — table occupancy */}
        <Card className="flex h-full min-w-0 flex-col p-5 xl:col-span-3">
          <div className="flex items-start justify-between gap-2">
            <ModuleTag index="04">Table occupancy</ModuleTag>
            <Armchair size={14} aria-hidden style={{ color: "var(--muted)" }} />
          </div>

          <div className="mt-3 flex items-end gap-2">
            <p className="display text-[36px] font-semibold leading-none tracking-[-0.04em] tnum">
              {OCCUPANCY_PCT}<span className="text-[17px] muted">%</span>
            </p>
            <span className="mb-1 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-semibold" style={{ color: "var(--good)", background: "var(--good-bg)" }}>
              <ArrowUpRight size={9} /> 9 pts
            </span>
          </div>
          <p className="mt-1 text-[10.5px] muted">{OCCUPIED_TABLES} of {ALL_TABLES.length} seated · vs last Tue</p>

          <div className="mt-4 flex-1 space-y-2.5">
            {FLOOR_ZONES.map((zone, index) => {
              const zoneOccupied = zone.tables.filter(isOccupied).length;
              const tint = ["var(--kpi-indigo)", "var(--kpi-teal)", "var(--kpi-orange)"][index];
              return (
                <div key={zone.name}>
                  <div className="flex items-center justify-between gap-2 text-[9.5px]">
                    <span className="truncate font-medium">{zone.name}</span>
                    <span className="mono shrink-0 tnum" style={{ color: "var(--muted)" }}>{zoneOccupied}/{zone.tables.length}</span>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full" style={{ background: "var(--card-elev)" }}>
                    <span className="block h-full rounded-full" style={{ width: `${(zoneOccupied / zone.tables.length) * 100}%`, background: tint }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 border-t pt-3" style={{ borderColor: "var(--border)" }}>
            <div>
              <p className="text-[8px] font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>Avg turn</p>
              <p className="display mt-1 text-[16px] font-semibold tnum">42m</p>
            </div>
            <div>
              <p className="text-[8px] font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>Waitlist</p>
              <p className="display mt-1 text-[16px] font-semibold tnum">03</p>
            </div>
          </div>

          <Link href="/orders" className="mt-3 inline-flex items-center gap-0.5 text-[10px] font-medium transition-colors hover:underline" style={{ color: "var(--brand)" }}>
            Floor board <ArrowUpRight size={11} />
          </Link>
        </Card>

        {/* 05 — vertical exception rail */}
        <Card className="flex h-full min-w-0 flex-col p-0 xl:col-span-5 xl:row-span-2">
          <div className="border-b p-5 sm:p-6" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <ModuleTag index="05">Exception rail</ModuleTag>
                <h2 id="exceptions-heading" className="display mt-1.5 text-[20px] font-semibold tracking-[-0.025em]">The short list.</h2>
                <p className="mt-1 max-w-[48ch] text-[11.5px] leading-relaxed muted">
                  Approvals and alerts that need a name on them before the next service push.
                </p>
              </div>
              {urgentCount > 0 ? (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold" style={{ color: "var(--bad)", background: "var(--bad-bg)", border: "1px solid color-mix(in srgb, var(--bad) 18%, transparent)" }}>
                  <span className="relative flex h-1.5 w-1.5" aria-hidden>
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-50" style={{ background: "var(--bad)" }} />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: "var(--bad)" }} />
                  </span>
                  {urgentCount} urgent
                </span>
              ) : (
                <Badge tone="good"><CheckCircle2 size={10} /> No urgent</Badge>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[9.5px] muted">
              <span><span className="mono font-semibold tnum" style={{ color: "var(--text)" }}>{openApprovals}</span> approvals open</span>
              <span aria-hidden className="h-3 w-px" style={{ background: "var(--border-strong)" }} />
              <span><span className="mono font-semibold tnum" style={{ color: "var(--text)" }}>{activeAlerts.length}</span> alerts watching</span>
              <Link href="/approvals" className="ml-auto inline-flex items-center gap-1 font-medium transition-colors hover:underline" style={{ color: "var(--brand)" }}>
                <Inbox size={11} /> Inbox <ArrowUpRight size={10} />
              </Link>
            </div>
          </div>

          <div className="flex-1 space-y-5 p-4 sm:p-5">
            <section aria-labelledby="approvals-heading">
              <div className="flex items-center justify-between gap-2">
                <h3 id="approvals-heading" className="text-[8.5px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--muted)" }}>
                  Approvals / decisions
                </h3>
                <Link href="/approvals" className="inline-flex items-center gap-0.5 text-[9px] font-medium muted transition-colors hover:text-[var(--text)]">
                  All {openApprovals} <ArrowUpRight size={10} />
                </Link>
              </div>

              <ul className="mt-2.5 space-y-2">
                {visibleApprovals.map((item) => {
                  const meta = APPROVAL_META[item.type];
                  const priority = item.priority === "High";
                  const choice = decided[item.id];
                  return (
                    <li
                      key={item.id}
                      className={cn("relative overflow-hidden rounded-xl border p-3 pl-3.5 transition-colors", !choice && "hover:border-[var(--border-strong)]")}
                      style={{
                        borderColor: choice
                          ? choice === "Approved"
                            ? "color-mix(in srgb, var(--good) 24%, var(--border))"
                            : "color-mix(in srgb, var(--bad) 22%, var(--border))"
                          : priority
                            ? "color-mix(in srgb, var(--bad) 20%, var(--border))"
                            : "var(--border)",
                        background: choice
                          ? choice === "Approved"
                            ? "color-mix(in srgb, var(--good) 4%, var(--card))"
                            : "color-mix(in srgb, var(--bad) 3%, var(--card))"
                          : "var(--card-elev)",
                      }}
                    >
                      <span
                        aria-hidden
                        className="absolute inset-y-3 left-0 w-[2px] rounded-full"
                        style={{
                          background: priority && !choice
                            ? "var(--bad)"
                            : choice === "Approved"
                              ? "var(--good)"
                              : choice === "Rejected"
                                ? "var(--bad)"
                                : "var(--border-strong)",
                        }}
                      />
                      <div className="flex items-start gap-2.5">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg" style={{ background: `color-mix(in srgb, ${meta?.tint ?? "var(--brand)"} 11%, transparent)`, color: meta?.tint ?? "var(--brand)" }}>
                          {meta?.icon ?? <ClipboardCheck size={13} />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-[11.5px] font-semibold" title={`${item.type} · ${item.id}`}>{item.type}</p>
                              <p className="mt-0.5 truncate text-[9.5px] muted">{item.detail} · {item.by}</p>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="text-[10.5px] font-semibold tnum">{item.amount}</p>
                              <p className="mt-0.5 inline-flex items-center gap-0.5 mono text-[8px] muted"><Clock3 size={8} /> {item.age}</p>
                            </div>
                          </div>

                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="mono text-[8px] tracking-[0.04em]" style={{ color: "var(--muted)" }}>
                              {item.id}{priority && !choice ? " · urgent" : ""}
                            </span>
                            {choice ? (
                              <motion.span
                                initial={{ opacity: 0, scale: 0.88 }}
                                animate={{ opacity: 1, scale: 1 }}
                                role="status"
                                className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[8.5px] font-semibold"
                                style={{
                                  color: choice === "Approved" ? "var(--good)" : "var(--bad)",
                                  background: choice === "Approved" ? "var(--good-bg)" : "var(--bad-bg)",
                                }}
                              >
                                {choice === "Approved" ? <CheckCircle2 size={10} /> : <X size={10} />} {choice}
                              </motion.span>
                            ) : (
                              <span className="flex items-center gap-1.5">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="primary"
                                  className="h-7 px-2.5 text-[10px]"
                                  aria-label={`Approve ${item.type} ${item.id}`}
                                  onClick={() => {
                                    setDecided((current) => ({ ...current, [item.id]: "Approved" }));
                                    toast(`${item.id} approved`, item.detail);
                                  }}
                                >
                                  <Check size={11} strokeWidth={2.6} /> Approve
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  className="h-7 px-2.5 text-[10px]"
                                  aria-label={`Decline ${item.type} ${item.id}`}
                                  onClick={() => {
                                    setDecided((current) => ({ ...current, [item.id]: "Rejected" }));
                                    toast(`${item.id} declined`, "Reason requested from requester");
                                  }}
                                >
                                  <X size={11} /> Decline
                                </Button>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <div className="h-px w-full" style={{ background: "var(--border)" }} />

            <section aria-labelledby="alerts-heading">
              <div className="flex items-center justify-between gap-2">
                <h3 id="alerts-heading" className="text-[8.5px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--muted)" }}>
                  Watchlist / alerts
                </h3>
                <Link href="/alerts" className="inline-flex items-center gap-0.5 text-[9px] font-medium muted transition-colors hover:text-[var(--text)]">
                  Alert inbox <ArrowUpRight size={10} />
                </Link>
              </div>

              {railAlerts.length > 0 ? (
                <ul className="mt-2.5 space-y-2">
                  {railAlerts.map((alert) => {
                    const severityColor = alert.sev === "critical" ? "var(--bad)" : alert.sev === "warning" ? "var(--warn)" : "var(--info)";
                    return (
                      <li key={alert.id} className="rounded-xl border p-3" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: severityColor }} aria-hidden />
                            <div className="min-w-0">
                              <p className="truncate text-[11px] font-semibold" title={alert.title}>{alert.title}</p>
                              <p className="mt-0.5 line-clamp-1 text-[9.5px] muted" title={alert.desc}>{alert.desc}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => dismissAlert(alert.id, alert.title)}
                            aria-label={`Dismiss alert ${alert.id}: ${alert.title}`}
                            className="grid h-6 w-6 shrink-0 place-items-center rounded-md transition-colors hover:bg-[var(--card-elev)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                          >
                            <X size={11} style={{ color: "var(--muted)" }} />
                          </button>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2 pl-3.5 text-[8px]">
                          <span className="mono font-semibold uppercase tracking-[0.06em]" style={{ color: severityColor }}>{alert.sev}</span>
                          <span aria-hidden style={{ color: "var(--muted)" }}>·</span>
                          <span className="mono truncate muted">{alert.id} · {alert.branch}</span>
                          <Link href="/alerts" aria-label={`Review alert ${alert.id}: ${alert.title}`} className="ml-auto inline-flex shrink-0 items-center gap-0.5 font-medium transition-colors hover:underline" style={{ color: "var(--brand)" }}>
                            Review <ChevronRight size={9} />
                          </Link>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="mt-2.5 rounded-xl border border-dashed p-5 text-center" style={{ borderColor: "var(--border-strong)" }}>
                  <CheckCircle2 size={18} className="mx-auto" style={{ color: "var(--good)" }} />
                  <p className="mt-2 text-[11.5px] font-medium">Watchlist clear.</p>
                  <p className="mt-0.5 text-[10px] muted">Every alert has a decision or an owner.</p>
                </div>
              )}
            </section>
          </div>

          <div className="border-t px-5 py-3.5" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center justify-between gap-2 text-[8px] font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>
              <span>Approval progress</span>
              <span className="mono tnum">{decidedCount} / {approvalTotal}</span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
              <motion.div
                className="h-full rounded-full"
                initial={false}
                animate={{ width: `${(decidedCount / approvalTotal) * 100}%` }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                style={{ background: "var(--brand-gradient)" }}
              />
            </div>
          </div>
        </Card>

        {/* 06 — AI brief */}
        <Card className="flex h-full min-w-0 flex-col p-0 xl:col-span-4">
          <div className="p-5 pb-3">
            <div className="flex items-start justify-between gap-2">
              <ModuleTag index="06">AI brief</ModuleTag>
              <span className="inline-flex items-center gap-1 text-[9px] font-medium" style={{ color: "var(--brand)" }}>
                <Sparkles size={11} /> Grounded
              </span>
            </div>
            <h2 className="display mt-1.5 text-[19px] font-semibold tracking-[-0.025em]">Read between the lines.</h2>
            <p className="mt-1 text-[11px] leading-relaxed muted">Patterns from today. Suggestions, never accusations.</p>
          </div>

          <div className="flex flex-1 flex-col gap-2.5 px-5 pb-4">
            {openSignals.length > 0 ? openSignals.map((signal) => (
              <article key={signal.id} className="rounded-xl border p-3" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="break-words text-[11.5px] font-semibold leading-snug">{signal.title}</p>
                    <p className="mt-1 break-words text-[10px] leading-relaxed muted">{signal.what}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDismissed((current) => [...current, signal.id])}
                    aria-label={`Dismiss insight: ${signal.title}`}
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-md transition-colors hover:bg-[var(--card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                  >
                    <X size={11} style={{ color: "var(--muted)" }} />
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="rounded-full px-1.5 py-0.5 text-[7.5px] font-medium" style={{ color: "var(--warn)", background: "var(--warn-bg)" }}>{signal.impact}</span>
                  <span className="mono text-[7.5px] muted">{signal.detector}</span>
                  <Link href={signal.href} className="ml-auto inline-flex items-center gap-0.5 text-[9px] font-medium transition-colors hover:underline" style={{ color: "var(--brand)" }}>
                    {signal.action} <ArrowUpRight size={9} />
                  </Link>
                </div>
              </article>
            )) : (
              <div className="rounded-xl border border-dashed p-4 text-center" style={{ borderColor: "var(--border-strong)" }}>
                <CheckCircle2 size={17} className="mx-auto" style={{ color: "var(--good)" }} />
                <p className="mt-2 text-[11px] font-medium">Signals clear.</p>
                <p className="mt-0.5 text-[9.5px] muted">Ask the deck anything below.</p>
              </div>
            )}

            {aiA ? (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border p-3"
                style={{ borderColor: "color-mix(in srgb, var(--brand) 20%, var(--border))", background: "color-mix(in srgb, var(--brand) 4%, var(--card))" }}
              >
                <p className="flex items-center gap-1 text-[7.5px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--brand)" }}>
                  <Sparkles size={10} /> Deck answer
                </p>
                <p className="mt-1.5 break-words text-[10px] leading-relaxed">{aiA}</p>
              </div>
            ) : null}
          </div>

          <div className="border-t p-4 sm:p-5" style={{ borderColor: "var(--border)" }}>
            <label htmlFor="ai-brief-input" className="sr-only">Ask the AI brief</label>
            <div className="flex h-10 items-center gap-2 rounded-xl pl-3 pr-1" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
              <input
                id="ai-brief-input"
                value={aiQ}
                onChange={(event) => setAiQ(event.target.value)}
                onKeyDown={(event) => { if (event.key === "Enter") askAi(); }}
                placeholder="Ask: why is food cost high?"
                className="h-full min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-[var(--faint)]"
                aria-describedby="ai-brief-note"
              />
              <button
                type="button"
                onClick={() => askAi()}
                aria-label="Send question"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white transition-all hover:brightness-110 active:brightness-95"
                style={{ background: "var(--brand-solid)" }}
              >
                <Send size={13} />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { label: "Food cost", question: "Why is food cost high?" },
                { label: "Wastage", question: "What is driving wastage?" },
                { label: "Cash risk", question: "Any cash risk today?" },
              ].map((prompt) => (
                <button
                  key={prompt.label}
                  type="button"
                  onClick={() => askAi(prompt.question)}
                  className="rounded-full border px-2 py-1 text-[8.5px] font-medium transition-colors hover:bg-[var(--card-elev)]"
                  style={{ borderColor: "var(--border)", color: "var(--muted)" }}
                >
                  {prompt.label}
                </button>
              ))}
            </div>
            <p id="ai-brief-note" className="mt-2 text-[8px] muted">Grounded in today&apos;s demo data · no external calls</p>
          </div>
        </Card>

        {/* 07 — stock risk */}
        <Card className="flex h-full min-w-0 flex-col p-5 xl:col-span-3">
          <div className="flex items-start justify-between gap-2">
            <ModuleTag index="07">Stock risk</ModuleTag>
            <Badge tone="critical"><AlertTriangle size={9} /> {criticalStock} critical</Badge>
          </div>

          <div className="mt-3 flex items-end justify-between gap-2">
            <div>
              <p className="display text-[32px] font-semibold leading-none tracking-[-0.04em] tnum">{String(lowStock.length).padStart(2, "0")}</p>
              <p className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>SKUs below par</p>
            </div>
            <p className="max-w-[9ch] text-right text-[9.5px] leading-snug muted">of {inventory.length} tracked lines</p>
          </div>

          <ul className="mt-4 flex-1 space-y-3">
            {lowStock.map((item) => {
              const statusColor = item.status === "critical" ? "var(--bad)" : "var(--warn)";
              return (
                <li key={item.item}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[11px] font-medium" title={item.item}>{item.item}</span>
                    <span className="shrink-0 text-[10px] font-semibold tnum">{item.stock}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2 text-[8.5px] muted">
                    <span>par {item.min}</span>
                    <span className="font-semibold uppercase tracking-[0.05em]" style={{ color: statusColor }}>
                      {item.status === "critical" ? "Critical" : "Low"}
                    </span>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full" style={{ background: "var(--card-elev)" }}>
                    <span className="block h-full rounded-full" style={{ width: `${parWidth(item.stock, item.min)}%`, background: statusColor }} />
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 rounded-lg px-2.5 py-2" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
            <p className="text-[7.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>Cover-out watch</p>
            <p className="mt-1 text-[9.5px] leading-relaxed">Cheese is projected to run out before the 8p push.</p>
          </div>

          <div className="mt-4 border-t pt-3" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center justify-between gap-2 text-[9.5px]">
              <span className="muted">Inventory variance</span>
              <span className="font-semibold tnum" style={{ color: "var(--warn)" }}>{varianceKpi?.value}</span>
            </div>
            <Link href="/purchase-orders" className="mt-2 inline-flex items-center gap-0.5 text-[9.5px] font-medium transition-colors hover:underline" style={{ color: "var(--brand)" }}>
              Raise purchase request <ArrowUpRight size={10} />
            </Link>
          </div>
        </Card>

        {/* 08 — activity stream */}
        <Card className="flex h-full min-w-0 flex-col p-5 xl:col-span-8">
          <div className="flex items-start justify-between gap-2">
            <ModuleTag index="08">Activity stream</ModuleTag>
            <span className="inline-flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.1em]" style={{ color: "var(--good)" }}>
              <LiveDot /> Live
            </span>
          </div>
          <h2 className="display mt-1.5 text-[17px] font-semibold tracking-[-0.02em]">Latest on the floor</h2>
          <ol className="mt-2.5 flex-1" aria-label="Recent activity">
            {activity.slice(0, 5).map((event, index) => (
              <li key={event.id} className="flex gap-2.5 border-b py-2.5 last:border-b-0" style={{ borderColor: "var(--border)" }}>
                <span className="mono w-5 shrink-0 pt-0.5 text-[8.5px]" style={{ color: "var(--muted)" }}>{String(index + 1).padStart(2, "0")}</span>
                <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: index === 0 ? "var(--brand)" : "var(--border-strong)" }} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="break-words text-[11px] leading-snug">{event.text}</p>
                  <p className="mt-0.5 truncate text-[8.5px] muted">{event.user} · {event.branch}</p>
                </div>
                <span className="mono shrink-0 pt-0.5 text-[8px] muted">{event.ago}</span>
              </li>
            ))}
          </ol>
          <Link href="/audit" className="mt-3 inline-flex items-center gap-0.5 text-[9.5px] font-medium transition-colors hover:underline" style={{ color: "var(--brand)" }}>
            Full audit trail <ArrowUpRight size={10} />
          </Link>
        </Card>

        {/* 09 — quick actions */}
        <Card className="flex h-full min-w-0 flex-col p-5 xl:col-span-4">
          <div className="flex items-start justify-between gap-2">
            <ModuleTag index="09">Quick actions</ModuleTag>
            <kbd className="mono rounded border px-1.5 py-0.5 text-[8px]" style={{ borderColor: "var(--border)", background: "var(--card-elev)", color: "var(--muted)" }}>⌘K</kbd>
          </div>
          <h2 className="display mt-1.5 text-[17px] font-semibold tracking-[-0.02em]">Move first.</h2>
          <div className="mt-3 grid flex-1 grid-cols-2 gap-2">
            {QUICK_ACTIONS.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="group flex min-h-[72px] min-w-0 flex-col justify-between rounded-xl border p-2.5 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--card-elev)]"
                style={{ borderColor: "var(--border)" }}
              >
                <span className="grid h-7 w-7 place-items-center rounded-lg" style={{ background: `color-mix(in srgb, ${action.tint} 11%, transparent)`, color: action.tint }} aria-hidden>
                  {action.icon}
                </span>
                <span className="mt-2 min-w-0">
                  <span className="block truncate text-[10.5px] font-medium leading-tight">{action.label}</span>
                  <span className="mt-0.5 block truncate text-[8px] font-semibold uppercase tracking-[0.08em]" style={{ color: "var(--muted)" }}>{action.note}</span>
                </span>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <footer className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-4 text-[9.5px] muted" style={{ borderColor: "var(--border)" }} aria-label="System status">
        <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--good)" }} aria-hidden /> POS link · 42ms</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--good)" }} aria-hidden /> Zomato · synced</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--warn)" }} aria-hidden /> Tally · 12 queued</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--warn)" }} aria-hidden /> CCTV · 2 offline</span>
        <span className="hidden sm:inline">Branch 02 · onboarding 24%</span>
        <Link href="/integrations" className="ml-auto inline-flex items-center gap-0.5 font-medium transition-colors hover:underline" style={{ color: "var(--brand)" }}>
          System diagnostics <ArrowUpRight size={10} />
        </Link>
      </footer>
    </div>
  );
}


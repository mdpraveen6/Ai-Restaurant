"use client";

import { Fragment, useState, type ReactNode } from "react";
import {
  ArrowLeftRight,
  Banknote,
  Bike,
  CheckCircle2,
  ChevronDown,
  Clock3,
  CreditCard,
  ReceiptText,
  Scale,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Target,
  TrendingDown,
  TriangleAlert,
} from "lucide-react";
import { Badge, Button, Card, Input, SectionTitle } from "@/components/ui";
import { LiveDot, NeuToggle } from "@/components/effects";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

type Fee = { label: string; amount: number };
type Row = {
  method: string;
  pos: number;
  fees: Fee[];
  settled: number;
  status: "Matched" | "Review" | "Settling";
  ref: string;
};

const rows: Row[] = [
  { method: "UPI", pos: 61200, fees: [], settled: 61200, status: "Matched", ref: "UPI-14OCT · bank credit" },
  {
    method: "Card",
    pos: 18900,
    fees: [
      { label: "MDR 0.84%", amount: 159 },
      { label: "GST 18% on MDR", amount: 29 },
    ],
    settled: 18712,
    status: "Matched",
    ref: "HDFC-T+1 · MID 88214",
  },
  {
    method: "Zomato",
    pos: 24850,
    fees: [
      { label: "Commission 16.7%", amount: 4150 },
      { label: "GST 18% on commission", amount: 747 },
      { label: "Withholding (TDS/TCS)", amount: 313 },
    ],
    settled: 19640,
    status: "Settling",
    ref: "ZOM-14OCT-A · NEFT pending",
  },
  {
    method: "Swiggy",
    pos: 18000,
    fees: [
      { label: "Commission 17.1%", amount: 3080 },
      { label: "GST 18% on commission", amount: 554 },
      { label: "Withholding (TDS/TCS)", amount: 46 },
    ],
    settled: 14320,
    status: "Settling",
    ref: "SWG-14OCT-B · NEFT pending",
  },
];

const expectedOf = (row: Row) => row.pos - row.fees.reduce((sum, fee) => sum + fee.amount, 0);
const varianceOf = (row: Row) => row.settled - expectedOf(row);
const feeTotalOf = (row: Row) => row.fees.reduce((sum, fee) => sum + fee.amount, 0);

const FILTERS = ["All", "Matched", "Review", "Settling"] as const;

const METHOD_ICON: Record<string, ReactNode> = {
  UPI: <Smartphone size={15} />,
  Card: <CreditCard size={15} />,
  Zomato: <ShoppingBag size={15} />,
  Swiggy: <Bike size={15} />,
};

const METHOD_TINT: Record<string, string> = {
  UPI: "var(--kpi-indigo)",
  Card: "var(--kpi-blue)",
  Zomato: "var(--kpi-rose)",
  Swiggy: "var(--kpi-orange)",
};

const inr = (n: number) => (n < 0 ? "−" : "") + "₹" + Math.abs(n).toLocaleString("en-IN");

const feeGroupTotal = (match: (label: string) => boolean) =>
  rows.reduce(
    (sum, row) => sum + row.fees.filter((fee) => match(fee.label)).reduce((a, fee) => a + fee.amount, 0),
    0
  );

const FEE_GROUPS = [
  { label: "Card MDR", tone: "var(--kpi-blue)", amount: feeGroupTotal((label) => label.startsWith("MDR")) },
  {
    label: "Platform commission",
    tone: "var(--kpi-indigo)",
    amount: feeGroupTotal((label) => label.startsWith("Commission")),
  },
  {
    label: "GST on fees",
    tone: "var(--kpi-violet)",
    amount: feeGroupTotal((label) => label.startsWith("GST")),
  },
  {
    label: "Withholding (TDS/TCS)",
    tone: "var(--kpi-rose)",
    amount: feeGroupTotal((label) => label.startsWith("Withholding")),
  },
];

function MatchGauge({ value }: { value: number }) {
  const ratio = Math.max(0, Math.min(100, value)) / 100;
  const cx = 120;
  const cy = 112;
  const radius = 86;
  const arcLength = Math.PI * radius;
  const angle = Math.PI - ratio * Math.PI;
  const endX = cx + radius * Math.cos(angle);
  const endY = cy - radius * Math.sin(angle);
  const ticks = Array.from({ length: 9 }, (_, index) => {
    const t = index / 8;
    const tickAngle = Math.PI - t * Math.PI;
    return {
      x1: cx + (radius - 10) * Math.cos(tickAngle),
      y1: cy - (radius - 10) * Math.sin(tickAngle),
      x2: cx + (radius - 4) * Math.cos(tickAngle),
      y2: cy - (radius - 4) * Math.sin(tickAngle),
      active: t <= ratio,
    };
  });

  return (
    <div className="mx-auto w-full max-w-[300px] min-w-0">
      <div className="relative">
        <svg
          viewBox="0 0 240 132"
          className="h-auto w-full"
          role="img"
          aria-label={`Match rate ${value} percent`}
        >
          <defs>
            <linearGradient id="recon-gauge" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--kpi-indigo)" />
              <stop offset="62%" stopColor="var(--kpi-violet)" />
              <stop offset="100%" stopColor="var(--kpi-teal)" />
            </linearGradient>
          </defs>
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="var(--border)"
            strokeWidth={12}
            strokeLinecap="round"
          />
          {ticks.map((tick, index) => (
            <line
              key={index}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              stroke={tick.active ? "color-mix(in srgb, var(--kpi-indigo) 55%, var(--border))" : "var(--border)"}
              strokeWidth={1.5}
              strokeLinecap="round"
            />
          ))}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="url(#recon-gauge)"
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={`${arcLength * ratio} ${arcLength}`}
            style={{ transition: "stroke-dasharray 0.6s ease-out" }}
          />
          <circle cx={endX} cy={endY} r={6} fill="var(--card)" stroke="var(--kpi-teal)" strokeWidth={3} />
        </svg>
        <div className="absolute inset-x-0 bottom-5 text-center">
          <p className="display text-[36px] font-extrabold leading-none tabular-nums">
            {value}
            <span className="text-[18px] font-bold">%</span>
          </p>
          <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.16em] muted">match rate</p>
        </div>
      </div>
      <div className="mono mt-1 flex justify-between px-1 text-[8.5px] muted">
        <span>0%</span>
        <span>target 98%</span>
        <span>100%</span>
      </div>
    </div>
  );
}

export default function Reconciliation() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [open, setOpen] = useState<string | null>("Card");

  const filtered = rows.filter(
    (row) =>
      (filter === "All" || row.status === filter) &&
      (!q || `${row.method} ${row.status} ${row.ref}`.toLowerCase().includes(q.toLowerCase()))
  );

  const posTotal = filtered.reduce((sum, row) => sum + row.pos, 0);
  const feeTotal = filtered.reduce((sum, row) => sum + feeTotalOf(row), 0);
  const expectedTotal = filtered.reduce((sum, row) => sum + expectedOf(row), 0);
  const settledTotal = filtered.reduce((sum, row) => sum + row.settled, 0);
  const openVariance = filtered.reduce((sum, row) => sum + varianceOf(row), 0);

  const grossAll = rows.reduce((sum, row) => sum + row.pos, 0);
  const feesAll = rows.reduce((sum, row) => sum + feeTotalOf(row), 0);
  const expectedAll = rows.reduce((sum, row) => sum + expectedOf(row), 0);
  const pendingPayout = rows
    .filter((row) => row.status === "Settling")
    .reduce((sum, row) => sum + (row.pos - row.settled), 0);
  const settledToday = rows.reduce((sum, row) => sum + row.settled, 0);
  const matchRate = Math.round((rows.filter((row) => varianceOf(row) === 0).length / rows.length) * 100);
  const needReview = rows.filter((row) => varianceOf(row) !== 0).length;
  const matchedMethods = rows.filter((row) => varianceOf(row) === 0).length;
  const effectiveFeeRate = grossAll ? (feesAll / grossAll) * 100 : 0;
  const maxFeeGroup = Math.max(...FEE_GROUPS.map((group) => group.amount), 1);
  const clearedPct = settledToday + pendingPayout ? (settledToday / (settledToday + pendingPayout)) * 100 : 0;

  const toggleRow = (method: string) => setOpen((current) => (current === method ? null : method));

  return (
    <div className="fade-up min-w-0 max-w-full">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="live-dot" aria-hidden />
            <span
              className="mono text-[9.5px] font-bold uppercase tracking-[0.18em]"
              style={{ color: "var(--brand)" }}
            >
              Settlement control tower
            </span>
            <span aria-hidden className="h-3 w-px" style={{ background: "var(--border-strong)" }} />
            <span className="mono text-[9.5px] uppercase tracking-[0.1em] muted">Cut-off 11:59p</span>
          </div>
          <h1 className="display text-[24px] font-extrabold tracking-tight break-words sm:text-[27px]">
            Reconciliation
          </h1>
          <p className="mt-1 max-w-[68ch] text-[13px] muted">
            POS vs UPI, card and delivery settlements — every fee itemised, every payout accounted for.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold"
            style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
          >
            <ReceiptText size={11} style={{ color: "var(--kpi-indigo)" }} /> {rows.length} settlement files
          </span>
          <Button variant="secondary" size="sm" onClick={() => toast("Settlements pulled", "4 files matched (demo)")}>
            <ArrowLeftRight size={14} /> Pull settlements
          </Button>
        </div>
      </header>

      <div className="mb-3.5 grid min-w-0 grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-12">
        <Card className="relative min-w-0 overflow-hidden xl:col-span-5">
          <div
            aria-hidden
            className="h-[3px] w-full"
            style={{
              background:
                "linear-gradient(90deg, var(--kpi-indigo), color-mix(in srgb, var(--kpi-indigo) 10%, transparent))",
            }}
          />
          <div className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                  style={{ color: "var(--kpi-indigo)", background: "color-mix(in srgb, var(--kpi-indigo) 10%, transparent)" }}
                >
                  <Target size={15} />
                </span>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] muted">Match rate</p>
                  <p className="text-[11px] muted">Across all settlement methods</p>
                </div>
              </div>
              <Badge tone={needReview === 0 ? "good" : "warn"}>
                <LiveDot />
                &nbsp;{needReview === 0 ? "On target" : `${needReview} to review`}
              </Badge>
            </div>
            <div className="mt-2">
              <MatchGauge value={matchRate} />
            </div>
            <div
              className="mt-3 grid grid-cols-3 overflow-hidden rounded-lg border"
              style={{ borderColor: "var(--border)" }}
            >
              {[
                { label: "Matched", value: `${matchedMethods}/${rows.length}` },
                { label: "Open variance", value: openVariance === 0 ? "₹0" : inr(openVariance) },
                { label: "Target", value: "≥98%" },
              ].map((stat, index) => (
                <div
                  key={stat.label}
                  className={cn("min-w-0 px-2.5 py-2", index > 0 && "border-l")}
                  style={{ borderColor: "var(--border)" }}
                >
                  <p className="truncate text-[8.5px] font-bold uppercase tracking-[0.08em] muted">{stat.label}</p>
                  <p className="mono mt-0.5 truncate text-[11.5px] font-bold tabular-nums">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="min-w-0 overflow-hidden xl:col-span-3">
          <div className="flex h-full flex-col p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                  style={{ color: "var(--kpi-teal)", background: "color-mix(in srgb, var(--kpi-teal) 10%, transparent)" }}
                >
                  <Banknote size={15} />
                </span>
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] muted">Payout pipeline</p>
              </div>
              <Clock3 size={13} className="muted" />
            </div>
            <p className="display mt-4 break-words text-[25px] font-extrabold leading-none tabular-nums">
              {inr(settledToday)}
            </p>
            <p className="mt-1 text-[10.5px] muted">settled today across {rows.length} methods</p>

            <div className="mt-4">
              <div className="h-2 overflow-hidden rounded-full" style={{ background: "var(--card-elev)" }} aria-hidden>
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${clearedPct}%`,
                    background: "linear-gradient(90deg, var(--kpi-indigo), var(--kpi-teal))",
                  }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 text-[10px]">
                <span className="inline-flex items-center gap-1.5 muted">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--kpi-teal)" }} />
                  Cleared
                </span>
                <span className="inline-flex items-center gap-1.5 muted">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--kpi-violet)" }} />
                  Pending payout
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t pt-3" style={{ borderColor: "var(--border)" }}>
              {[
                { label: "Settled today", value: inr(settledToday), tone: "var(--text)" },
                { label: "Pending payout", value: inr(pendingPayout), tone: "var(--kpi-orange)" },
              ].map((line) => (
                <div key={line.label} className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="min-w-0 truncate muted">{line.label}</span>
                  <span className="mono shrink-0 font-bold tabular-nums" style={{ color: line.tone }}>
                    {line.value}
                  </span>
                </div>
              ))}
              <p className="flex items-center gap-1.5 text-[10px] muted">
                <Clock3 size={10} /> NEFT window 11:30p · T+1 bank credit
              </p>
            </div>
          </div>
        </Card>

        <Card className="min-w-0 overflow-hidden sm:col-span-2 xl:col-span-4">
          <div className="flex h-full flex-col p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                  style={{ color: "var(--kpi-rose)", background: "color-mix(in srgb, var(--kpi-rose) 10%, transparent)" }}
                >
                  <TrendingDown size={15} />
                </span>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] muted">Fee waterfall</p>
                  <p className="text-[11px] muted">Gross POS to net expected</p>
                </div>
              </div>
              <Badge tone="neutral">{effectiveFeeRate.toFixed(1)}% drag</Badge>
            </div>

            <div className="mt-3 rounded-lg px-3 py-2.5" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[9px] font-bold uppercase tracking-[0.08em] muted">Gross POS</span>
                <span className="mono text-[12px] font-bold tabular-nums">{inr(grossAll)}</span>
              </div>
              <div className="mt-2 flex h-2 overflow-hidden rounded-full" style={{ background: "var(--card)" }} aria-hidden>
                <span
                  className="block h-full"
                  style={{ width: `${100 - effectiveFeeRate}%`, background: "var(--kpi-teal)" }}
                />
                {FEE_GROUPS.map((group) => (
                  <span
                    key={group.label}
                    className="block h-full"
                    style={{ width: `${(group.amount / grossAll) * 100}%`, background: group.tone }}
                  />
                ))}
              </div>
            </div>

            <ul className="mt-3 flex-1 space-y-2">
              {FEE_GROUPS.map((group) => (
                <li key={group.label}>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: group.tone }} aria-hidden />
                    <span className="min-w-0 flex-1 truncate text-[11px] font-medium">{group.label}</span>
                    <span className="mono shrink-0 text-[10px] font-bold tabular-nums" style={{ color: group.tone }}>
                      −{inr(group.amount).replace("−", "")}
                    </span>
                  </div>
                  <div
                    className="ml-3.5 mt-1 h-1 overflow-hidden rounded-full"
                    style={{ background: "var(--card-elev)" }}
                    aria-hidden
                  >
                    <span
                      className="block h-full rounded-full"
                      style={{ width: `${(group.amount / maxFeeGroup) * 100}%`, background: group.tone }}
                    />
                  </div>
                </li>
              ))}
            </ul>

            <div
              className="mt-3 flex items-center justify-between gap-2 border-t pt-2.5"
              style={{ borderColor: "var(--border)" }}
            >
              <span className="text-[9px] font-bold uppercase tracking-[0.08em] muted">Net expected</span>
              <span className="mono text-[13px] font-extrabold tabular-nums">{inr(expectedAll)}</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-3.5 xl:grid-cols-[minmax(0,1fr)_342px]">
        <Card className="min-w-0 overflow-hidden">
          <div className="border-b px-4 pb-3.5 pt-4 sm:px-5" style={{ borderColor: "var(--border)" }}>
            <div className="flex flex-wrap items-start gap-3">
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white"
                style={{
                  background: "linear-gradient(135deg, #4338ca, #6366f1)",
                  boxShadow: "0 10px 22px -12px color-mix(in srgb, var(--brand) 60%, transparent)",
                }}
              >
                <ArrowLeftRight size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <SectionTitle
                  title="Settlement matching"
                  sub="Expected payout vs actual payout — expand a method for the fee break-up"
                  action={
                    needReview === 0 ? (
                      <Badge tone="good">
                        <LiveDot />&nbsp;All reconciled
                      </Badge>
                    ) : (
                      <Badge tone="warn">
                        <LiveDot />&nbsp;{needReview} need review
                      </Badge>
                    )
                  }
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[180px] max-w-[300px] flex-1">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 muted"
                  aria-hidden
                />
                <Input
                  value={q}
                  onChange={(event) => setQ(event.target.value)}
                  placeholder="Search methods…"
                  aria-label="Search settlements"
                  className="pl-9"
                />
              </div>
              <span className="flex flex-wrap gap-1.5" role="group" aria-label="Status filter">
                {FILTERS.map((option) => (
                  <NeuToggle
                    key={option}
                    label={`${option} settlements`}
                    pressed={filter === option}
                    onClick={() => setFilter(option)}
                  >
                    {option}
                  </NeuToggle>
                ))}
              </span>
            </div>
          </div>

          <div className="max-w-full overflow-x-auto scroll-thin" role="region" aria-label="Settlement table" tabIndex={0}>
            <table className="w-full min-w-[840px] text-sm">
              <caption className="sr-only">Settlement matching by payment method</caption>
              <thead>
                <tr
                  className="border-b text-left text-[9.5px] uppercase tracking-[0.08em] muted"
                  style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}
                >
                  <th scope="col" className="px-4 py-2.5 font-bold">Method</th>
                  <th scope="col" className="whitespace-nowrap px-4 py-2.5 text-right font-bold">POS amount</th>
                  <th scope="col" className="whitespace-nowrap px-4 py-2.5 text-right font-bold">Fees</th>
                  <th scope="col" className="whitespace-nowrap px-4 py-2.5 text-right font-bold">Expected</th>
                  <th scope="col" className="whitespace-nowrap px-4 py-2.5 text-right font-bold">Settled</th>
                  <th scope="col" className="whitespace-nowrap px-4 py-2.5 text-right font-bold">Variance</th>
                  <th scope="col" className="px-4 py-2.5 text-right font-bold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => {
                  const expected = expectedOf(row);
                  const feeSum = feeTotalOf(row);
                  const variance = varianceOf(row);
                  const isOpen = open === row.method;
                  const tint = METHOD_TINT[row.method] ?? "var(--brand)";
                  const panelId = `fee-breakup-${row.method}`;
                  return (
                    <Fragment key={row.method}>
                      <tr
                        onClick={() => toggleRow(row.method)}
                        className="cursor-pointer border-b transition-colors last:border-b-0 hover:bg-[var(--card-elev)]"
                        style={{
                          borderColor: "var(--border)",
                          background: isOpen ? `color-mix(in srgb, ${tint} 4%, var(--card))` : "var(--card)",
                          boxShadow: isOpen ? `inset 3px 0 0 ${tint}` : undefined,
                        }}
                      >
                        <td className="px-4 py-2.5">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              toggleRow(row.method);
                            }}
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            title="View fee break-up"
                            className="flex w-full items-center gap-2.5 rounded-md text-left"
                          >
                            <span
                              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                              style={{
                                color: tint,
                                background: `color-mix(in srgb, ${tint} 10%, transparent)`,
                                border: `1px solid color-mix(in srgb, ${tint} 16%, transparent)`,
                              }}
                              aria-hidden
                            >
                              {METHOD_ICON[row.method]}
                            </span>
                            <span className="min-w-0">
                              <span className="flex items-center gap-1.5 font-bold">
                                <span className="truncate">{row.method}</span>
                                <ChevronDown
                                  size={13}
                                  className={cn("shrink-0 muted transition-transform duration-200", isOpen && "rotate-180")}
                                  aria-hidden
                                />
                              </span>
                              <span className="block truncate text-[10.5px] muted">{row.ref}</span>
                            </span>
                          </button>
                        </td>
                        <td className="mono whitespace-nowrap px-4 py-2.5 text-right font-semibold tabular-nums">
                          {inr(row.pos)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right">
                          <span
                            className="mono font-semibold tabular-nums"
                            style={feeSum ? { color: "var(--kpi-rose)" } : undefined}
                          >
                            {feeSum === 0 ? "—" : `−${inr(feeSum).replace("−", "")}`}
                          </span>
                        </td>
                        <td className="mono whitespace-nowrap px-4 py-2.5 text-right font-semibold tabular-nums">
                          {inr(expected)}
                        </td>
                        <td className="mono whitespace-nowrap px-4 py-2.5 text-right font-semibold tabular-nums">
                          {inr(row.settled)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right">
                          {variance === 0 ? (
                            <span
                              className="inline-flex items-center gap-1 text-[11px] font-bold"
                              style={{ color: "var(--good)" }}
                            >
                              <CheckCircle2 size={12} /> ₹0
                            </span>
                          ) : (
                            <span
                              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold tabular-nums"
                              style={{
                                color: "var(--bad)",
                                background: "var(--bad-bg)",
                                border: "1px solid color-mix(in srgb, var(--bad) 16%, transparent)",
                              }}
                            >
                              <TriangleAlert size={10} /> {inr(variance)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <Badge tone={variance !== 0 ? "bad" : row.status === "Matched" ? "good" : "warn"}>
                            {variance !== 0 ? "Review" : row.status}
                          </Badge>
                        </td>
                      </tr>

                      {isOpen && (
                        <tr id={panelId}>
                          <td colSpan={7} className="p-0">
                            <div className="px-4 py-3.5 sm:px-5" style={{ background: "var(--card-elev)" }}>
                              <div
                                className="min-w-0 rounded-xl border p-3.5"
                                style={{
                                  borderColor: "var(--border)",
                                  background: `linear-gradient(135deg, color-mix(in srgb, ${tint} 4%, var(--card)), var(--card))`,
                                }}
                              >
                                <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
                                  <div className="min-w-0">
                                    <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.1em] muted">
                                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: tint }} />
                                      Fee break-up · {row.method}
                                    </p>
                                    {row.fees.length === 0 ? (
                                      <p className="mt-2 text-[12px] muted">
                                        No fees — UPI settles at par. Expected = POS = Settled.
                                      </p>
                                    ) : (
                                      <ul className="mt-2 space-y-1">
                                        {row.fees.map((fee) => (
                                          <li
                                            key={fee.label}
                                            className="flex justify-between gap-3 rounded-md border px-2.5 py-1.5 text-[11.5px]"
                                            style={{ background: "var(--card)", borderColor: "var(--border)" }}
                                          >
                                            <span className="min-w-0 truncate font-semibold muted">{fee.label}</span>
                                            <span
                                              className="mono shrink-0 whitespace-nowrap font-bold tabular-nums"
                                              style={{ color: "var(--kpi-rose)" }}
                                            >
                                              −₹{fee.amount.toLocaleString("en-IN")}
                                            </span>
                                          </li>
                                        ))}
                                        <li
                                          className="mt-1 flex justify-between gap-3 border-t pt-2 text-[11.5px] font-extrabold"
                                          style={{ borderColor: "var(--border)" }}
                                        >
                                          <span>Total fees</span>
                                          <span className="mono whitespace-nowrap tabular-nums">
                                            −₹{feeSum.toLocaleString("en-IN")}
                                          </span>
                                        </li>
                                      </ul>
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-[9px] font-bold uppercase tracking-[0.1em] muted">
                                      Settlement equation
                                    </p>
                                    <div className="mt-2 grid grid-cols-2 gap-2">
                                      {[
                                        ["POS", inr(row.pos)],
                                        ["Fees", feeSum === 0 ? "₹0" : `−₹${feeSum.toLocaleString("en-IN")}`],
                                        ["Expected", inr(expected)],
                                        ["Settled", inr(row.settled)],
                                      ].map(([label, value]) => (
                                        <div
                                          key={label}
                                          className="min-w-0 rounded-lg px-2.5 py-2"
                                          style={{ background: "var(--card)", border: "1px solid var(--border)" }}
                                        >
                                          <p className="text-[8.5px] font-bold uppercase tracking-[0.08em] muted">
                                            {label}
                                          </p>
                                          <p className="mono mt-0.5 break-words text-[11.5px] font-bold tabular-nums">
                                            {value}
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                    <p
                                      className="mt-2 break-words text-[11.5px] font-semibold"
                                      style={{ color: variance === 0 ? "var(--good)" : "var(--bad)" }}
                                    >
                                      Variance {variance === 0 ? "₹0 — perfectly matched" : inr(variance)}
                                    </p>
                                  </div>
                                </div>
                                <div className="mt-3 flex flex-wrap gap-2">
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      toast("Settlement file (demo)", `${row.ref} · fees verified`);
                                    }}
                                  >
                                    View file
                                  </Button>
                                  {variance !== 0 && (
                                    <Button
                                      size="sm"
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        toast("Flagged for review", `${row.method} variance ${inr(variance)} (demo)`);
                                      }}
                                    >
                                      Flag review
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center">
                      <span
                        className="mx-auto grid h-11 w-11 place-items-center rounded-xl"
                        style={{ background: "var(--card-elev)", color: "var(--muted)" }}
                      >
                        <Search size={18} />
                      </span>
                      <p className="display mt-3 text-[13.5px] font-semibold">No settlements match</p>
                      <p className="mt-1 text-[11.5px] muted">Try another filter or clear the search.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div
            className="max-w-full overflow-hidden border-t"
            style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}
          >
            <div className="grid grid-cols-2 gap-2.5 px-4 py-3.5 sm:grid-cols-3 sm:px-5 xl:grid-cols-6">
              {[
                { label: "Methods", value: String(filtered.length), tone: "var(--text)" },
                { label: "POS", value: inr(posTotal), tone: "var(--text)" },
                { label: "Fees", value: `−₹${feeTotal.toLocaleString("en-IN")}`, tone: "var(--kpi-rose)" },
                { label: "Expected", value: inr(expectedTotal), tone: "var(--text)" },
                { label: "Settled", value: inr(settledTotal), tone: "var(--text)" },
                {
                  label: "Variance",
                  value: openVariance === 0 ? "₹0" : inr(openVariance),
                  tone: openVariance === 0 ? "var(--good)" : "var(--bad)",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="min-w-0 rounded-lg px-2.5 py-2"
                  style={{ background: "var(--card)", border: "1px solid var(--border)" }}
                >
                  <p className="truncate text-[8.5px] font-bold uppercase tracking-[0.08em] muted">{stat.label}</p>
                  <p className="mono mt-0.5 truncate text-[11.5px] font-bold tabular-nums" style={{ color: stat.tone }}>
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <aside className="min-w-0 space-y-3.5">
          <Card className="min-w-0 overflow-hidden">
            <div
              aria-hidden
              className="h-[3px] w-full"
              style={{
                background: "linear-gradient(90deg, var(--kpi-teal), color-mix(in srgb, var(--kpi-teal) 12%, transparent))",
              }}
            />
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                    style={{ color: "var(--kpi-teal)", background: "color-mix(in srgb, var(--kpi-teal) 10%, transparent)" }}
                  >
                    <Scale size={15} />
                  </span>
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.12em] muted">Variance workbench</p>
                    <p className="text-[11px] muted">{filtered.length} lines in view</p>
                  </div>
                </div>
                <Badge tone={openVariance === 0 ? "good" : "warn"}>{openVariance === 0 ? "Clear" : "Open"}</Badge>
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <p
                  className="display break-words text-[26px] font-extrabold leading-none tabular-nums"
                  style={{ color: openVariance === 0 ? "var(--good)" : "var(--bad)" }}
                >
                  {openVariance === 0 ? "₹0" : inr(openVariance)}
                </p>
                <span className="text-[10.5px] muted">open variance</span>
              </div>

              <ul className="mt-3 divide-y" style={{ borderColor: "var(--border)" }}>
                {filtered.map((row) => {
                  const variance = varianceOf(row);
                  const tint = METHOD_TINT[row.method] ?? "var(--brand)";
                  return (
                    <li key={row.method} className="flex items-center gap-2.5 py-2">
                      <span className="shrink-0" style={{ color: tint }} aria-hidden>
                        {METHOD_ICON[row.method]}
                      </span>
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => toggleRow(row.method)}
                          className="truncate text-left text-[11.5px] font-semibold hover:underline"
                          aria-label={`Open ${row.method} settlement details`}
                        >
                          {row.method}
                        </button>
                        <p className="mono truncate text-[9px] muted tabular-nums">{inr(row.settled)} settled</p>
                      </div>
                      <span
                        className="mono inline-flex shrink-0 items-center gap-1 text-[10px] font-bold tabular-nums"
                        style={{ color: variance === 0 ? "var(--good)" : "var(--bad)" }}
                      >
                        {variance === 0 ? <CheckCircle2 size={11} aria-hidden /> : <TriangleAlert size={11} aria-hidden />}
                        {variance === 0 ? "₹0" : inr(variance)}
                      </span>
                    </li>
                  );
                })}
                {filtered.length === 0 && (
                  <li className="py-3 text-[11px] muted">No lines match the current view.</li>
                )}
              </ul>

              <div
                className="mt-2 flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[10px] muted"
                style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
              >
                <Target size={11} style={{ color: "var(--kpi-indigo)" }} />
                Auto-match tolerance ±₹1.00 · exact net + fee check
              </div>
            </div>
          </Card>

          <Card className="min-w-0 overflow-hidden">
            <div className="flex items-center gap-2.5 border-b px-4 py-3.5" style={{ borderColor: "var(--border)" }}>
              <span
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                style={{ color: "var(--kpi-indigo)", background: "color-mix(in srgb, var(--kpi-indigo) 9%, transparent)" }}
              >
                <ReceiptText size={15} />
              </span>
              <div className="min-w-0">
                <h2 className="display text-[13px] font-bold">Control notes</h2>
                <p className="mt-0.5 text-[10.5px] muted">How each net was proven</p>
              </div>
            </div>
            <div className="space-y-2 p-4">
              {[
                "Card −₹188 = MDR ₹159 + GST ₹29 (HDFC-T+1).",
                "Delivery differences reflect commission, taxes and platform fees.",
                "Expected vs actual payout is flagged above the ₹1 tolerance.",
              ].map((note) => (
                <p key={note} className="flex items-start gap-1.5 break-words text-[11px] muted">
                  <ShieldCheck size={11} className="mt-0.5 shrink-0" style={{ color: "var(--kpi-teal)" }} />
                  {note}
                </p>
              ))}
              <div
                className="mt-1 space-y-1.5 rounded-lg px-2.5 py-2"
                style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
              >
                {[
                  { label: "Exact net match", value: `${matchedMethods}/${rows.length}` },
                  { label: "Fee check", value: "4/4" },
                  { label: "Payouts settling", value: "2" },
                ].map((rule) => (
                  <div key={rule.label} className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="min-w-0 truncate muted">{rule.label}</span>
                    <span className="mono shrink-0 font-bold tabular-nums">{rule.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

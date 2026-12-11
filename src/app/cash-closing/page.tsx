"use client";

import { Fragment, useState } from "react";
import {
  Banknote,
  Calculator,
  Camera,
  Check,
  Clock3,
  Lock,
  Minus,
  Plus,
  ReceiptText,
  Scale,
  ShieldCheck,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { LiveDot, Receipt } from "@/components/effects";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

const DENOMS = [500, 200, 100, 50, 20, 10] as const;
const EXPECTED = 47200;
const TOLERANCE = 500;
const METER_MAX = 3000;

const BRIDGE = [
  { label: "Opening cash", value: 15000, op: "+", meta: "Verified 8:05a" },
  { label: "Cash sales", value: 38400, op: "+", meta: "112 bills" },
  { label: "Approved expenses", value: 6200, op: "−", meta: "Gas + repair" },
  { label: "Expected cash", value: EXPECTED, op: "=", meta: "System calculation" },
];

const CLOSE_CHECKS = [
  "Drawer counted in dual custody",
  "Card and UPI batches reconciled",
  "Cash expenses evidenced",
  "Variance note linked to alert",
  "Manager PIN verified",
];

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const signed = (n: number) => `${n < 0 ? "−" : n > 0 ? "+" : ""}${inr(Math.abs(n))}`;

export default function CashClosing() {
  const [counts, setCounts] = useState<Record<number, number>>({
    500: 80,
    200: 20,
    100: 40,
    50: 10,
    20: 5,
    10: 5,
  });
  const [checks, setChecks] = useState<string[]>([
    "Card and UPI batches reconciled",
    "Cash expenses evidenced",
  ]);

  const physical = Object.entries(counts).reduce((sum, [denom, count]) => sum + Number(denom) * count, 0);
  const noteCount = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const variance = physical - EXPECTED;
  const absVariance = Math.abs(variance);
  const balanced = variance === 0;
  const within = absVariance <= TOLERANCE;
  const tone = balanced ? "var(--good)" : within ? "var(--warn)" : "var(--bad)";
  const meterRatio = Math.min(absVariance / METER_MAX, 1);
  const usedDenoms = DENOMS.filter((d) => (counts[d] ?? 0) > 0).length;
  const checklistPct = Math.round((checks.length / CLOSE_CHECKS.length) * 100);

  const bump = (denom: number, by: number) =>
    setCounts((current) => ({
      ...current,
      [denom]: Math.max(0, (current[denom] ?? 0) + by),
    }));

  const toggleCheck = (item: string) =>
    setChecks((current) =>
      current.includes(item) ? current.filter((x) => x !== item) : [...current, item]
    );

  return (
    <div className="fade-up min-w-0 max-w-full">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="live-dot" aria-hidden />
            <span
              className="mono text-[9.5px] font-bold uppercase tracking-[0.18em]"
              style={{ color: "var(--accent)" }}
            >
              Cash desk · Counter 1
            </span>
            <span aria-hidden className="h-3 w-px" style={{ background: "var(--border-strong)" }} />
            <span className="mono text-[9.5px] uppercase tracking-[0.1em] muted">
              Tue 14 Oct 2026 · 9:31p
            </span>
          </div>
          <h1 className="display text-[24px] font-extrabold tracking-tight break-words sm:text-[27px]">
            Cash Closing
          </h1>
          <p className="mt-1 max-w-[68ch] text-[13px] muted">
            Count the drawer, explain every rupee, then seal the day for manager review.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone="good">
            <LiveDot />
            &nbsp;Drawer live
          </Badge>
          <Badge tone="warn">
            <Lock size={10} />&nbsp;Lock pending
          </Badge>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold"
            style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
          >
            <ShieldCheck size={11} style={{ color: "var(--accent)" }} /> Restaurant 01 · Nashik
          </span>
        </div>
      </header>

      <div className="grid min-w-0 grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,1fr)_356px]">
        <div className="min-w-0 space-y-3.5">
          <Card className="min-w-0 overflow-hidden">
            <div
              aria-hidden
              className="h-[3px] w-full"
              style={{
                background:
                  "linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 12%, transparent))",
              }}
            />
            <div className="border-b px-4 pb-4 pt-4 sm:px-5" style={{ borderColor: "var(--border)" }}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white"
                    style={{
                      background: "linear-gradient(135deg, #0f766e, #0d9488)",
                      boxShadow: "0 10px 22px -12px rgba(13, 148, 136, 0.55)",
                    }}
                  >
                    <Wallet size={19} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="display break-words text-[15px] font-bold">Cash drawer</h2>
                      <span
                        className="mono rounded px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.12em]"
                        style={{
                          color: "var(--accent)",
                          background: "color-mix(in srgb, var(--accent) 8%, transparent)",
                          border: "1px solid color-mix(in srgb, var(--accent) 18%, transparent)",
                        }}
                      >
                        Drawer 01
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] muted">
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck size={11} /> Dual custody
                      </span>
                      <span aria-hidden>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock3 size={11} /> Opened 8:05a
                      </span>
                    </div>
                  </div>
                </div>
                <span
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold tabular-nums"
                  style={{
                    color: "var(--accent)",
                    background: "color-mix(in srgb, var(--accent) 7%, transparent)",
                    border: "1px solid color-mix(in srgb, var(--accent) 17%, transparent)",
                  }}
                >
                  <Banknote size={12} /> {noteCount} notes
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] muted">Counted now</p>
                  <p className="display mt-1 break-words text-[30px] font-extrabold leading-none tabular-nums sm:text-[34px]">
                    {inr(physical)}
                  </p>
                  <p className="mt-1 text-[11px] muted">
                    Across {usedDenoms} denominations · {noteCount} notes in tray
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] muted">Expected</p>
                  <p className="mono mt-1 text-[15px] font-bold tabular-nums">{inr(EXPECTED)}</p>
                  <p className="mt-1 text-[10px] muted">Tolerance ±{inr(TOLERANCE)}</p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto scroll-thin">
              <table className="w-full min-w-[660px] text-sm">
                <caption className="sr-only">Cash drawer count by denomination</caption>
                <thead>
                  <tr
                    className="border-b text-left text-[9.5px] uppercase tracking-[0.1em] muted"
                    style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}
                  >
                    <th scope="col" className="px-5 py-2.5 font-bold">
                      Denomination
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-center font-bold">
                      Notes
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-right font-bold">
                      Value
                    </th>
                    <th scope="col" className="px-5 py-2.5 font-bold">
                      Share of drawer
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {DENOMS.map((denom) => {
                    const count = counts[denom] ?? 0;
                    const value = count * denom;
                    const share = physical > 0 ? (value / physical) * 100 : 0;
                    return (
                      <tr
                        key={denom}
                        className="border-b transition-colors hover:bg-[var(--card-elev)]"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <td className="px-5 py-2.5">
                          <span
                            className="mono inline-flex h-9 min-w-[66px] items-center justify-center rounded-lg px-2 text-[13px] font-extrabold tabular-nums"
                            style={{
                              color: "var(--accent)",
                              background: "color-mix(in srgb, var(--accent) 8%, var(--card))",
                              border: "1px solid color-mix(in srgb, var(--accent) 18%, var(--border))",
                            }}
                          >
                            ₹{denom}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          <div
                            className="mx-auto inline-flex items-center gap-1 rounded-lg p-0.5"
                            style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
                          >
                            <button
                              type="button"
                              onClick={() => bump(denom, -1)}
                              aria-label={`Decrease ₹${denom} note count`}
                              className="grid h-7 w-7 place-items-center rounded-md transition-colors hover:bg-[var(--card)]"
                            >
                              <Minus size={12} />
                            </button>
                            <span
                              className="mono w-8 text-center text-[12px] font-bold tabular-nums"
                              aria-live="polite"
                            >
                              {count}
                            </span>
                            <button
                              type="button"
                              onClick={() => bump(denom, 1)}
                              aria-label={`Increase ₹${denom} note count`}
                              className="grid h-7 w-7 place-items-center rounded-md text-white transition-all hover:brightness-110 active:brightness-95"
                              style={{ background: "linear-gradient(180deg, #0f766e, #0d9488)" }}
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </td>
                        <td className="mono whitespace-nowrap px-4 py-2.5 text-right text-[12.5px] font-bold tabular-nums">
                          {inr(value)}
                        </td>
                        <td className="px-5 py-2.5">
                          <div className="flex min-w-[120px] items-center gap-2">
                            <div
                              className="h-1.5 flex-1 overflow-hidden rounded-full"
                              style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
                              aria-hidden
                            >
                              <span
                                className="block h-full rounded-full transition-all duration-300"
                                style={{
                                  width: `${share}%`,
                                  background:
                                    "linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 30%, transparent))",
                                }}
                              />
                            </div>
                            <span className="mono w-9 shrink-0 text-right text-[9.5px] muted tabular-nums">
                              {share.toFixed(0)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr style={{ background: "var(--card-elev)" }}>
                    <th
                      scope="row"
                      colSpan={2}
                      className="px-5 py-3 text-left text-[9.5px] font-bold uppercase tracking-[0.1em] muted"
                    >
                      Total in drawer
                    </th>
                    <td className="mono whitespace-nowrap px-4 py-3 text-right text-[13px] font-extrabold tabular-nums">
                      {inr(physical)}
                    </td>
                    <td className="px-5 py-3 mono text-[9.5px] muted tabular-nums">{noteCount} notes</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div
              className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 sm:px-5"
              style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}
            >
              <span className="text-[10.5px] muted">Counted by A. Kapoor · 9:31p</span>
              <span className="mono text-[9.5px] uppercase tracking-[0.08em] muted">
                Deposit bag #04 · seal pending
              </span>
            </div>
          </Card>

          <Card className="min-w-0 overflow-hidden">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b px-4 py-3.5 sm:px-5" style={{ borderColor: "var(--border)" }}>
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                  style={{
                    color: "var(--accent)",
                    background: "color-mix(in srgb, var(--accent) 8%, transparent)",
                  }}
                >
                  <Calculator size={17} />
                </span>
                <div className="min-w-0">
                  <h2 className="display break-words text-[13.5px] font-bold">Settlement summary</h2>
                  <p className="mt-0.5 text-[11.5px] muted">
                    Opening + cash sales − approved expenses = expected drawer.
                  </p>
                </div>
              </div>
              <Badge tone="neutral">
                <ShieldCheck size={10} />&nbsp;System verified
              </Badge>
            </div>
            <div className="grid grid-cols-1 items-stretch gap-2 p-4 sm:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] sm:p-5">
              {BRIDGE.map((row, index) => (
                <Fragment key={row.label}>
                  {index > 0 && (
                    <div className="hidden place-items-center sm:grid" aria-hidden>
                      <span
                        className="mono grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold"
                        style={{
                          color: row.op === "=" ? "var(--accent)" : "var(--muted)",
                          background:
                            row.op === "="
                              ? "color-mix(in srgb, var(--accent) 9%, transparent)"
                              : "var(--card-elev)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        {row.op}
                      </span>
                    </div>
                  )}
                  <div
                    className={cn(
                      "min-w-0 rounded-xl border px-3 py-2.5",
                      row.op === "=" && "sm:border-transparent"
                    )}
                    style={{
                      borderColor:
                        row.op === "="
                          ? "color-mix(in srgb, var(--accent) 24%, var(--border))"
                          : "var(--border)",
                      background:
                        row.op === "="
                          ? "color-mix(in srgb, var(--accent) 6%, var(--card))"
                          : "var(--card-elev)",
                    }}
                  >
                    <p className="truncate text-[8.5px] font-bold uppercase tracking-[0.1em] muted">
                      {row.label}
                    </p>
                    <p className="mono mt-1 whitespace-nowrap text-[12.5px] font-extrabold tabular-nums">
                      {row.op === "=" ? "" : row.op === "−" ? "−" : "+"}
                      {inr(row.value)}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] muted">{row.meta}</p>
                  </div>
                </Fragment>
              ))}
            </div>
            <div
              className="border-t px-4 py-2.5 sm:px-5"
              style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}
            >
              <p className="break-words text-[10.5px] muted">
                Cash tender only. Card and UPI settlements are reconciled in the standalone settlement
                control tower.
              </p>
            </div>
          </Card>
        </div>

        <aside className="min-w-0 space-y-3.5">
          <Card className="relative min-w-0 overflow-hidden">
            <div
              aria-hidden
              className="h-[3px] w-full"
              style={{
                background: `linear-gradient(90deg, ${tone}, color-mix(in srgb, ${tone} 16%, transparent))`,
              }}
            />
            <div className="p-4 sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                    style={{ color: tone, background: `color-mix(in srgb, ${tone} 10%, transparent)` }}
                  >
                    <Scale size={15} />
                  </span>
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.12em] muted">Variance meter</p>
                    <p className="text-[11px] muted">Physical − expected</p>
                  </div>
                </div>
                <Badge tone={balanced ? "good" : within ? "warn" : "bad"}>
                  {balanced ? "Balanced" : within ? "In tolerance" : "Exception"}
                </Badge>
              </div>

              <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <p
                  className="display break-all text-[30px] font-extrabold leading-none tabular-nums sm:text-[34px]"
                  style={{ color: tone }}
                >
                  {signed(variance)}
                </p>
                <span className="text-[11px] muted">
                  {balanced ? "balanced" : variance > 0 ? "over expected" : "under expected"}
                </span>
              </div>

              <div className="mt-4">
                <div
                  className="relative h-2 overflow-hidden rounded-full"
                  style={{
                    background: "var(--card-elev)",
                    border: "1px solid var(--border)",
                  }}
                  aria-hidden
                >
                  <span
                    className="absolute bottom-0 top-0 w-px"
                    style={{ left: "50%", background: "var(--border-strong)" }}
                  />
                  <span
                    className="absolute bottom-0 top-0 rounded-full transition-all duration-300"
                    style={{
                      left: variance >= 0 ? "50%" : `calc(50% - ${meterRatio * 50}%)`,
                      width: `${meterRatio * 50}%`,
                      background: tone,
                    }}
                  />
                </div>
                <div className="mono mt-1 flex justify-between text-[8.5px] muted">
                  <span>−₹3,000</span>
                  <span>balanced</span>
                  <span>+₹3,000</span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <div
                  className="min-w-0 rounded-lg px-2.5 py-2"
                  style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
                >
                  <p className="text-[8.5px] font-bold uppercase tracking-[0.08em] muted">Expected</p>
                  <p className="mono mt-0.5 text-[12px] font-bold tabular-nums">{inr(EXPECTED)}</p>
                </div>
                <div
                  className="min-w-0 rounded-lg px-2.5 py-2"
                  style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
                >
                  <p className="text-[8.5px] font-bold uppercase tracking-[0.08em] muted">Physical</p>
                  <p className="mono mt-0.5 text-[12px] font-bold tabular-nums">{inr(physical)}</p>
                </div>
              </div>

              <p className="mt-3 flex items-start gap-1.5 break-words text-[11.5px] muted">
                <TriangleAlert size={12} className="mt-0.5 shrink-0" style={{ color: tone }} />
                <span>
                  {balanced
                    ? "Variance cleared within ₹0. Ready for manager sign-off."
                    : within
                      ? `Within ±${inr(TOLERANCE)} tolerance. Note the reason before lock.`
                      : `Outside ±${inr(TOLERANCE)} tolerance — alert A-1042 is open with 4 evidence records.`}
                </span>
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" onClick={() => toast("Investigating", "A-1042 opened (demo)")}>
                  Investigate
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => toast("Recount requested", "Counter 1 (demo)")}
                >
                  Recount
                </Button>
              </div>
            </div>
          </Card>

          <Card className="min-w-0 overflow-hidden">
            <div className="flex items-start justify-between gap-2 border-b px-4 py-3.5" style={{ borderColor: "var(--border)" }}>
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white"
                  style={{ background: "linear-gradient(135deg, #0f766e, #0d9488)" }}
                >
                  <Lock size={14} />
                </span>
                <div className="min-w-0">
                  <h2 className="display break-words text-[13px] font-bold">Close-out checklist</h2>
                  <p className="mt-0.5 text-[10.5px] muted">
                    {checks.length}/{CLOSE_CHECKS.length} verified · {checklistPct}%
                  </p>
                </div>
              </div>
              <span className="mono shrink-0 text-[10px] font-bold" style={{ color: checklistPct === 100 ? "var(--good)" : "var(--muted)" }}>
                {checklistPct === 100 ? "READY" : "OPEN"}
              </span>
            </div>
            <div className="h-1" style={{ background: "var(--card-elev)" }} aria-hidden>
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${checklistPct}%`,
                  background: checklistPct === 100 ? "var(--good)" : "var(--accent)",
                }}
              />
            </div>
            <ul>
              {CLOSE_CHECKS.map((item, index) => {
                const checked = checks.includes(item);
                return (
                  <li key={item} className="border-b last:border-b-0" style={{ borderColor: "var(--border)" }}>
                    <button
                      type="button"
                      onClick={() => toggleCheck(item)}
                      aria-pressed={checked}
                      aria-label={`${checked ? "Mark incomplete" : "Mark complete"}: ${item}`}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-[var(--card-elev)]"
                    >
                      <span
                        className={cn(
                          "grid h-5 w-5 shrink-0 place-items-center rounded-full border text-transparent transition-all",
                          checked && "border-transparent text-white"
                        )}
                        style={
                          checked
                            ? { background: "var(--accent)" }
                            : { borderColor: "var(--border-strong)", background: "var(--card)" }
                        }
                        aria-hidden
                      >
                        <Check size={11} strokeWidth={3} />
                      </span>
                      <span className="mono w-5 shrink-0 text-[9px] muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className={cn("min-w-0 flex-1 break-words text-[11.5px] font-medium", checked && "muted")}>
                        {item}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="space-y-2.5 border-t p-3.5" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
              <p className="flex items-start gap-1.5 text-[10.5px] muted">
                <ShieldCheck size={12} className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
                <span>
                  {variance === 0
                    ? "Drawer balances. Submission will route straight to manager review."
                    : "Open variance must be explained before the day can lock."}
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  onClick={() => toast("Evidence attached", "2 photos linked (demo)")}
                >
                  <Camera size={13} /> Attach evidence
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => toast("Closing submitted", "Sent for manager review (demo)")}
                  style={{
                    background: "linear-gradient(135deg, #0f766e, #0d9488)",
                    boxShadow: "0 1px 2px rgba(13, 148, 136, 0.25)",
                  }}
                >
                  <Lock size={13} /> Submit closing
                </Button>
              </div>
            </div>
          </Card>

          <Receipt className="min-w-0 max-w-full overflow-hidden break-words">
            <div className="flex items-center justify-center gap-1.5 font-bold">
              <ReceiptText size={12} /> <span className="truncate">CASH COUNT SLIP</span>
            </div>
            <p className="truncate text-center">Restaurant 01 · Nashik · Counter 1</p>
            <div className="my-2 border-t border-dashed" style={{ borderColor: "var(--border)" }} aria-hidden />
            {DENOMS.map((denom) => (
              <p key={denom} className="flex min-w-0 justify-between gap-2">
                <span className="min-w-0 truncate">
                  ₹{denom} × {counts[denom] ?? 0}
                </span>
                <span className="shrink-0 whitespace-nowrap tabular-nums">{inr((counts[denom] ?? 0) * denom)}</span>
              </p>
            ))}
            <div className="my-2 border-t border-dashed" style={{ borderColor: "var(--border)" }} aria-hidden />
            <p className="flex min-w-0 justify-between gap-2 font-bold">
              <span className="truncate">COUNTED</span>
              <span className="shrink-0 whitespace-nowrap tabular-nums">{inr(physical)}</span>
            </p>
            <p className="flex min-w-0 justify-between gap-2">
              <span className="truncate">EXPECTED</span>
              <span className="shrink-0 whitespace-nowrap tabular-nums">{inr(EXPECTED)}</span>
            </p>
            <p className="flex min-w-0 justify-between gap-2" style={{ color: tone }}>
              <span className="truncate">VARIANCE</span>
              <span className="shrink-0 whitespace-nowrap font-bold tabular-nums">{signed(variance)}</span>
            </p>
            <p className="mt-2 text-center text-[9.5px] muted">Generated 9:31p · pending manager PIN</p>
            <div className="mt-3 flex h-6 items-end justify-center gap-[2px] opacity-60" aria-hidden>
              {[8, 14, 10, 18, 7, 12, 16, 9, 13, 6, 17, 11, 8, 15, 10, 19, 7, 12, 9, 16, 6, 13, 11, 18, 8, 14, 10, 7, 15, 9].map(
                (height, index) => (
                  <span
                    key={index}
                    className="block w-[2px] rounded-full"
                    style={{ height, background: "var(--text)" }}
                  />
                )
              )}
            </div>
          </Receipt>
        </aside>
      </div>
    </div>
  );
}

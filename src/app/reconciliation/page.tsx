"use client";

import { useState, Fragment } from "react";
import { Smartphone, CreditCard, Bike, ShoppingBag } from "lucide-react";
import { Card, SectionTitle, Badge, Button, Input } from "@/components/ui";
import { NeuToggle, LiveDot } from "@/components/effects";
import { PageHead } from "@/components/page-head";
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

const expectedOf = (r: Row) => r.pos - r.fees.reduce((s, f) => s + f.amount, 0);
const varianceOf = (r: Row) => r.settled - expectedOf(r);

const FILTERS = ["All", "Matched", "Review", "Settling"] as const;

const METHOD_ICON: Record<string, React.ReactNode> = {
  UPI: <Smartphone size={15} />,
  Card: <CreditCard size={15} />,
  Zomato: <ShoppingBag size={15} />,
  Swiggy: <Bike size={15} />,
};

const inr = (n: number) => (n < 0 ? "−" : "") + "₹" + Math.abs(n).toLocaleString("en-IN");

export default function Reconciliation() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [open, setOpen] = useState<string | null>("Card");
  const filtered = rows.filter(
    (r) =>
      (filter === "All" || r.status === filter) &&
      (!q || `${r.method} ${r.status} ${r.ref}`.toLowerCase().includes(q.toLowerCase()))
  );
  const posTotal = filtered.reduce((s, r) => s + r.pos, 0);
  const feeTotal = filtered.reduce((s, r) => s + r.fees.reduce((a, f) => a + f.amount, 0), 0);
  const expectedTotal = filtered.reduce((s, r) => s + expectedOf(r), 0);
  const settledTotal = filtered.reduce((s, r) => s + r.settled, 0);
  const openVariance = filtered.reduce((s, r) => s + varianceOf(r), 0);
  const pendingPayout = rows
    .filter((r) => r.status === "Settling")
    .reduce((s, r) => s + (r.pos - r.settled), 0);
  const settledToday = rows.reduce((s, r) => s + r.settled, 0);
  const matchRate = Math.round((rows.filter((r) => varianceOf(r) === 0).length / rows.length) * 100);
  const needReview = rows.filter((r) => varianceOf(r) !== 0).length;

  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Reconciliation" sub="POS vs UPI / card / delivery settlements" actions={<Button variant="secondary" onClick={() => toast("Settlements pulled", "4 files matched (demo)")}>Pull Settlements</Button>} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 stagger">
        {[
          ["Settled today", inr(settledToday)],
          ["Pending payout", inr(pendingPayout)],
          ["Open variance", openVariance === 0 ? "₹0" : inr(openVariance)],
          ["Match rate", `${matchRate}%`],
        ].map(([l, v]) => (
          <Card key={l} className="p-4 min-w-0"><p className="text-[11.5px] font-bold uppercase tracking-[0.06em] muted truncate">{l}</p><p className="display text-[19px] sm:text-[22px] font-extrabold tracking-tight leading-tight mt-1 break-words [overflow-wrap:anywhere]">{v}</p></Card>
        ))}
      </div>

      <Card className="p-0 overflow-hidden min-w-0">
        <div className="px-5 pt-5 pb-4 border-b min-w-0" style={{ borderColor: "var(--border)" }}>
          <SectionTitle title="Settlement matching" sub="Expected payout vs actual payout · fees itemised" action={needReview === 0 ? (<Badge tone="good"><LiveDot />&nbsp;All reconciled</Badge>) : (<Badge tone="warn"><LiveDot />&nbsp;{needReview} need review</Badge>)} />
          <div className="flex flex-wrap items-center gap-2">
            <div className="max-w-[300px] flex-1 min-w-[180px]">
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search methods…" aria-label="Search settlements" />
            </div>
            <span className="flex flex-wrap gap-1.5" role="group" aria-label="Status filter">
              {FILTERS.map((f) => (
                <NeuToggle key={f} label={`${f} settlements`} pressed={filter === f} onClick={() => setFilter(f)}>{f}</NeuToggle>
              ))}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto scroll-thin max-w-full" role="region" aria-label="Settlement table" tabIndex={0}>
          <table className="w-full text-sm min-w-[760px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-[0.07em] muted border-b" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
                <th scope="col" className="py-3 px-4 font-bold">Method</th>
                <th scope="col" className="py-3 px-4 font-bold text-right whitespace-nowrap">POS amount</th>
                <th scope="col" className="py-3 px-4 font-bold text-right whitespace-nowrap">Fees</th>
                <th scope="col" className="py-3 px-4 font-bold text-right whitespace-nowrap">Expected</th>
                <th scope="col" className="py-3 px-4 font-bold text-right whitespace-nowrap">Settled</th>
                <th scope="col" className="py-3 px-4 font-bold text-right whitespace-nowrap">Variance</th>
                <th scope="col" className="py-3 px-4 font-bold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border)" } as React.CSSProperties}>
              {filtered.map((r) => {
                const expected = expectedOf(r);
                const feeSum = r.fees.reduce((s, f) => s + f.amount, 0);
                const v = varianceOf(r);
                const isOpen = open === r.method;
                return (
                  <Fragment key={r.method}>
                    <tr onClick={() => setOpen(isOpen ? null : r.method)} className="hover:bg-black/[0.025] dark:hover:bg-white/[0.04] transition-colors bg-[var(--card)] cursor-pointer" title="Click to view fee break-up">
                      <td className="py-3 px-4">
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="w-8 h-8 rounded-xl grid place-items-center shrink-0 text-white shadow-sm" style={{ background: "var(--brand-gradient)" }}>{METHOD_ICON[r.method]}</span>
                          <span className="min-w-0">
                            <span className="font-bold truncate block">{r.method} <span className="muted font-semibold">{isOpen ? "▾" : "▸"}</span></span>
                            <span className="block text-[11.5px] muted truncate">{r.ref}</span>
                          </span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right"><span className="mono font-semibold whitespace-nowrap">{inr(r.pos)}</span></td>
                      <td className="py-3 px-4 text-right"><span className="mono font-semibold whitespace-nowrap">{feeSum === 0 ? "—" : `−${inr(feeSum).replace("−", "")}`}</span></td>
                      <td className="py-3 px-4 text-right"><span className="mono font-semibold whitespace-nowrap">{inr(expected)}</span></td>
                      <td className="py-3 px-4 text-right"><span className="mono font-semibold whitespace-nowrap">{inr(r.settled)}</span></td>
                      <td className="py-3 px-4 text-right"><span className="mono font-extrabold whitespace-nowrap" style={{ color: v === 0 ? "var(--good)" : "var(--bad)" }}>{v === 0 ? "₹0" : inr(v)}</span></td>
                      <td className="py-3 px-4 text-right"><Badge tone={v !== 0 ? "bad" : r.status === "Matched" ? "good" : "warn"}>{v !== 0 ? "Review" : r.status}</Badge></td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-[var(--card-elev)]">
                        <td colSpan={7} className="py-3 px-4 pl-[68px]">
                          {r.fees.length === 0 ? (
                            <p className="text-[12.5px] muted">No fees — UPI settles at par. Expected = POS = Settled.</p>
                          ) : (
                            <ul className="space-y-1 max-w-[420px]">
                              {r.fees.map((f) => (
                                <li key={f.label} className="flex justify-between gap-3 text-[12.5px]">
                                  <span className="muted font-semibold">{f.label}</span>
                                  <span className="mono font-bold whitespace-nowrap">−₹{f.amount.toLocaleString("en-IN")}</span>
                                </li>
                              ))}
                              <li className="flex justify-between gap-3 text-[12.5px] font-extrabold border-t pt-1.5" style={{ borderColor: "var(--border)" }}>
                                <span>Total fees</span>
                                <span className="mono whitespace-nowrap">−₹{feeSum.toLocaleString("en-IN")}</span>
                              </li>
                              <li className="text-[12px] muted">POS {inr(r.pos)} − fees {inr(feeSum)} = expected {inr(expected)} · actual {inr(r.settled)} → variance {v === 0 ? "₹0 ✓" : inr(v)}</li>
                            </ul>
                          )}
                          <div className="mt-2 flex flex-wrap gap-2">
                            <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); toast("Settlement file (demo)", `${r.ref} · fees verified`); }}>View file</Button>
                            {v !== 0 && (
                              <Button size="sm" onClick={(e) => { e.stopPropagation(); toast("Flagged for review", `${r.method} variance ${inr(v)} (demo)`); }}>Flag review</Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="py-10 text-center muted text-sm">No settlements match — try another filter.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3.5 border-t min-w-0 max-w-full overflow-hidden" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
          <p className={cn("flex flex-wrap gap-x-6 gap-y-1 text-[13px] font-extrabold min-w-0")}>
            <span className="muted font-semibold shrink-0">{filtered.length} methods</span>
            <span className="ml-auto tabular-nums">POS <span className="mono">{inr(posTotal)}</span></span>
            <span className="tabular-nums">Fees <span className="mono">−₹{feeTotal.toLocaleString("en-IN")}</span></span>
            <span className="tabular-nums">Expected <span className="mono">{inr(expectedTotal)}</span></span>
            <span className="tabular-nums">Settled <span className="mono">{inr(settledTotal)}</span></span>
            <span className="tabular-nums" style={{ color: openVariance === 0 ? "var(--good)" : "var(--bad)" }}>Variance <span className="mono">{openVariance === 0 ? "₹0" : inr(openVariance)}</span></span>
          </p>
          <p className="text-[12.5px] muted mt-2 break-words">Card −₹188 = MDR ₹159 + GST ₹29 (HDFC-T+1) — settled ₹18,712 matches expected, so no open variance. Delivery differences reflect commission, taxes and platform fees — itemised per settlement file. Net expected vs actual payout flagged when they diverge.</p>
        </div>
      </Card>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Wallet, TrendingUp, TrendingDown, Calculator, Scale } from "lucide-react";
import { Card, SectionTitle, Badge, Button } from "@/components/ui";
import { Receipt, BrutalCallout, LiveDot } from "@/components/effects";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

const rows: { label: string; value: string; meta: string; kind: "in" | "out" | "result" | "count" }[] = [
  { label: "Opening cash", value: "₹15,000", meta: "Verified 8:05a", kind: "in" },
  { label: "+ Cash sales", value: "₹38,400", meta: "112 bills", kind: "in" },
  { label: "− Approved cash expenses", value: "₹6,200", meta: "Gas + repair", kind: "out" },
  { label: "Expected cash", value: "₹47,200", meta: "System calculation", kind: "result" },
  { label: "Physical cash", value: "₹49,650", meta: "Counted 9:30p", kind: "count" },
];

const DENOMS = [500, 200, 100, 50, 20, 10];

export default function CashClosing() {
  const [counts, setCounts] = useState<Record<number, number>>({ 500: 80, 200: 20, 100: 40, 50: 10, 20: 5, 10: 5 });
  const physical = Object.entries(counts).reduce((s, [d, c]) => s + Number(d) * c, 0);
  const bump = (d: number, by: number) => setCounts((c) => ({ ...c, [d]: Math.max(0, (c[d] ?? 0) + by) }));

  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Cash Closing" sub="Expected vs physical · every rupee explained" actions={<><Button variant="secondary" onClick={() => toast("Evidence attached", "2 photos linked (demo)")}>Attach Evidence</Button><Button onClick={() => toast("Closing submitted", "Sent for manager review (demo)")}>Submit Closing</Button></>} />
      <BrutalCallout className="flex flex-wrap items-center gap-2 text-[13.5px] font-extrabold min-w-0 overflow-hidden break-words">
        <b className="shrink-0">ATTENTION:</b><span className="font-semibold min-w-0 break-words">+₹2,450 variance at Counter 1 — recount required before LOCK.</span>
      </BrutalCallout>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 min-w-0">
        <Card className="lg:col-span-2 p-0 overflow-hidden min-w-0 max-w-full">
          <div className="px-5 pt-5 pb-4 min-w-0">
            <SectionTitle title="Daily cash formula" sub="Opening + Cash sales − Approved expenses = Expected" action={<Badge tone="good"><LiveDot />&nbsp;Counter 1</Badge>} />
          </div>
          <ul className="divide-y border-y min-w-0" style={{ borderColor: "var(--border)" }}>
            {rows.map((r) => (
              <li key={r.label} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 sm:px-5 py-3 min-w-0", r.kind === "result" && "font-extrabold")} style={r.kind === "result" ? { background: "var(--info-bg)" } : r.kind === "count" ? { background: "var(--warn-bg)" } : undefined}>
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-xl grid place-items-center shrink-0 surface">
                    {r.kind === "out" ? <TrendingDown size={15} style={{ color: "var(--bad)" }} /> : r.kind === "result" ? <Calculator size={15} style={{ color: "var(--brand)" }} /> : r.kind === "count" ? <Scale size={15} style={{ color: "var(--warn)" }} /> : r.label.startsWith("+") ? <TrendingUp size={15} style={{ color: "var(--good)" }} /> : <Wallet size={15} className="muted" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-bold break-words leading-snug">{r.label}</span>
                    <span className="block text-[12px] muted break-words">{r.meta}</span>
                  </span>
                </span>
                <span className="mono text-[15px] sm:text-[16px] font-extrabold whitespace-nowrap shrink-0 text-right">{r.value}</span>
              </li>
            ))}
          </ul>
          <div className="px-4 sm:px-5 py-4 min-w-0">
            <h4 className="text-[11.5px] font-extrabold uppercase tracking-[0.08em] muted mb-2.5 break-words">Cash counter — tap to count</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 min-w-0">
              {DENOMS.map((d) => (
                <div key={d} className="cash-key p-3 text-center min-w-0 max-w-full overflow-hidden">
                  <p className="mono font-extrabold truncate">₹{d}</p>
                  <div className="flex items-center justify-center gap-2 mt-2 min-w-0">
                    <button aria-label={`Decrease ${d}`} onClick={() => bump(d, -1)} className="w-7 h-7 rounded-lg surface font-bold shrink-0">−</button>
                    <span className="mono font-extrabold w-8 text-center shrink-0 tabular-nums" aria-live="polite">{counts[d] ?? 0}</span>
                    <button aria-label={`Increase ${d}`} onClick={() => bump(d, 1)} className="w-7 h-7 rounded-lg text-white font-bold shrink-0" style={{ background: "var(--brand-gradient)" }}>+</button>
                  </div>
                  <p className="mono text-[11.5px] muted mt-1.5 truncate">₹{((counts[d] ?? 0) * d).toLocaleString("en-IN")}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <div className="space-y-3.5 min-w-0 max-w-full">
          <Card className="p-4 sm:p-5 min-w-0 max-w-full overflow-hidden">
            <SectionTitle title="Variance" sub="Physical − Expected" />
            <p className="display text-[28px] sm:text-[34px] font-extrabold leading-none break-all tabular-nums min-w-0 max-w-full" style={{ color: "var(--bad)" }}>+₹2,450</p>
            <p className="text-[13px] muted mt-2 break-words min-w-0 max-w-full">Material variance — raised as critical alert A-1042 with 4 evidence records.</p>
            <div className="mt-3 min-w-0 max-w-full flex flex-wrap gap-1.5"><Badge tone="bad">Exception</Badge><span className="text-[12px] muted font-semibold self-center break-words min-w-0">investigate before LOCK</span></div>
            <div className="mt-3 flex flex-wrap gap-2 min-w-0 max-w-full">
              <Button size="sm" onClick={() => toast("Investigating", "A-1042 opened (demo)")}>Investigate</Button>
              <Button size="sm" variant="secondary" onClick={() => toast("Recount requested", "Counter 1 (demo)")}>Recount</Button>
            </div>
          </Card>
          <Receipt className="min-w-0 max-w-full overflow-hidden break-words">
            <p className="text-center font-bold truncate">— CASH COUNT SLIP —</p>
            <p className="text-center truncate">Restaurant 01 · Nashik</p>
            <div className="border-t border-dashed my-2" style={{ borderColor: "var(--border)" }} aria-hidden />
            {Object.entries(counts).map(([d, c]) => (
              <p key={d} className="flex justify-between gap-2 min-w-0"><span className="truncate min-w-0">₹{d} × {c}</span><span className="whitespace-nowrap shrink-0 tabular-nums">₹{(Number(d) * c).toLocaleString("en-IN")}</span></p>
            ))}
            <div className="border-t border-dashed my-2" style={{ borderColor: "var(--border)" }} aria-hidden />
            <p className="flex justify-between gap-2 font-bold min-w-0"><span className="truncate">COUNTED</span><span className="whitespace-nowrap shrink-0 tabular-nums">₹{physical.toLocaleString("en-IN")}</span></p>
            <p className="text-center mt-1 break-words">* system expected ₹47,200 *</p>
          </Receipt>
        </div>
      </div>
    </div>
  );
}

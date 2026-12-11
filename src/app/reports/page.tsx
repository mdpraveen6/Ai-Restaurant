"use client";

import { useState } from "react";
import {
  BarChart3, IndianRupee, Users, Wallet, Boxes, Truck, ChefHat,
  ArrowLeftRight, Download, CalendarRange, TrendingUp, ShoppingBag,
  ReceiptText, FileText, Clock3, CheckCircle2, Plus, Search, Mail,
  Layers3, ArrowUpRight, ShieldCheck,
} from "lucide-react";
import { kpis, revenueSeries, channelSplit } from "@/mocks/data";
import { Card, Badge, Button, Input } from "@/components/ui";
import { RevenueChart, ChannelDonut, CHANNEL_COLORS } from "@/components/charts";
import { toast } from "@/components/toast";
import { inr } from "@/lib/format";

const RANGES = ["Today", "Week", "Month"] as const;
type Range = (typeof RANGES)[number];

const WEEK_SERIES = [
  { t: "Mon", today: 96500, prev: 89200 },
  { t: "Tue", today: 128450, prev: 113900 },
  { t: "Wed", today: 104200, prev: 98100 },
  { t: "Thu", today: 118600, prev: 109400 },
  { t: "Fri", today: 143800, prev: 128300 },
  { t: "Sat", today: 162400, prev: 149700 },
  { t: "Sun", today: 154900, prev: 141200 },
];

const MONTH_SERIES = [
  { t: "W1", today: 712000, prev: 668000 },
  { t: "W2", today: 768400, prev: 701500 },
  { t: "W3", today: 821300, prev: 748900 },
  { t: "W4", today: 794600, prev: 762400 },
];

const SERIES: Record<Range, { t: string; today: number; prev: number }[]> = {
  Today: revenueSeries,
  Week: WEEK_SERIES,
  Month: MONTH_SERIES,
};

const RANGE_META: Record<Range, { pct: string; label: string; sub: string }> = {
  Today: { pct: "+12.8%", label: "vs last Tue", sub: "Hourly revenue, 11a → 9p · today vs previous Tuesday" },
  Week: { pct: "+7.4%", label: "vs last week", sub: "Daily revenue, Monday → Sunday · this week vs last week" },
  Month: { pct: "+8.2%", label: "vs prior month", sub: "Weekly revenue, W1 → W4 · this month vs prior month" },
};

const REPORT_LIBRARY = [
  { name: "Daily closing", desc: "Sales, cash, discounts and voids by shift.", icon: <ReceiptText size={16} />, tint: "var(--kpi-teal)", updated: "Today · 11:32p" },
  { name: "Attendance", desc: "Scheduled vs actual, late marks and overtime.", icon: <Users size={16} />, tint: "var(--kpi-blue)", updated: "Today · 11:40p" },
  { name: "Payroll register", desc: "Base, OT, deductions and net payable per staff.", icon: <Wallet size={16} />, tint: "var(--kpi-violet)", updated: "12 Oct · 9:10a" },
  { name: "Stock & variance", desc: "Expected vs counted, wastage and adjustments.", icon: <Boxes size={16} />, tint: "var(--kpi-orange)", updated: "Today · 6:05p" },
  { name: "Purchase & payables", desc: "POs, GRNs, supplier dues and rate drift.", icon: <Truck size={16} />, tint: "var(--kpi-indigo)", updated: "Today · 4:22p" },
  { name: "Food cost trend", desc: "Recipe cost, menu mix and margin movement.", icon: <ChefHat size={16} />, tint: "var(--kpi-rose)", updated: "Today · 2:00p" },
  { name: "Delivery settlements", desc: "Zomato / Swiggy payouts, fees and variance.", icon: <ArrowLeftRight size={16} />, tint: "var(--kpi-blue)", updated: "Today · 1:15p" },
  { name: "P&L / contribution", desc: "Revenue, direct costs and contribution by day.", icon: <BarChart3 size={16} />, tint: "var(--kpi-teal)", updated: "12 Oct · 8:00a" },
];

const HIGHLIGHTS = [
  { label: "Avg. ticket", value: "₹376", delta: "+4.1% vs last Tue", trend: "up" },
  { label: "Table turnover", value: "2.8×", delta: "+0.3 vs target", trend: "up" },
  { label: "Repeat guests", value: "38%", delta: "−2 pts this week", trend: "down" },
  { label: "Delivery share", value: "33%", delta: "stable", trend: "flat" },
];

const SCHEDULED = [
  { name: "Daily closing pack", when: "Every day · 11:45p", to: "Owner, Manager", tone: "good" },
  { name: "Weekly payroll digest", when: "Mondays · 8:00a", to: "Owner, HR", tone: "info" },
  { name: "Monthly P&L", when: "1st · 9:00a", to: "Owner, Accountant", tone: "warn" },
];

const KPI_META = [
  { key: "revenue", icon: <IndianRupee size={13} />, tint: "var(--kpi-indigo)" },
  { key: "orders", icon: <ShoppingBag size={13} />, tint: "var(--kpi-teal)" },
  { key: "foodcost", icon: <ChefHat size={13} />, tint: "var(--kpi-orange)" },
  { key: "labour", icon: <Users size={13} />, tint: "var(--kpi-blue)" },
];

const toneLabel = (tone: string) => (tone === "good" ? "On track" : tone === "bad" ? "Over" : "Watch");

export default function ReportsPage() {
  const [range, setRange] = useState<Range>("Today");
  const [libQ, setLibQ] = useState("");
  const series = SERIES[range];
  const rangeMeta = RANGE_META[range];
  const total = channelSplit.reduce((s, c) => s + c.value, 0);
  const filteredReports = REPORT_LIBRARY.filter((r) =>
    !libQ || `${r.name} ${r.desc}`.toLowerCase().includes(libQ.toLowerCase())
  );

  return (
    <div className="space-y-4 fade-up min-w-0 max-w-full">
      {/* Workspace header — command-bar style, no hero card */}
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--cyan)" }}>
            <span aria-hidden className="h-[2px] w-7 rounded-full" style={{ background: "var(--cyan)" }} />
            Analytics workspace · Management
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-1.5">
            <h1 className="display text-[30px] sm:text-[34px] leading-none font-extrabold tracking-[-0.035em]">Reports <span style={{ color: "var(--faint)" }}>/</span> Analytics</h1>
            <Badge tone="good">{rangeMeta.pct} {range.toLowerCase()}</Badge>
            <span className="mono text-[10px] muted">8 packs ready</span>
          </div>
          <p className="text-[12.5px] muted mt-2 max-w-[74ch]">
            Exportable, branch-aware and audit-stamped — the same numbers the floor runs on, arranged as a working board.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex gap-0.5 p-0.5 rounded-lg" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }} role="group" aria-label="Report range">
            {RANGES.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                aria-pressed={range === r}
                className="px-3 h-8 rounded-[7px] text-[11.5px] font-semibold transition-all"
                style={range === r ? { background: "var(--card)", boxShadow: "var(--shadow-xs)", color: "var(--cyan)" } : { color: "var(--muted)" }}
              >
                {r}
              </button>
            ))}
          </span>
          <Button onClick={() => toast("Report pack exported", `8 reports · ${range} · PDF (demo)`)}>
            <Download size={14} /> Export pack
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[250px_minmax(0,1fr)] gap-4 items-start">
        {/* Metric rail */}
        <aside className="min-w-0 self-start space-y-3.5">
          <Card className="p-0 overflow-hidden">
            <div className="px-4 py-3 border-b flex items-center justify-between gap-2" style={{ borderColor: "var(--border)" }}>
              <div className="min-w-0">
                <h2 className="display text-[12.5px] font-semibold">Metric rail</h2>
                <p className="text-[9.5px] uppercase tracking-[0.12em] muted mt-0.5">{range} · live readout</p>
              </div>
              <span className="w-6 h-6 rounded-md grid place-items-center shrink-0" style={{ background: "color-mix(in srgb, var(--cyan) 9%, transparent)", color: "var(--cyan)" }}>
                <Layers3 size={12} />
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-1 gap-px" style={{ background: "var(--border)" }}>
              {KPI_META.map((m, i) => {
                const k = kpis.find((x) => x.id === m.key);
                if (!k) return null;
                const progress = m.key === "foodcost" ? 78 : m.key === "labour" ? 92 : undefined;
                return (
                  <div key={m.key} className="p-3.5 sm:p-4 min-w-0" style={{ background: "var(--card)" }}>
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="w-6 h-6 rounded-md grid place-items-center shrink-0" style={{ background: `color-mix(in srgb, ${m.tint} 10%, transparent)`, color: m.tint }}>
                          {m.icon}
                        </span>
                        <span className="text-[8.5px] font-semibold uppercase tracking-[0.11em] muted truncate">{k.label}</span>
                      </div>
                      <span className="mono text-[8.5px] muted shrink-0 tabular-nums">0{i + 1}</span>
                    </div>
                    <p className="display text-[23px] font-extrabold tracking-tight leading-none tabular-nums mt-2.5 break-words">{k.value}</p>
                    <div className="flex items-center justify-between gap-2 mt-1.5">
                      <p className="text-[9.5px] muted truncate">{k.delta}</p>
                      <span className="text-[8.5px] font-semibold shrink-0 rounded px-1.5 py-0.5" style={{ color: k.tone === "good" ? "var(--good)" : k.tone === "bad" ? "var(--bad)" : "var(--warn)", background: k.tone === "good" ? "var(--good-bg)" : k.tone === "bad" ? "var(--bad-bg)" : "var(--warn-bg)" }}>
                        {toneLabel(k.tone)}
                      </span>
                    </div>
                    {typeof progress === "number" ? (
                      <div className="h-1 rounded-full overflow-hidden mt-2" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                        <span className="block h-full rounded-full" style={{ width: `${progress}%`, background: m.tint }} />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="px-4 py-3 flex items-start gap-2 min-w-0" style={{ background: "var(--card-elev)" }}>
              <ShieldCheck size={11} className="mt-0.5 shrink-0" style={{ color: "var(--kpi-teal)" }} />
              <p className="text-[9.5px] muted leading-relaxed break-words">Every export is signed, timestamped and logged.</p>
            </div>
          </Card>

          <Card className="p-4 hidden xl:block">
            <div className="flex items-center justify-between gap-2">
              <h2 className="display text-[12.5px] font-semibold">Workspace</h2>
              <Badge tone="info">Nashik</Badge>
            </div>
            <ul className="space-y-2.5 mt-3">
              <li className="flex items-center gap-2 text-[10.5px] muted"><CalendarRange size={12} className="shrink-0" /> Tue, 14 Oct 2026 · business day</li>
              <li className="flex items-center gap-2 text-[10.5px] muted"><FileText size={12} className="shrink-0" /> CSV, PDF and print outputs</li>
              <li className="flex items-center gap-2 text-[10.5px] muted"><CheckCircle2 size={12} className="shrink-0" /> 8 packs · audit-stamped</li>
            </ul>
            <Button size="sm" variant="secondary" className="w-full mt-3" onClick={() => toast("Report pack exported", `8 reports · ${range} · PDF (demo)`)}>
              <Download size={12} /> Export current view
            </Button>
          </Card>
        </aside>

        {/* Chart board */}
        <div className="space-y-4 min-w-0">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4 items-stretch">
            <Card className="p-0 overflow-hidden">
              <div className="px-4 sm:px-5 py-3.5 border-b flex flex-wrap items-start justify-between gap-2" style={{ borderColor: "var(--border)" }}>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span aria-hidden className="w-1.5 h-1.5 rounded-sm shrink-0" style={{ background: "var(--cyan)" }} />
                    <h2 className="display text-[14px] font-semibold tracking-[-0.01em]">{range} revenue trend</h2>
                  </div>
                  <p className="text-[10.5px] muted mt-0.5">{rangeMeta.sub}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone="good"><TrendingUp size={10} /> {rangeMeta.pct}</Badge>
                  <span className="text-[10px] muted">{rangeMeta.label}</span>
                </div>
              </div>
              <div className="px-2 sm:px-4 pt-4 pb-2">
                <RevenueChart data={series} />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-px border-t" style={{ background: "var(--border)", borderColor: "var(--border)" }}>
                {HIGHLIGHTS.map((h) => (
                  <div key={h.label} className="p-3 min-w-0" style={{ background: "var(--card)" }}>
                    <p className="text-[8.5px] font-semibold uppercase tracking-[0.1em] muted truncate">{h.label}</p>
                    <p className="display text-[16px] font-extrabold tabular-nums mt-1">{h.value}</p>
                    <p className="text-[9px] mt-0.5 truncate" style={{ color: h.trend === "up" ? "var(--good)" : h.trend === "down" ? "var(--bad)" : "var(--muted)" }}>{h.delta}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-0 overflow-hidden flex flex-col">
              <div className="px-4 py-3.5 border-b flex items-start justify-between gap-2" style={{ borderColor: "var(--border)" }}>
                <div className="min-w-0">
                  <h2 className="display text-[14px] font-semibold tracking-[-0.01em]">Sales mix</h2>
                  <p className="text-[10.5px] muted mt-0.5">Channel share · {range.toLowerCase()}</p>
                </div>
                <span className="mono text-[10px] font-semibold tabular-nums shrink-0" style={{ color: "var(--cyan)" }}>{inr(total)}</span>
              </div>
              <div className="px-2 pt-2">
                <ChannelDonut data={channelSplit} />
              </div>
              <ul className="px-4 pb-4 mt-auto space-y-2.5">
                {channelSplit.map((c, i) => {
                  const share = Math.round((c.value / total) * 100);
                  return (
                    <li key={c.name} className="min-w-0">
                      <div className="flex items-center justify-between gap-2 text-[10.5px]">
                        <span className="flex items-center gap-1.5 min-w-0">
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }} />
                          <span className="muted truncate">{c.name}</span>
                        </span>
                        <span className="mono font-semibold tabular-nums shrink-0">{share}%</span>
                      </div>
                      <div className="h-1 rounded-full overflow-hidden mt-1" style={{ background: "var(--card-elev)" }}>
                        <span className="block h-full rounded-full" style={{ width: `${share}%`, background: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-4 items-start">
            {/* Searchable catalog */}
            <Card className="p-0 overflow-hidden">
              <div className="px-4 sm:px-5 py-3.5 border-b" style={{ borderColor: "var(--border)" }}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="display text-[14px] font-semibold tracking-[-0.01em]">Report library</h2>
                      <Badge tone="neutral">{filteredReports.length}/{REPORT_LIBRARY.length}</Badge>
                    </div>
                    <p className="text-[10.5px] muted mt-0.5">Searchable catalog · download individually or take the pack</p>
                  </div>
                  <div className="relative w-full sm:w-[250px] shrink-0">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
                    <Input value={libQ} onChange={(e) => setLibQ(e.target.value)} placeholder="Search reports…" aria-label="Search report library" className="pl-9 h-9" />
                  </div>
                </div>
              </div>

              {filteredReports.length ? (
                <ul className="divide-y" style={{ borderColor: "var(--border)" }} aria-label="Report catalog">
                  {filteredReports.map((r) => (
                    <li key={r.name} className="group">
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 px-4 sm:px-5 py-3 min-w-0 transition-colors hover:bg-[var(--card-elev)]">
                        <span className="mono text-[9.5px] muted w-5 shrink-0 hidden sm:block tabular-nums">{String(REPORT_LIBRARY.indexOf(r) + 1).padStart(2, "0")}</span>
                        <span className="w-8 h-8 rounded-lg grid place-items-center shrink-0" style={{ background: `color-mix(in srgb, ${r.tint} 10%, transparent)`, color: r.tint }}>
                          {r.icon}
                        </span>
                        <div className="min-w-0 flex-1 basis-[180px]">
                          <p className="text-[12px] font-semibold truncate">{r.name}</p>
                          <p className="text-[10.5px] muted leading-relaxed mt-0.5 break-words">{r.desc}</p>
                        </div>
                        <div className="hidden md:block shrink-0 w-[116px]">
                          <p className="text-[8.5px] uppercase tracking-[0.1em] muted">Updated</p>
                          <p className="text-[10px] font-medium mt-0.5 whitespace-nowrap">{r.updated}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {["CSV", "PDF"].map((f) => (
                            <span key={f} className="mono text-[8.5px] font-semibold px-1.5 py-0.5 rounded" style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}>{f}</span>
                          ))}
                        </div>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="shrink-0"
                          onClick={() => toast(`${r.name} ready`, "Download started (demo)")}
                          aria-label={`Download ${r.name}`}
                        >
                          <Download size={12} /> <span className="hidden sm:inline">Get</span>
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="py-12 px-4 text-center">
                  <FileText size={22} className="mx-auto muted" />
                  <p className="display text-[15px] font-bold mt-2">No reports match</p>
                  <p className="text-[11.5px] muted mt-1">Try a different name, or clear the search.</p>
                  <Button size="sm" variant="secondary" className="mt-3" onClick={() => setLibQ("")}>Clear search</Button>
                </div>
              )}

              <div className="px-4 sm:px-5 py-3 border-t flex flex-wrap items-center justify-between gap-2" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
                <span className="inline-flex items-center gap-1.5 text-[10px] muted">
                  <Mail size={11} /> Need a one-off? Export the pack and forward it.
                </span>
                <button
                  onClick={() => toast("Export pack queued", `${range} · 8 reports · PDF (demo)`)}
                  className="inline-flex items-center gap-1 text-[10.5px] font-semibold rounded-md px-2 py-1 hover:bg-[var(--card)] transition-colors"
                  style={{ color: "var(--cyan)" }}
                >
                  Export all <ArrowUpRight size={11} />
                </button>
              </div>
            </Card>

            {/* Scheduled exports */}
            <Card className="p-0 overflow-hidden">
              <div className="px-4 py-3.5 border-b flex items-start justify-between gap-2" style={{ borderColor: "var(--border)" }}>
                <div className="min-w-0">
                  <h2 className="display text-[14px] font-semibold tracking-[-0.01em]">Scheduled exports</h2>
                  <p className="text-[10.5px] muted mt-0.5">Delivered automatically</p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => toast("Schedule builder", "New scheduled report (demo)")} aria-label="New scheduled export">
                  <Plus size={12} /> New
                </Button>
              </div>
              <ol className="p-4 sm:p-5">
                {SCHEDULED.map((s, i) => (
                  <li key={s.name} className="relative pl-6 pb-5 last:pb-0 min-w-0">
                    {i < SCHEDULED.length - 1 ? (
                      <span aria-hidden className="absolute left-[5px] top-4 bottom-0 w-px" style={{ background: "var(--border)" }} />
                    ) : null}
                    <span aria-hidden className="absolute left-0 top-1 w-[11px] h-[11px] rounded-full border-2" style={{ borderColor: s.tone === "good" ? "var(--good)" : s.tone === "warn" ? "var(--warn)" : "var(--info)", background: "var(--card)" }} />
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <p className="text-[11.5px] font-semibold break-words">{s.name}</p>
                      <Badge tone={s.tone}>Active</Badge>
                    </div>
                    <p className="text-[10px] muted mt-0.5 inline-flex items-center gap-1"><Clock3 size={9} /> {s.when}</p>
                    <p className="text-[9.5px] muted mt-0.5 truncate">To · {s.to}</p>
                  </li>
                ))}
              </ol>
              <div className="px-4 py-3 border-t flex items-center gap-2 min-w-0" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
                <span className="w-5 h-5 rounded-md grid place-items-center shrink-0" style={{ background: "color-mix(in srgb, var(--cyan) 9%, transparent)", color: "var(--cyan)" }}>
                  <Clock3 size={11} />
                </span>
                <p className="text-[9.5px] muted leading-snug break-words">Next delivery · Daily closing pack, tonight 11:45p</p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight, ArrowDownRight, Play, FileText, CheckCircle2, Loader, Circle,
  AlertTriangle, Info, SearchCheck, Sparkles, Zap, Check, X, Send,
  IndianRupee, ShoppingBag, ChefHat, Scale, Users, Inbox, Flame, Bike, Armchair,
} from "lucide-react";
import { kpis, revenueSeries, channelSplit, opsSteps, alerts, approvals, activity, restaurant, inventory } from "@/mocks/data";
import { Card, SectionTitle, Badge, Button, KpiIcon } from "@/components/ui";
import { AuroraCard, BrutalCallout, CyberPanel, LiveDot, NeuToggle, Terminal } from "@/components/effects";
import { RevenueChart, ChannelDonut, Spark } from "@/components/charts";
import { toast } from "@/components/toast";
import { inr } from "@/lib/format";

const sevIcon = { critical: AlertTriangle, warning: AlertTriangle, info: Info } as const;

const KPI_META: Record<string, { icon: React.ReactNode; tint: string }> = {
  revenue: { icon: <IndianRupee size={17} />, tint: "linear-gradient(135deg,#4f46e5,#8b5cf6)" },
  orders: { icon: <ShoppingBag size={17} />, tint: "linear-gradient(135deg,#0d9488,#22d3ee)" },
  foodcost: { icon: <ChefHat size={17} />, tint: "linear-gradient(135deg,#f59e0b,#ef4444)" },
  variance: { icon: <Scale size={17} />, tint: "linear-gradient(135deg,#f59e0b,#d97706)" },
  labour: { icon: <Users size={17} />, tint: "linear-gradient(135deg,#6366f1,#22d3ee)" },
  approvals: { icon: <Inbox size={17} />, tint: "linear-gradient(135deg,#8b5cf6,#ec4899)" },
};

const AI_INSIGHTS = [
  { id: "ai1", title: "Food cost above target", what: "31.4% vs 30.0% target (+1.4 pts).", impact: "≈ ₹1,800/day margin drag.", action: "Review wastage", href: "/wastage", detector: "food-cost v2.3" },
  { id: "ai2", title: "Vegetable wastage 2.1× baseline", what: "Trimming waste up vs 14-day avg.", impact: "Prep SOP drift likely.", action: "Check prep SOP", href: "/recipes", detector: "wastage v1.8" },
  { id: "ai3", title: "Cash variance ₹2,450", what: "Physical exceeds expected, counter 1.", impact: "Needs same-day review.", action: "Reconcile", href: "/reconciliation", detector: "cash v3.1" },
  { id: "ai4", title: "Invoice mismatch curator", what: "Sharma Dairy +₹480 vs PO rate.", impact: "Payable hold suggested.", action: "Match GRN", href: "/grn", detector: "invoice v2.0" },
];

export default function Dashboard() {
  const total = channelSplit.reduce((s, c) => s + c.value, 0);
  const [range, setRange] = useState<"Today" | "Week" | "Month">("Today");
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [decided, setDecided] = useState<Record<string, string>>({});
  const [opsOnly, setOpsOnly] = useState(false);
  const [aiQ, setAiQ] = useState("");
  const [aiA, setAiA] = useState<string | null>(null);
  const lowStock = inventory.filter((i) => i.status !== "ok");

  const askAi = () => {
    if (!aiQ.trim()) return;
    setAiA(`Based on today's demo data: food cost 31.4% (+1.4 over target) is driven by vegetable trim waste (2.1× baseline). Suggested next step: verify MID-DAY dairy count, then re-run the margin check after LOCK.`);
    toast("AI brief ready", "Grounded in today's demo data");
  };

  return (
    <div className="space-y-4 min-w-0 max-w-full">
      {/* HERO — welcome + live floor */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <AuroraCard className="xl:col-span-8 p-6 sm:p-8 card-shadow">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="brand"><LiveDot />&nbsp;Live demo · {restaurant.date}</Badge>
            <Badge tone="neutral">{restaurant.branch}</Badge>
            <span className="flex-1" />
            <span className="flex gap-1.5 p-1 rounded-full surface" role="group" aria-label="Range">
              {(["Today", "Week", "Month"] as const).map((r) => (
                <button key={r} onClick={() => setRange(r)} aria-pressed={range === r}
                  className={`px-3 h-7 rounded-full text-[12px] font-bold ${range === r ? "text-white" : "muted"}`}
                  style={range === r ? { background: "var(--ink)" } : undefined}>{r}</button>
              ))}
            </span>
          </div>
          <h1 className="display text-[30px] sm:text-[40px] font-extrabold leading-[1.05] tracking-tight mt-4 break-words">
            Good morning, Alex.<br /><span className="gradient-text">The floor is already humming.</span>
          </h1>
          <p className="text-[14.5px] muted mt-2.5 max-w-[56ch]">Revenue ₹1,28,450 · 342 orders · 2 exceptions need eyes before the lunch rush. Everything else is on track.</p>
          <div className="flex flex-wrap items-center gap-2.5 mt-5">
            <Link href="/daily-ops"><Button size="lg"><Play size={17} /> Start Daily Operations</Button></Link>
            <Link href="/reports"><Button size="lg" variant="secondary"><FileText size={17} /> Morning brief</Button></Link>
          </div>
          <div className="grid grid-cols-3 gap-2.5 mt-6 max-w-[560px] min-w-0">
            {[
              ["Occupancy", "72%", "+9 pts vs Tue"],
              ["Avg. ticket", "₹376", "+4.1%"],
              ["KOT live", "14", "2 breaching SLA"],
            ].map(([l, v, d]) => (
              <div key={l} className="surface rounded-2xl px-3.5 py-3 min-w-0 max-w-full overflow-hidden">
                <p className="text-[11px] font-bold uppercase tracking-[0.07em] muted truncate">{l}</p>
                <p className="display text-[20px] font-extrabold mt-0.5 break-words [overflow-wrap:anywhere]">{v}</p>
                <p className="text-[11.5px] muted font-medium break-words">{d}</p>
              </div>
            ))}
          </div>
        </AuroraCard>

        {/* Live floor — ink console */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="xl:col-span-4 rounded-[20px] p-5 sm:p-6 text-white card-shadow relative overflow-hidden" style={{ background: "linear-gradient(160deg,#0c1222 0%,#1e1b4b 60%,#0e7490 130%)" }}>
          <div className="flex items-center gap-2">
            <LiveDot />
            <p className="display text-[14px] font-extrabold tracking-tight">Live floor</p>
            <span className="ml-auto mono text-[11px] text-white/60">POS · 42ms</span>
          </div>
          <div className="mt-4 space-y-3 text-[13px]">
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
              <p className="flex items-center gap-2 font-bold"><Armchair size={15} /> Tables 18/25 occupied</p>
              <div className="h-2 rounded-full bg-white/15 mt-2.5 overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: "72%" }} transition={{ duration: 0.8 }} className="h-full rounded-full" style={{ background: "var(--brand-gradient)" }} />
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 space-y-2">
              <p className="flex items-center gap-2 font-bold"><Flame size={15} /> KOT queue · 14 live</p>
              {[["T-12 · 4 items", "2m"], ["T-04 · 6 items", "6m"], ["Z-221 · 3 items", "9m · SLA"]].map(([t, m]) => (
                <p key={t} className="flex justify-between gap-2 min-w-0"><span className="truncate min-w-0">{t}</span><span className="mono text-[12px] shrink-0">{m}</span></p>
              ))}
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 flex items-center gap-2">
              <Bike size={15} />
              <p className="font-bold">Riders <span className="font-medium text-white/70">· 6 on trip · avg 24m</span></p>
              <Link href="/orders" className="ml-auto text-[12.5px] font-bold underline underline-offset-4">Kitchen</Link>
            </div>
          </div>
        </motion.div>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-6 gap-3.5 stagger">
        {kpis.map((k) => {
          const m = KPI_META[k.id];
          return (
            <Card key={k.id} className="p-4 min-w-0 max-w-full overflow-hidden">
              <div className="flex items-center justify-between">
                <KpiIcon icon={m?.icon} tint={m?.tint ?? "var(--brand-gradient)"} />
                <span className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-extrabold"
                  style={k.tone === "good" ? { color: "var(--good)", background: "var(--good-bg)" } : k.tone === "warn" ? { color: "var(--warn)", background: "var(--warn-bg)" } : { color: "var(--bad)", background: "var(--bad-bg)" }}>
                  {k.tone === "good" ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {k.delta.split(" ")[0]}
                </span>
              </div>
              <p className="display text-[23px] font-extrabold tracking-tight mt-2.5 break-words [overflow-wrap:anywhere] leading-tight">{k.value}</p>
              <p className="text-[12px] font-bold muted truncate">{k.label}</p>
              <p className="text-[11.5px] muted truncate">{k.delta}</p>
              <div className="mt-1.5"><Spark data={k.spark} tone={k.tone} /></div>
            </Card>
          );
        })}
      </div>

      {/* Revenue + channel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <Card className="xl:col-span-8 p-5 sm:p-6">
          <SectionTitle title="Revenue rhythm" sub={`${range} vs previous period · dine-in, takeaway, delivery`} action={
            <span className="flex flex-wrap items-center justify-end gap-2 min-w-0">
              <Badge tone="good"><LiveDot />&nbsp;POS synced</Badge>
              <Button size="sm" variant="secondary" onClick={() => toast("Report exported", `${range} revenue · PDF ready (demo)`)}>Export</Button>
            </span>
          } />
          <RevenueChart data={revenueSeries} />
          <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-3 text-[12.5px] muted font-medium">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--brand)" }} /> {range}</span>
            <span className="flex items-center gap-1.5"><span className="w-4 border-t-2 border-dashed border-current" /> Previous period</span>
            <span className="ml-auto">Peak 1–2p · ₹22,100</span>
          </div>
        </Card>
        <Card className="xl:col-span-4 p-5 sm:p-6">
          <SectionTitle title="Sales by channel" sub="Share of today's revenue" />
          <ChannelDonut data={channelSplit} />
          <ul className="space-y-2.5 mt-2">
            {channelSplit.map((c) => {
              const pct = Math.round((c.value / total) * 100);
              return (
                <li key={c.name}>
                  <p className="flex justify-between gap-2 min-w-0 text-[13px] font-bold"><span className="truncate min-w-0">{c.name}</span><span className="muted font-semibold shrink-0 tabular-nums">{inr(c.value)} · {pct}%</span></p>
                  <div className="h-1.5 rounded-full mt-1.5" style={{ background: "var(--border)" }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.7 }} className="h-full rounded-full" style={{ background: "var(--brand-gradient)" }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* Ops + AI */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <Card className="xl:col-span-7 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="display text-[15px] font-extrabold">Daily operations</h3>
              <p className="text-[13px] muted mt-0.5">OPEN → RUN → MID-DAY → CLOSE → LOCK → LEARN</p>
            </div>
            <div className="flex items-center gap-2">
              <NeuToggle label="Pending only" pressed={opsOnly} onClick={() => setOpsOnly((v) => !v)}>Pending</NeuToggle>
              <Link href="/daily-ops"><Button size="sm" variant="secondary">Checklist</Button></Link>
            </div>
          </div>
          <ol className="relative grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
            {(opsOnly ? opsSteps.filter((s) => s.status !== "done") : opsSteps).map((s) => (
              <li key={s.id} className={s.status === "active" ? "liquid rounded-2xl p-3" : "surface-elev rounded-2xl p-3 border"} style={s.status !== "active" ? { borderColor: "var(--border)" } : undefined}>
                <p className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide">
                  {s.status === "done" ? <CheckCircle2 size={14} style={{ color: "var(--good)" }} /> : s.status === "active" ? <Loader size={14} className="animate-spin" style={{ color: "var(--brand)" }} /> : <Circle size={14} className="muted" />}
                  {s.label}
                </p>
                <p className="text-[13px] font-bold mt-1.5">{s.desc}</p>
                <p className="text-[12px] muted mt-0.5">{s.meta}</p>
              </li>
            ))}
          </ol>
        </Card>

        <AuroraCard className="xl:col-span-5 p-5 sm:p-6 card-shadow">
          <SectionTitle title="AI copilot" sub="Detected patterns — suggestions, never accusations" action={<span className="inline-flex items-center gap-1 text-[12px] font-extrabold gradient-text"><Sparkles size={14} /> 4 signals</span>} />
          <ul className="space-y-2">
            {AI_INSIGHTS.filter((i) => !dismissed.includes(i.id)).slice(0, 2).map((i) => (
              <li key={i.id} className="surface rounded-2xl p-3.5 card-shadow min-w-0 max-w-full overflow-hidden">
                <p className="text-[13.5px] font-extrabold break-words">{i.title}</p>
                <p className="text-[12.5px] mt-0.5 break-words">{i.what} <span className="muted">Impact: {i.impact}</span></p>
                <div className="flex flex-wrap items-center gap-2 mt-2.5 min-w-0">
                  <Link href={i.href}><Button size="sm"><SearchCheck size={14} /> {i.action}</Button></Link>
                  <button onClick={() => setDismissed((d) => [...d, i.id])} className="text-[12.5px] font-bold muted hover:text-current inline-flex items-center gap-1 shrink-0"><X size={13} /> Dismiss</button>
                  <span className="ml-auto mono text-[10.5px] muted truncate shrink-0 max-w-full">{i.detector}</span>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2 mt-3 surface rounded-2xl pl-4 pr-1.5 py-1.5">
            <input value={aiQ} onChange={(e) => setAiQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && askAi()}
              placeholder="Ask: why is food cost high?" className="flex-1 bg-transparent outline-none text-[13px] h-9" aria-label="Ask AI" />
            <button onClick={askAi} aria-label="Send" className="w-9 h-9 rounded-xl grid place-items-center text-white shrink-0" style={{ background: "var(--brand-gradient)" }}><Send size={15} /></button>
          </div>
          {aiA && <p className="text-[12.5px] mt-2.5 surface rounded-2xl p-3 leading-relaxed">{aiA}</p>}
        </AuroraCard>
      </div>

      {/* Approvals + inventory + activity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <Card className="xl:col-span-4 p-5">
          <SectionTitle title="Approvals" sub="7 waiting · 2 urgent" action={<Link href="/approvals"><Button size="sm" variant="ghost">Inbox</Button></Link>} />
          {approvals.some((a) => a.priority === "High" && !decided[a.id]) && (
            <BrutalCallout className="mb-3 !p-2.5 flex items-center gap-2 text-[12.5px] font-extrabold">
              <AlertTriangle size={15} /> 2 URGENT — act before 6p
            </BrutalCallout>
          )}
          <ul className="divide-y min-w-0" style={{ borderColor: "var(--border)" }}>
            {approvals.slice(0, 4).map((a) => (
              <li key={a.id} className="py-2.5 flex items-center gap-2.5 min-w-0">
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-bold truncate">{a.type} <span className="muted font-semibold mono text-[11.5px]">· {a.id}</span></p>
                  <p className="text-[12px] muted truncate">{a.detail} · {a.age} ago · {a.amount}</p>
                </div>
                {decided[a.id] ? <Badge tone={decided[a.id] === "Approved" ? "good" : "bad"}>{decided[a.id]}</Badge> : (
                  <span className="flex gap-1.5 shrink-0">
                    <button aria-label={`Approve ${a.id}`} onClick={() => { setDecided((d) => ({ ...d, [a.id]: "Approved" })); toast(`${a.id} approved`, a.detail); }} className="w-7 h-7 grid place-items-center rounded-lg text-white" style={{ background: "var(--brand-gradient)" }}><Check size={14} /></button>
                    <button aria-label={`Reject ${a.id}`} onClick={() => { setDecided((d) => ({ ...d, [a.id]: "Rejected" })); toast(`${a.id} rejected`, "Reason requested"); }} className="w-7 h-7 grid place-items-center rounded-lg surface"><X size={14} /></button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Card>

        <Card className="xl:col-span-4 p-5">
          <SectionTitle title="Stock alerts" sub={`${lowStock.length} items below minimum`} action={<Link href="/inventory"><Button size="sm" variant="ghost">Stock room</Button></Link>} />
          <ul className="space-y-2">
            {lowStock.map((i) => (
              <li key={i.item} className="flex items-center justify-between gap-2 surface-elev rounded-2xl px-3.5 py-2.5 border" style={{ borderColor: "var(--border)" }}>
                <span className="min-w-0"><span className="block text-[13px] font-bold truncate">{i.item}</span><span className="block text-[11.5px] muted">{i.value} on hand</span></span>
                <Badge tone={i.status === "critical" ? "critical" : "low"}>{i.stock}</Badge>
              </li>
            ))}
          </ul>
          <Link href="/purchase-orders" className="inline-flex items-center gap-1 text-[13px] font-extrabold mt-3" style={{ color: "var(--brand)" }}>Raise purchase request <ArrowUpRight size={14} /></Link>
        </Card>

        <Card className="xl:col-span-4 p-5">
          <SectionTitle title="Pulse" sub="Latest across the branch" action={<Badge tone="neutral">5 events</Badge>} />
          <ol className="relative ml-1.5 border-l pl-5 space-y-3.5" style={{ borderColor: "var(--border)" }}>
            {activity.slice(0, 5).map((e) => (
              <li key={e.id} className="relative">
                <span className="absolute -left-[26px] top-1 w-2.5 h-2.5 rounded-full ring-4 ring-[var(--card)]" style={{ background: "var(--brand)" }} />
                <p className="text-[13px] font-bold leading-snug">{e.text}</p>
                <p className="text-[12px] muted">{e.user} · {e.branch} · {e.ago}</p>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      {/* System + terminal */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <CyberPanel className="xl:col-span-4 card-shadow p-5">
          <div className="flex items-center gap-2">
            <LiveDot />
            <h3 className="display text-[14px] font-extrabold">Nervous system</h3>
            <Zap size={14} style={{ color: "var(--cyan)" }} />
          </div>
          <div className="cyber-line rounded-full my-3.5" />
          <ul className="text-[13px] space-y-2.5 min-w-0">
            {[["POS link", "Connected · 42ms", "ok"], ["Zomato import", "Synced 9:42p", "ok"], ["Tally export", "Queued · 12 docs", "warn"], ["CCTV bridge", "2 cams offline", "warn"]].map(([k, v]) => (
              <li key={k as string} className="flex items-center justify-between gap-2 min-w-0">
                <span className="font-bold truncate min-w-0">{k}</span>
                <span className="muted text-[12.5px] font-medium truncate shrink-0">{v}</span>
              </li>
            ))}
          </ul>
          <Link href="/integrations" className="inline-flex items-center gap-1 text-[13px] font-extrabold mt-3" style={{ color: "var(--brand)" }}>Open diagnostics <ArrowUpRight size={14} /></Link>
        </CyberPanel>
        <div className="xl:col-span-8">
          <Terminal
            title="detector-tail — anomaly monitors"
            rows={[
              { sev: "info", time: "21:42:08", id: "food-cost@2.3", msg: "scan complete · 31.4% vs 30.0% target · 6 evidence linked" },
              { sev: "warn", time: "21:38:51", id: "wastage@1.8", msg: "veg trim 2.1× baseline · kitchen · conf 0.87" },
              { sev: "crit", time: "21:20:14", id: "cash@3.1", msg: "variance ₹2,450 @ counter-1 · manager review" },
              { sev: "ok", time: "21:05:02", id: "pos-sync", msg: "342 bills reconciled · 0 missing sequences" },
            ]}
          />
        </div>
      </div>

      {/* Branch compare */}
      <Card className="p-5 sm:p-6">
        <SectionTitle title="Branch scoreboard" sub="Demo group · Nashik live, second site onboarding" action={<Button size="sm" variant="secondary" onClick={() => toast("Invite sent", "Branch 02 onboarding (demo)")}>Invite branch</Button>} />
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            ["Restaurant 01 — Nashik", "₹1,28,450 today", 92, "Live"],
            ["Restaurant 02 — Upcoming", "Onboarding · opens Nov", 24, "Setup"],
          ].map(([n, s, w, b]) => (
            <div key={n as string} className="surface-elev rounded-2xl p-4 border min-w-0 max-w-full overflow-hidden" style={{ borderColor: "var(--border)" }}>
              <p className="flex items-center justify-between gap-2 min-w-0 text-[13.5px] font-extrabold"><span className="truncate min-w-0">{n}</span><Badge tone={b === "Live" ? "good" : "neutral"}>{b as string}</Badge></p>
              <p className="text-[12.5px] muted mt-0.5 break-words">{s}</p>
              <div className="h-2 rounded-full mt-3 overflow-hidden" style={{ background: "var(--border)" }}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${w}%` }} transition={{ duration: 0.8 }} className="h-full rounded-full" style={{ background: "var(--brand-gradient)" }} />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

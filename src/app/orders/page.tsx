"use client";

import { useState } from "react";
import { Flame, Check, Printer } from "lucide-react";
import { Card, SectionTitle, Badge, Button, Input } from "@/components/ui";
import { NeuToggle, LiveDot } from "@/components/effects";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

const kots = [
  { id: "KOT-412", table: "T-12", items: ["2× Paneer Tikka", "1× Dal Fry"], station: "Tandoor", age: "6m", status: "Firing" },
  { id: "KOT-411", table: "T-04", items: ["1× Veg Biryani", "2× Raita"], station: "Main", age: "11m", status: "Ready" },
  { id: "KOT-410", table: "Parcel", items: ["3× Masala Dosa"], station: "South", age: "14m", status: "Ready" },
  { id: "KOT-409", table: "T-09", items: ["1× Paneer Lababdar", "4× Naan"], station: "Main", age: "19m", status: "Delayed" },
];

const FILTERS = ["All", "Firing", "Ready", "Delayed"] as const;

export default function OrdersPage() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [served, setServed] = useState<string[]>([]);
  const [prep, setPrep] = useState<string[]>(["Paneer marination", "Dosa batter fermented"]);
  const rows = kots.filter(
    (r) =>
      (filter === "All" || r.status === filter) &&
      (!q || `${r.id} ${r.table} ${r.items.join(" ")} ${r.station} ${r.status}`.toLowerCase().includes(q.toLowerCase()))
  );
  const togglePrep = (t: string) => setPrep((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));

  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Orders & Kitchen" sub="Live kitchen tickets, preparation and handover" actions={<Button variant="secondary" onClick={() => toast("KOT display", "Opened fullscreen (demo)")}>KOT Display</Button>} />

      <Card className="p-0 overflow-hidden min-w-0 max-w-full">
        <div className="px-5 pt-5 pb-4 border-b min-w-0" style={{ borderColor: "var(--border)" }}>
          <SectionTitle title="Live KOTs" sub="4 active · average fire time 9m" action={<Badge tone="good"><LiveDot />&nbsp;Kitchen normal</Badge>} />
          <div className="flex flex-wrap items-center gap-2">
            <div className="max-w-[300px] flex-1 min-w-[180px]">
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tickets…" aria-label="Search tickets" />
            </div>
            <span className="flex flex-wrap gap-1.5" role="group" aria-label="Status filter">
              {FILTERS.map((f) => (
                <NeuToggle key={f} label={`${f} tickets`} pressed={filter === f} onClick={() => setFilter(f)}>{f}</NeuToggle>
              ))}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4" style={{ background: "var(--card-elev)" }}>
          {rows.map((k) => {
            const done = served.includes(k.id);
            return (
              <article key={k.id} className={cn("receipt p-0 overflow-hidden min-w-0", done && "opacity-60")}>
                <div className="flex items-center gap-2 px-4 py-3 border-b border-dashed min-w-0 ticket-edge" style={{ borderColor: "var(--border)" }}>
                  <Flame size={15} style={{ color: k.status === "Delayed" ? "var(--bad)" : "var(--warn)" }} className="shrink-0" />
                  <p className="mono font-extrabold text-[13.5px] truncate">{k.id}</p>
                  <span className="muted text-[12px] font-semibold truncate">· {k.table} · {k.station}</span>
                  <span className="ml-auto flex items-center gap-2 shrink-0">
                    <span className="mono text-[12px] muted font-bold">{k.age}</span>
                    <Badge tone={k.status === "Ready" ? "good" : k.status === "Delayed" ? "bad" : "warn"}>{done ? "Served" : k.status}</Badge>
                  </span>
                </div>
                <ul className="px-4 py-3 space-y-1.5">
                  {k.items.map((it) => (
                    <li key={it} className="flex items-center gap-2.5 text-[13.5px] font-semibold min-w-0">
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "var(--brand)" }} />
                      <span className="break-words min-w-0">{it}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2 px-4 pb-4 min-w-0">
                  {!done ? (
                    <>
                      <Button size="sm" onClick={() => { setServed((s) => [...s, k.id]); toast(`${k.id} served`, `${k.table} · handed over (demo)`); }}><Check size={14} /> Bump</Button>
                      <Button size="sm" variant="secondary" onClick={() => toast("Printing", `${k.id} reprint (demo)`)}><Printer size={14} /> Reprint</Button>
                    </>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => setServed((s) => s.filter((x) => x !== k.id))}>Recall</Button>
                  )}
                </div>
              </article>
            );
          })}
          {rows.length === 0 && <p className="muted text-sm text-center py-8 md:col-span-2">No tickets match — try another status or search.</p>}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <Card className="p-0 overflow-hidden min-w-0 max-w-full">
          <div className="px-5 pt-4 pb-3 border-b" style={{ borderColor: "var(--border)" }}>
            <SectionTitle title="Preparation checklist" sub="Evening prep" action={<Badge tone="neutral">{prep.length}/4 done</Badge>} />
          </div>
          <ul className="p-2.5 space-y-1">
            {["Paneer marination", "Dosa batter fermented", "Naan dough proofing", "Gravies topped up"].map((item) => {
              const checked = prep.includes(item);
              return (
                <li key={item}>
                  <button onClick={() => togglePrep(item)} aria-pressed={checked} className="w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-[13.5px] font-medium hover:bg-black/[0.03] dark:hover:bg-white/[0.05] min-w-0">
                    <span className={cn("w-6 h-6 rounded-lg grid place-items-center shrink-0 border transition-all", checked ? "text-white border-transparent" : "surface")} style={checked ? { background: "var(--brand-gradient)" } : undefined}>
                      {checked && <Check size={14} strokeWidth={3} />}
                    </span>
                    <span className={cn("min-w-0 flex-1 break-words", checked && "line-through opacity-70")}>{item}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card className="p-0 overflow-hidden min-w-0 max-w-full">
          <div className="px-5 pt-4 pb-3 border-b" style={{ borderColor: "var(--border)" }}>
            <SectionTitle title="Hygiene & temperature" sub="Fridge log today" />
          </div>
          <ul className="p-2.5 space-y-1 min-w-0">
            {[["Walk-in 3.8°C", "ok"], ["Dairy fridge 4.2°C", "ok"], ["Freezer −18°C", "ok"], ["Gas + equipment check", "signed"]].map(([l, v]) => (
              <li key={l} className="flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 min-w-0">
                <span className="text-[13.5px] font-medium truncate min-w-0 flex-1">{l}</span>
                <Badge tone="good">{v}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

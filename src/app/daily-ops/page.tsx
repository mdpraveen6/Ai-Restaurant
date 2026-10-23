"use client";

import { useState } from "react";
import { CheckCircle2, Loader, Circle, Clock, PartyPopper, Check } from "lucide-react";
import { opsSteps } from "@/mocks/data";
import { Card, SectionTitle, Badge, Button } from "@/components/ui";
import { ClayCard } from "@/components/effects";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

const tasks = [
  { stage: "OPEN", items: ["Attendance marked 24/27", "Opening cash ₹15,000 verified", "Equipment checklist signed"] },
  { stage: "RUN", items: ["Live KOT firing normally", "Lunch rush cover adequate"] },
  { stage: "MID-DAY", items: ["Dairy count pending verification", "Tomato reorder below minimum"] },
  { stage: "CLOSE", items: ["Physical cash count", "UPI / card settlement pull", "Wastage log review"] },
  { stage: "LOCK", items: ["Manager submits closing", "Owner reviews exceptions"] },
];

const STAGE_TINT: Record<string, string> = {
  OPEN: "linear-gradient(135deg,#0d9488,#22d3ee)",
  RUN: "linear-gradient(135deg,#4f46e5,#8b5cf6)",
  "MID-DAY": "linear-gradient(135deg,#f59e0b,#ef4444)",
  CLOSE: "linear-gradient(135deg,#6366f1,#22d3ee)",
  LOCK: "linear-gradient(135deg,#8b5cf6,#ec4899)",
};

export default function DailyOps() {
  const [done, setDone] = useState<string[]>(["Attendance marked 24/27", "Opening cash ₹15,000 verified", "Equipment checklist signed", "Live KOT firing normally", "Lunch rush cover adequate"]);
  const toggle = (item: string) => setDone((d) => (d.includes(item) ? d.filter((x) => x !== item) : [...d, item]));
  const total = tasks.reduce((s, x) => s + x.items.length, 0);
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Daily Operations" sub="Tue 14 Oct 2026 · Restaurant 01 — Nashik · Follow the OPEN → LEARN cycle" actions={<Button onClick={() => toast("Mid-day review submitted", `${done.length}/${total} tasks done (demo)`)}>Submit Mid-day Review</Button>} />
      <ClayCard className="flex flex-wrap items-center gap-3">
        <span className="w-11 h-11 rounded-2xl grid place-items-center text-white shrink-0" style={{ background: "var(--brand-gradient)" }}><PartyPopper size={20} /></span>
        <div className="min-w-0 flex-1 basis-48">
          <p className="font-extrabold text-[14px]">Getting started? Follow the 6-step day.</p>
          <p className="text-[13px] muted">OPEN → RUN → MID-DAY → CLOSE → LOCK → LEARN. {done.length}/{total} tasks complete.</p>
        </div>
        <div className="h-2 w-40 max-w-full rounded-full overflow-hidden shrink-0" style={{ background: "var(--border)" }} role="progressbar" aria-valuenow={Math.round((done.length / total) * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Checklist progress">
          <div className="h-full rounded-full transition-all" style={{ width: `${(done.length / total) * 100}%`, background: "var(--brand-gradient)" }} />
        </div>
        <Button variant="secondary" size="sm" onClick={() => toast("Tour starting", "2-minute walkthrough (demo)")}>Watch 2-min tour</Button>
      </ClayCard>

      {/* stage tracker */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5 stagger">
        {opsSteps.map((s) => (
          <Card key={s.id} className="p-3.5 flex flex-col gap-1 min-h-[118px]">
            <p className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.06em]">
              {s.status === "done" ? <CheckCircle2 size={14} style={{ color: "var(--good)" }} /> : s.status === "active" ? <Loader size={14} className="animate-spin" style={{ color: "var(--brand)" }} /> : <Circle size={14} className="muted" />}
              <span className="truncate">{s.label}</span>
            </p>
            <p className="text-[13px] font-bold leading-snug break-words">{s.desc}</p>
            <p className="text-[12px] muted mt-auto flex items-center gap-1 min-w-0"><Clock size={12} className="shrink-0" /><span className="truncate">{s.meta}</span></p>
          </Card>
        ))}
      </div>

      {/* task cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {tasks.map((task) => {
          const complete = task.items.every((i) => done.includes(i));
          const n = task.items.filter((i) => done.includes(i)).length;
          return (
            <Card key={task.stage} className="p-0 overflow-hidden min-w-0 max-w-full">
              <div className="flex items-center gap-3 px-5 pt-4 pb-3.5 border-b min-w-0" style={{ borderColor: "var(--border)" }}>
                <span className="display grid place-items-center h-9 px-3 rounded-xl text-white text-[12px] font-extrabold tracking-wide shrink-0" style={{ background: STAGE_TINT[task.stage] ?? "var(--brand-gradient)" }}>
                  {task.stage}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-extrabold">{n}/{task.items.length} tasks complete</p>
                  <div className="h-1.5 rounded-full mt-1.5 overflow-hidden" style={{ background: "var(--border)" }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${(n / task.items.length) * 100}%`, background: STAGE_TINT[task.stage] ?? "var(--brand-gradient)" }} />
                  </div>
                </div>
                <Badge tone={complete ? "done" : task.stage === "MID-DAY" ? "active" : "pending"}>{complete ? "Done" : task.stage === "MID-DAY" ? "In progress" : "Track"}</Badge>
              </div>
              <ul className="p-2.5 space-y-1">
                {task.items.map((item) => {
                  const checked = done.includes(item);
                  return (
                    <li key={item}>
                      <button onClick={() => toggle(item)} aria-pressed={checked}
                        className={cn("w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-[13.5px] font-medium transition-colors min-w-0",
                          checked ? "muted" : "hover:bg-black/[0.03] dark:hover:bg-white/[0.05]")}>
                        <span className={cn("w-6 h-6 rounded-lg grid place-items-center shrink-0 border transition-all",
                          checked ? "text-white border-transparent" : "surface")}
                          style={checked ? { background: "var(--brand-gradient)" } : undefined}>
                          {checked && <Check size={14} strokeWidth={3} />}
                        </span>
                        <span className={cn("min-w-0 flex-1 break-words", checked && "line-through opacity-70")}>{item}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

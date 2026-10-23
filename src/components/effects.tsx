"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/* Style 1 — Glassmorphism */
export function GlassPanel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("glass card-radius p-5", className)}>{children}</div>;
}

/* Style 2 — Liquid Glass pill / control */
export function LiquidPill({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("liquid liquid-pill px-4 py-2", className)}>{children}</div>;
}

/* Style 3 — Neumorphism compact toggle */
export function NeuToggle({
  pressed, onClick, label, children,
}: { pressed: boolean; onClick: () => void; label: string; children: ReactNode }) {
  return (
    <button
      aria-pressed={pressed}
      aria-label={label}
      onClick={onClick}
      className={cn("neu neu-toggle rounded-full px-3.5 h-9 text-[13px] font-semibold inline-flex items-center gap-2 transition-all hover:brightness-[1.03]", pressed && "text-[var(--brand)]")}
    >
      {children}
    </button>
  );
}

/* Style 4 — Claymorphism friendly card */
export function ClayCard({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("clay p-5", className)}>{children}</div>;
}

/* Style 5 — Skeuomorphism receipt */
export function Receipt({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("receipt p-5 mono text-[12.5px] leading-relaxed min-w-0 max-w-full overflow-hidden break-words", className)}>{children}</div>;
}

/* Style 6 — Auroramorphism highlight */
export function AuroraCard({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={cn("aurora card-radius card-shadow p-5", className)}>
      {children}
    </motion.div>
  );
}

/* Style 7 — Cybermorphism status panel */
export function CyberPanel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("cyber card-radius p-5", className)}>{children}</div>;
}

export function LiveDot() {
  return <span className="live-dot inline-block" aria-label="Live" />;
}

/* Style 8 — Neo-Brutalism callout (use sparingly) */
export function BrutalCallout({ className, children }: { className?: string; children: ReactNode }) {
  return <div role="alert" className={cn("brutal p-4", className)}>{children}</div>;
}

/* Style 10 — Terminalism log */
export function Terminal({ title, rows }: { title: string; rows: { sev: "crit" | "warn" | "info" | "ok"; time: string; id: string; msg: string }[] }) {
  const sevClass = { crit: "sev sev-crit", warn: "sev sev-warn", info: "sev sev-info", ok: "sev sev-ok" };
  const sevLabel = { crit: "CRIT", warn: "WARN", info: "INFO", ok: "OK" };
  return (
    <div className="terminal overflow-hidden">
      <div className="terminal-bar flex items-center gap-2 px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <i className="w-2.5 h-2.5 rounded-full bg-[#f87171] block" />
          <i className="w-2.5 h-2.5 rounded-full bg-[#fbbf24] block" />
          <i className="w-2.5 h-2.5 rounded-full bg-[#4ade80] block" />
        </span>
        <span className="text-[12px] font-semibold tracking-wide ml-2">{title}</span>
      </div>
      <ul className="max-h-[260px] overflow-y-auto scroll-thin divide-y divide-[#1e2a45]">
        {rows.map((r) => (
          <li key={r.id} className="px-4 py-2 text-[12px] flex items-center gap-3 min-w-0">
            <span className={sevClass[r.sev]}>{sevLabel[r.sev]}</span>
            <span className="text-slate-400 shrink-0 whitespace-nowrap">{r.time}</span>
            <span className="text-cyan-300/80 shrink-0 whitespace-nowrap">{r.id}</span>
            <span className="truncate min-w-0 flex-1">{r.msg}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* Style 11 — Bento grid primitives */
export function Bento({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("grid grid-cols-1 md:grid-cols-6 gap-3.5", className)}>{children}</div>;
}

export function BentoItem({ span, className, children }: { span?: string; className?: string; children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className={cn(span ?? "md:col-span-2", className)}>
      {children}
    </motion.div>
  );
}

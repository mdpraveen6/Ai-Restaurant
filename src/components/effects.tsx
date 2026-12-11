"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/* Style 1 — Glassmorphism */
export function GlassPanel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("glass rounded-2xl p-5 sm:p-6", className)}>{children}</div>;
}

/* Style 2 — Liquid Glass pill / control */
export function LiquidPill({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("liquid rounded-full px-4 py-2", className)}>{children}</div>;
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
      className={cn(
        "inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-[12px] font-medium transition-colors border",
        pressed ? "text-[var(--brand)]" : "text-[var(--muted)] hover:text-[var(--text)]"
      )}
      style={pressed
        ? { background: "color-mix(in srgb, var(--brand) 7%, transparent)", borderColor: "color-mix(in srgb, var(--brand) 20%, transparent)" }
        : { background: "var(--card-elev)", borderColor: "var(--border)" }}
    >
      {children}
    </button>
  );
}

/* Style 4 — Claymorphism friendly card */
export function ClayCard({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("clay p-5 sm:p-6", className)}>{children}</div>;
}

/* Style 5 — Skeuomorphism receipt */
export function Receipt({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("receipt p-5 mono text-[12.5px] leading-relaxed min-w-0 max-w-full overflow-hidden break-words", className)}>{children}</div>;
}

/* Style 6 — Auroramorphism highlight */
export function AuroraCard({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className={cn("aurora rounded-2xl card-shadow p-5 sm:p-6", className)}>
      {children}
    </motion.div>
  );
}

/* Style 7 — Cybermorphism status panel */
export function CyberPanel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("cyber rounded-2xl p-5 sm:p-6", className)}>{children}</div>;
}

export function LiveDot() {
  return <span className="live-dot inline-block" aria-label="Live" />;
}

/* Style 8 — Neo-Brutalism callout (use sparingly) */
export function BrutalCallout({ className, children }: { className?: string; children: ReactNode }) {
  return <div role="alert" className={cn("brutal rounded-xl p-4", className)}>{children}</div>;
}

/* Style 10 — Terminalism log */
export function Terminal({ title, rows }: { title: string; rows: { sev: "crit" | "warn" | "info" | "ok"; time: string; id: string; msg: string }[] }) {
  const sevClass = { crit: "sev sev-crit", warn: "sev sev-warn", info: "sev sev-info", ok: "sev sev-ok" };
  const sevLabel = { crit: "CRIT", warn: "WARN", info: "INFO", ok: "OK" };
  return (
    <div className="terminal overflow-hidden rounded-xl">
      <div className="terminal-bar flex items-center gap-2 px-3.5 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <i className="w-2 h-2 rounded-full bg-[#f87171] block" />
          <i className="w-2 h-2 rounded-full bg-[#fbbf24] block" />
          <i className="w-2 h-2 rounded-full bg-[#4ade80] block" />
        </span>
        <span className="text-[11px] font-medium tracking-wide ml-2">{title}</span>
      </div>
      <ul className="max-h-[260px] overflow-y-auto scroll-thin divide-y divide-[#24272f]">
        {rows.map((r) => (
          <li key={r.id} className="px-3.5 py-2 text-[11.5px] flex items-center gap-3 min-w-0">
            <span className={sevClass[r.sev]}>{sevLabel[r.sev]}</span>
            <span className="text-slate-500 shrink-0 whitespace-nowrap tabular-nums">{r.time}</span>
            <span className="text-cyan-300/70 shrink-0 whitespace-nowrap">{r.id}</span>
            <span className="truncate min-w-0 flex-1 text-slate-300">{r.msg}</span>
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
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className={cn(span ?? "md:col-span-2", className)}>
      {children}
    </motion.div>
  );
}

/* New refined components */
export function StatCard({ label, value, delta, icon, trend = "neutral", sparkline }: { 
  label: string; 
  value: string | number; 
  delta?: string; 
  icon?: ReactNode; 
  trend?: "good" | "warn" | "bad" | "neutral";
  sparkline?: ReactNode;
}) {
  const trendColors = {
    good: "var(--good)",
    warn: "var(--warn)", 
    bad: "var(--bad)",
    neutral: "var(--muted)"
  };
  return (
    <div className="panel panel-hover rounded-2xl p-5 min-w-0 max-w-full overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.07em] muted truncate">{label}</p>
          <p className="display text-[24px] font-extrabold tracking-tight mt-1.5 break-words [overflow-wrap:anywhere] leading-tight">{value}</p>
          {delta && <p className="text-[12px] font-semibold mt-1" style={{ color: trendColors[trend] }}>{delta}</p>}
        </div>
        {icon && <div className="w-10 h-10 rounded-xl grid place-items-center text-white shrink-0 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.2)]" style={{ background: "var(--brand-gradient)" }}>{icon}</div>}
      </div>
      {sparkline && <div className="mt-2 h-6 w-full">{sparkline}</div>}
    </div>
  );
}

export function MetricRow({ label, value, sub, trend }: { 
  label: string; 
  value: string | number; 
  sub?: string; 
  trend?: "good" | "warn" | "bad" | "neutral";
}) {
  const trendColors = {
    good: "var(--good)",
    warn: "var(--warn)", 
    bad: "var(--bad)",
    neutral: "var(--muted)"
  };
  return (
    <div className="surface-elev rounded-2xl p-4 border min-w-0 max-w-full overflow-hidden" style={{ borderColor: "var(--border)" }}>
      <p className="text-[11px] font-bold uppercase tracking-[0.07em] muted truncate">{label}</p>
      <p className="display text-[20px] font-extrabold mt-1 break-words [overflow-wrap:anywhere]">{value}</p>
      {sub && <p className="text-[11.5px] muted font-medium mt-0.5 break-words">{sub}</p>}
    </div>
  );
}

export function ProgressRing({ value, size = 80, strokeWidth = 6, className }: { 
  value: number; 
  size?: number; 
  strokeWidth?: number; 
  className?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <svg className={cn("shrink-0", className)} width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle 
        cx={size / 2} 
        cy={size / 2} 
        r={radius} 
        fill="none" 
        stroke="var(--border)" 
        strokeWidth={strokeWidth} 
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--brand)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: "stroke-dashoffset 0.8s ease-out" }}
      />
    </svg>
  );
}

export function StatusDot({ status, size = 8, pulse = false }: { 
  status: "online" | "busy" | "away" | "offline"; 
  size?: number; 
  pulse?: boolean;
}) {
  const colors = {
    online: "#22c55e",
    busy: "#ef4444",
    away: "#f59e0b",
    offline: "#94a3b8"
  };
  return (
    <span 
      className={cn("inline-block rounded-full", pulse && "animate-pulse")} 
      style={{ width: size, height: size, background: colors[status] }}
    />
  );
}

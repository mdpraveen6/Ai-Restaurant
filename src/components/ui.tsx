import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "ink" | "brutal";
type Size = "sm" | "md" | "lg";

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-1.5 font-medium transition-all duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "h-8 px-3 text-[12px] rounded-lg" : size === "lg" ? "h-11 px-5 text-[13.5px] rounded-lg" : "h-9 px-3.5 text-[12.5px] rounded-lg",
        variant === "primary" && "text-white hover:brightness-110 active:brightness-95 shadow-[0_1px_2px_rgba(16,24,40,0.12)]",
        variant === "ink" && "bg-[var(--ink)] text-[var(--card)] shadow-[var(--shadow-xs)] hover:brightness-110",
        variant === "secondary" && "surface hover:border-[var(--border-strong)] hover:bg-[var(--card-elev)]",
        variant === "ghost" && "hover:bg-[var(--card-elev)]",
        variant === "danger" && "bg-rose-600 text-white shadow-[var(--shadow-xs)] hover:bg-rose-700",
        variant === "brutal" && "brutal-btn bg-amber-300 text-black",
        className
      )}
      style={variant === "primary" ? { background: "var(--brand-solid)" } : undefined}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Card({ className, children, style }: { className?: string; children: ReactNode; style?: React.CSSProperties }) {
  return <div className={cn("panel min-w-0 max-w-full overflow-hidden", className)} style={style}>{children}</div>;
}

export function SectionTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between mb-4 min-w-0 max-w-full">
      <div className="min-w-0 flex-1">
        <h3 className="display text-[13.5px] font-semibold tracking-[-0.01em] break-words">{title}</h3>
        {sub ? <p className="text-[12px] muted mt-1 break-words">{sub}</p> : null}
      </div>
      {action ? <div className="flex flex-wrap items-center gap-1.5 min-w-0 sm:shrink-0 sm:max-w-[55%] sm:justify-end">{action}</div> : null}
    </div>
  );
}

const toneStyle: Record<string, React.CSSProperties> = {
  good: { color: "var(--good)", background: "var(--good-bg)", border: "1px solid color-mix(in srgb, var(--good) 16%, transparent)" },
  warn: { color: "var(--warn)", background: "var(--warn-bg)", border: "1px solid color-mix(in srgb, var(--warn) 18%, transparent)" },
  bad: { color: "var(--bad)", background: "var(--bad-bg)", border: "1px solid color-mix(in srgb, var(--bad) 16%, transparent)" },
  info: { color: "var(--info)", background: "var(--info-bg)", border: "1px solid color-mix(in srgb, var(--info) 16%, transparent)" },
  brand: { color: "var(--brand)", background: "color-mix(in srgb, var(--brand) 8%, transparent)", border: "1px solid color-mix(in srgb, var(--brand) 18%, transparent)" },
  neutral: { color: "var(--muted)", background: "var(--card-elev)", border: "1px solid var(--border)" },
  ok: { color: "var(--good)", background: "var(--good-bg)", border: "1px solid color-mix(in srgb, var(--good) 16%, transparent)" },
  low: { color: "var(--warn)", background: "var(--warn-bg)", border: "1px solid color-mix(in srgb, var(--warn) 18%, transparent)" },
  critical: { color: "var(--bad)", background: "var(--bad-bg)", border: "1px solid color-mix(in srgb, var(--bad) 16%, transparent)" },
  done: { color: "var(--good)", background: "var(--good-bg)", border: "1px solid color-mix(in srgb, var(--good) 16%, transparent)" },
  active: { color: "var(--brand)", background: "color-mix(in srgb, var(--brand) 8%, transparent)", border: "1px solid color-mix(in srgb, var(--brand) 18%, transparent)" },
  pending: { color: "var(--muted)", background: "var(--card-elev)", border: "1px solid var(--border)" },
};

export function Badge({ tone = "neutral", children }: { tone?: string; children: ReactNode }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-medium whitespace-nowrap shrink-0"
      style={toneStyle[tone] ?? toneStyle.neutral}
    >
      {children}
    </span>
  );
}

export function PageHero({
  icon, title, sub, badges, chips, actions, gradient, iconGradient, glow,
}: {
  icon: ReactNode;
  title: string;
  sub: string;
  badges?: ReactNode;
  chips?: { icon?: ReactNode; label: string }[];
  actions?: ReactNode;
  gradient?: string;
  iconGradient?: string;
  glow?: string;
}) {
  const accent = glow ?? "var(--brand)";
  return (
    <Card className="relative p-0 overflow-hidden min-w-0 max-w-full">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
        style={{ background: gradient ?? "linear-gradient(90deg, #4f46e5, #0d9488, #7c3aed)", opacity: 0.9 }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-16 h-[280px] w-[280px] rounded-full"
        style={{ background: `radial-gradient(closest-side, color-mix(in srgb, ${accent} 11%, transparent), transparent)` }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-28 -left-16 h-[240px] w-[240px] rounded-full"
        style={{ background: `radial-gradient(closest-side, color-mix(in srgb, var(--kpi-teal) 7%, transparent), transparent)` }}
      />
      <div className="relative p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span
              className="w-11 h-11 rounded-xl grid place-items-center text-white shrink-0"
              style={{
                background: iconGradient ?? "linear-gradient(135deg, #4338ca 0%, #4f46e5 48%, #0d9488 100%)",
                boxShadow: `0 12px 24px -12px color-mix(in srgb, ${accent} 65%, transparent)`,
              }}
            >
              {icon}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="display text-[24px] sm:text-[27px] font-extrabold tracking-tight break-words">{title}</h1>
                {badges}
              </div>
              <p className="text-[13px] muted mt-1 max-w-[68ch]">{sub}</p>
              {chips?.length ? (
                <div className="flex flex-wrap items-center gap-1.5 mt-3">
                  {chips.map((c) => (
                    <span
                      key={c.label}
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold"
                      style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
                    >
                      {c.icon}
                      {c.label}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2 min-w-0">{actions}</div> : null}
        </div>
      </div>
    </Card>
  );
}

export function KpiCard({
  label, value, sub, icon, tint, badge, progress,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: ReactNode;
  tint: string;
  badge?: ReactNode;
  progress?: number;
}) {
  return (
    <Card className="group relative p-0 min-w-0 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-pop)]">
      <div aria-hidden className="h-[3px] w-full" style={{ background: `linear-gradient(90deg, ${tint}, color-mix(in srgb, ${tint} 25%, transparent))` }} />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-12 -right-10 h-28 w-28 rounded-full opacity-70"
        style={{ background: `radial-gradient(closest-side, color-mix(in srgb, ${tint} 13%, transparent), transparent)` }}
      />
      <div className="relative p-4">
        <div className="flex items-start justify-between gap-2">
          <span
            className="w-9 h-9 rounded-xl grid place-items-center shrink-0"
            style={{ background: `color-mix(in srgb, ${tint} 11%, transparent)`, color: tint }}
          >
            {icon}
          </span>
          {badge}
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] muted mt-3 truncate">{label}</p>
        <p className="display text-[19px] sm:text-[22px] font-extrabold tracking-tight leading-tight mt-1 break-words [overflow-wrap:anywhere] tabular-nums">{value}</p>
        {sub ? <p className="text-[10.5px] muted mt-0.5 truncate">{sub}</p> : null}
        {typeof progress === "number" ? (
          <div className="h-1.5 rounded-full overflow-hidden mt-2.5" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
            <span className="block h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, progress))}%`, background: `linear-gradient(90deg, ${tint}, color-mix(in srgb, ${tint} 45%, transparent))` }} />
          </div>
        ) : null}
      </div>
    </Card>
  );
}

export function PanelHead({
  icon, title, sub, action,
}: { icon: ReactNode; title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="px-5 pt-5 pb-4 border-b min-w-0" style={{ borderColor: "var(--border)" }}>
      <div className="flex items-start gap-3">
        <span
          className="w-10 h-10 rounded-xl grid place-items-center text-white shrink-0"
          style={{ background: "linear-gradient(135deg, #4338ca, #0d9488)", boxShadow: "0 10px 22px -10px color-mix(in srgb, var(--brand) 55%, transparent)" }}
        >
          {icon}
        </span>
        <div className="flex-1 min-w-0">
          <SectionTitle title={title} sub={sub} action={action} />
        </div>
      </div>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="block text-[13px] font-bold mb-1.5">{label}</span>
      {children}
      {hint ? <span className="block text-[12px] muted mt-1">{hint}</span> : null}
    </label>
  );
}

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full h-10 px-3 rounded-lg surface text-[13px] placeholder:text-[var(--faint)]",
        "focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--brand)] transition-all duration-150",
        "hover:border-[var(--border-strong)]",
        className
      )}
      {...rest}
    />
  );
}

export function DataTable<T extends Record<string, unknown>>({
  columns, rows, rowKey, empty,
}: {
  columns: { key: string; label: string; render?: (row: T) => ReactNode; align?: "left" | "right" }[];
  rows: T[];
  rowKey: (row: T, i: number) => string;
  empty?: ReactNode;
}) {
  if (rows.length === 0) return <>{empty ?? <Empty title="No records found" sub="Try adjusting filters." />}</>;
  return (
    <div className="overflow-x-auto scroll-thin rounded-xl border max-w-full" style={{ borderColor: "var(--border)" }} role="region" aria-label="Data table" tabIndex={0}>
      <table className="w-full text-[12.5px] min-w-[560px] overflow-hidden">
        <thead>
          <tr className="text-left text-[10px] uppercase tracking-[0.08em] muted" style={{ background: "var(--card-elev)" }}>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={`py-2.5 px-3.5 font-semibold ${c.align === "right" ? "text-right" : ""}`}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y" style={{ borderColor: "var(--border)" } as React.CSSProperties}>
          {rows.map((r, i) => (
            <tr key={rowKey(r, i)} className="hover:bg-[var(--card-elev)] transition-colors bg-[var(--card)]">
              {columns.map((c) => (
                <td key={c.key} className={`py-2.5 px-3.5 align-middle ${c.align === "right" ? "text-right" : ""}`}>
                  {c.render ? c.render(r) : String(r[c.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Empty({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="py-12 text-center">
      <p className="display font-bold text-[20px]">{title}</p>
      {sub ? <p className="text-sm muted mt-2 max-w-[40ch] mx-auto">{sub}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function KpiIcon({ icon, tint }: { icon: ReactNode; tint: string }) {
  const color = tint.includes("gradient") ? "var(--brand)" : tint;
  return (
    <span
      className="w-8 h-8 rounded-lg grid place-items-center shrink-0 [&>svg]:w-4 [&>svg]:h-4"
      style={{ background: `color-mix(in srgb, ${color} 11%, transparent)`, color }}
    >
      {icon}
    </span>
  );
}

/* New refined components */

export function Separator({ className }: { className?: string }) {
  return <hr className={cn("border-0 h-px", "bg-gradient-to-r from-transparent via-[var(--border)] to-transparent", className)} />;
}

export function Tooltip({ children, content }: { children: ReactNode; content: ReactNode }) {
  return (
    <div className="relative inline-block group">
      {children}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 text-[12px] font-medium text-white rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 whitespace-nowrap z-50" style={{ background: "var(--ink)" }}>
        {content}
        <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-4 border-transparent" style={{ borderTopColor: "var(--ink)" }} />
      </div>
    </div>
  );
}

export function Avatar({ src, alt, size = "md", fallback }: { src?: string; alt: string; size?: "sm" | "md" | "lg" | "xl"; fallback?: ReactNode }) {
  const sizeClasses = { sm: "w-7 h-7 text-[11px]", md: "w-9 h-9 text-[13px]", lg: "w-11 h-11 text-[15px]", xl: "w-14 h-14 text-[18px]" };
  return (
    <div className={cn("relative shrink-0 rounded-2xl overflow-hidden bg-[var(--card-elev)]", sizeClasses[size])}>
      {src ? (
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full grid place-items-center text-white font-bold" style={{ background: "var(--brand-gradient)" }}>
          {fallback ?? alt.charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}

export function Dropdown({ trigger, items, align = "right" }: { trigger: ReactNode; items: { label: string; onClick: () => void; icon?: ReactNode; danger?: boolean }[]; align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block" ref={ref}>
      <div onClick={() => setOpen(!open)}>{trigger}</div>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.98 }}
          className={cn("absolute z-50 mt-1.5 w-[200px] glass rounded-2xl p-1.5 shadow-lg", align === "right" ? "right-0" : "left-0")}
        >
          {items.map((item, i) => (
            <button
              key={i}
              onClick={() => { item.onClick(); setOpen(false); }}
              className={cn("w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors text-left", item.danger ? "text-rose-500 hover:bg-rose-500/10" : "hover:bg-black/5 dark:hover:bg-white/10")}
            >
              {item.icon && <span className="shrink-0">{item.icon}</span>}
              {item.label}
            </button>
          ))}
        </motion.div>
      )}
    </div>
  );
}

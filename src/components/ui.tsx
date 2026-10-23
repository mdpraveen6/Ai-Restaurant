import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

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
        "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "h-8 px-3.5 text-[13px] rounded-xl" : size === "lg" ? "h-12 px-6 text-[15px] rounded-2xl" : "h-10 px-4 text-sm rounded-xl",
        variant === "primary" && "btn-shine text-white shadow-[0_10px_24px_-10px_rgba(99,102,241,0.8)] hover:brightness-110 hover:-translate-y-px active:translate-y-0",
        variant === "ink" && "bg-[#0c1222] text-white dark:bg-slate-100 dark:text-slate-900 shadow-md hover:-translate-y-px rounded-xl",
        variant === "secondary" && "surface card-shadow hover:-translate-y-px font-semibold",
        variant === "ghost" && "hover:bg-black/5 dark:hover:bg-white/10 font-semibold",
        variant === "danger" && "bg-gradient-to-r from-rose-600 to-red-500 text-white shadow-sm hover:brightness-110",
        variant === "brutal" && "brutal-btn bg-amber-300 text-black rounded-xl",
        className
      )}
      style={variant === "primary" ? { background: "var(--brand-gradient)" } : undefined}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("panel panel-hover min-w-0 max-w-full overflow-hidden", className)}>{children}</div>;
}

export function SectionTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 mb-4 min-w-0 max-w-full">
      <div className="min-w-0 flex-1">
        <h3 className="display text-[15px] font-bold break-words">{title}</h3>
        {sub ? <p className="text-[13px] muted mt-0.5 break-words">{sub}</p> : null}
      </div>
      {action ? <div className="shrink-0 min-w-0 max-w-[55%] flex flex-wrap justify-end gap-1.5">{action}</div> : null}
    </div>
  );
}

const toneStyle: Record<string, React.CSSProperties> = {
  good: { color: "var(--good)", background: "var(--good-bg)" },
  warn: { color: "var(--warn)", background: "var(--warn-bg)" },
  bad: { color: "var(--bad)", background: "var(--bad-bg)" },
  info: { color: "var(--info)", background: "var(--info-bg)" },
  brand: { color: "#fff", background: "var(--brand-gradient)" },
  neutral: { color: "var(--muted)", background: "transparent", border: "1px solid var(--border)" },
  ok: { color: "var(--good)", background: "var(--good-bg)" },
  low: { color: "var(--warn)", background: "var(--warn-bg)" },
  critical: { color: "var(--bad)", background: "var(--bad-bg)" },
  done: { color: "var(--good)", background: "var(--good-bg)" },
  active: { color: "var(--brand)", background: "var(--info-bg)" },
  pending: { color: "var(--muted)", background: "transparent", border: "1px solid var(--border)" },
};

export function Badge({ tone = "neutral", children }: { tone?: string; children: ReactNode }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-bold whitespace-nowrap shrink-0"
      style={toneStyle[tone] ?? toneStyle.neutral}
    >
      {children}
    </span>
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
        "w-full h-10 px-3.5 rounded-xl surface text-sm placeholder:text-[var(--faint)]",
        "focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--brand)] transition-shadow",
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
    <div className="overflow-x-auto scroll-thin rounded-2xl border max-w-full" style={{ borderColor: "var(--border)" }} role="region" aria-label="Data table" tabIndex={0}>
      <table className="w-full text-sm min-w-[560px] overflow-hidden">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-[0.07em] muted" style={{ background: "var(--card-elev)" }}>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={`py-3 px-4 font-bold ${c.align === "right" ? "text-right" : ""}`}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y" style={{ borderColor: "var(--border)" } as React.CSSProperties}>
          {rows.map((r, i) => (
            <tr key={rowKey(r, i)} className="hover:bg-black/[0.025] dark:hover:bg-white/[0.04] transition-colors bg-[var(--card)]">
              {columns.map((c) => (
                <td key={c.key} className={`py-3 px-4 align-middle ${c.align === "right" ? "text-right" : ""}`}>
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
    <div className="py-10 text-center">
      <p className="display font-bold">{title}</p>
      {sub ? <p className="text-sm muted mt-1 max-w-[40ch] mx-auto">{sub}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function KpiIcon({ icon, tint }: { icon: ReactNode; tint: string }) {
  return (
    <span className="w-9 h-9 rounded-2xl grid place-items-center text-white shrink-0 shadow-md" style={{ background: tint }}>
      {icon}
    </span>
  );
}

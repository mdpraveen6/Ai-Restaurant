"use client";

import { useState, type ComponentType } from "react";
import {
  Activity,
  ArrowRight,
  Check,
  ClipboardCheck,
  Clock3,
  Lock,
  Moon,
  PlayCircle,
  Send,
  Sparkles,
  Sunrise,
  UserRound,
} from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

type Phase = {
  id: string;
  label: string;
  title: string;
  window: string;
  owner: string;
  stamp: string;
  items: string[];
  icon: ComponentType<{ size?: number; className?: string }>;
};

const PHASES: Phase[] = [
  {
    id: "open",
    label: "OPEN",
    title: "Opening checks",
    window: "08:00 – 09:00",
    owner: "S. Patil",
    stamp: "8:05a",
    icon: Sunrise,
    items: ["Attendance marked 24/27", "Opening cash ₹15,000 verified", "Equipment checklist signed"],
  },
  {
    id: "run",
    label: "RUN",
    title: "Service running",
    window: "09:00 – 15:00",
    owner: "Floor lead",
    stamp: "9:40a",
    icon: Activity,
    items: ["Live KOT firing normally", "Lunch rush cover adequate"],
  },
  {
    id: "mid",
    label: "MID-DAY",
    title: "Mid-day stock check",
    window: "15:00 – 18:00",
    owner: "Store",
    stamp: "In progress",
    icon: ClipboardCheck,
    items: ["Dairy count pending verification", "Tomato reorder below minimum"],
  },
  {
    id: "close",
    label: "CLOSE",
    title: "Cash reconciliation",
    window: "22:00 – 23:30",
    owner: "Cashier lead",
    stamp: "Due 11:30p",
    icon: Moon,
    items: ["Physical cash count", "UPI / card settlement pull", "Wastage log review"],
  },
  {
    id: "lock",
    label: "LOCK",
    title: "Daily close & sign-off",
    window: "23:30 – 00:15",
    owner: "Manager",
    stamp: "Not started",
    icon: Lock,
    items: ["Manager submits closing", "Owner reviews exceptions"],
  },
  {
    id: "learn",
    label: "LEARN",
    title: "AI shift review",
    window: "00:15 – 01:00",
    owner: "Restaurant OS",
    stamp: "Post-lock",
    icon: Sparkles,
    items: [],
  },
];

const ITEM_OWNER: Record<string, string> = {
  "Attendance marked 24/27": "S. Patil",
  "Opening cash ₹15,000 verified": "Cashier",
  "Equipment checklist signed": "Kitchen",
  "Live KOT firing normally": "Expo",
  "Lunch rush cover adequate": "Floor lead",
  "Dairy count pending verification": "Store",
  "Tomato reorder below minimum": "Purchase",
  "Physical cash count": "Cashier",
  "UPI / card settlement pull": "Accounts",
  "Wastage log review": "Kitchen",
  "Manager submits closing": "Manager",
  "Owner reviews exceptions": "Owner",
};

const INITIAL_DONE = [
  "Attendance marked 24/27",
  "Opening cash ₹15,000 verified",
  "Equipment checklist signed",
  "Live KOT firing normally",
  "Lunch rush cover adequate",
];

const TOTAL_TASKS = PHASES.reduce((sum, phase) => sum + phase.items.length, 0);

type Status = "done" | "active" | "pending";

function CompletionRing({
  value,
  size = 44,
  stroke = 4,
  tone = "var(--cyan)",
  label,
}: {
  value: number;
  size?: number;
  stroke?: number;
  tone?: string;
  label: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, value)) / 100) * circumference;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--border)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 0.5s ease-out" }}
        />
      </svg>
      <span
        className={cn(
          "absolute inset-0 grid place-items-center mono font-extrabold tabular-nums",
          size >= 76 ? "text-[17px]" : "text-[9px]"
        )}
      >
        {value}%
      </span>
    </div>
  );
}

const STATUS_META: Record<Status, { label: string; color: string; badge: string }> = {
  done: { label: "Complete", color: "var(--good)", badge: "done" },
  active: { label: "In progress", color: "var(--cyan)", badge: "active" },
  pending: { label: "Queued", color: "var(--faint)", badge: "pending" },
};

export default function DailyOps() {
  const [done, setDone] = useState<string[]>(INITIAL_DONE);

  const toggle = (item: string) =>
    setDone((d) => (d.includes(item) ? d.filter((x) => x !== item) : [...d, item]));

  const lockPhase = PHASES.find((p) => p.id === "lock");
  const lockComplete = Boolean(lockPhase?.items.every((item) => done.includes(item)));
  const pct = Math.round((done.length / TOTAL_TASKS) * 100);

  const statusOf = (phase: Phase): Status => {
    if (phase.id === "learn") return lockComplete ? "active" : "pending";
    const complete = phase.items.filter((item) => done.includes(item)).length;
    if (complete === phase.items.length) return "done";
    if (complete > 0 || phase.id === "mid") return "active";
    return "pending";
  };

  const currentPhase = PHASES.find((phase) => statusOf(phase) === "active");
  const completedPhases = PHASES.filter((phase) => statusOf(phase) === "done").length;
  const openTasks = TOTAL_TASKS - done.length;

  return (
    <div className="fade-up min-w-0 max-w-full">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="live-dot" aria-hidden />
            <span
              className="mono text-[9.5px] font-bold uppercase tracking-[0.18em]"
              style={{ color: "var(--cyan)" }}
            >
              Shift runway · Live
            </span>
            <span aria-hidden className="h-3 w-px" style={{ background: "var(--border-strong)" }} />
            <span className="mono text-[9.5px] uppercase tracking-[0.1em] muted">Tue 14 Oct 2026</span>
          </div>
          <h1 className="display text-[24px] font-extrabold tracking-tight break-words sm:text-[27px]">
            Daily Operations
          </h1>
          <p className="mt-1 max-w-[68ch] text-[13px] muted">
            Restaurant 01 · Nashik — follow the OPEN → LEARN cycle from first check to tomorrow&apos;s briefing.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => toast("Tour starting", "2-minute walkthrough (demo)")}>
            <PlayCircle size={14} /> Watch 2-min tour
          </Button>
          <Button
            size="sm"
            onClick={() =>
              toast("Mid-day review submitted", `${done.length}/${TOTAL_TASKS} tasks done (demo)`)
            }
            style={{
              background: "linear-gradient(135deg, #0e7490, #0891b2)",
              boxShadow: "0 1px 2px rgba(8, 145, 178, 0.25)",
            }}
          >
            <Send size={14} /> Submit mid-day review
          </Button>
        </div>
      </header>

      <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_334px]">
        <section aria-label="Shift timeline" className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="mono text-[9.5px] font-bold uppercase tracking-[0.16em] muted">
              Day timeline · 08:00 → 01:00
            </p>
            <p className="mono text-[9.5px] uppercase tracking-[0.08em] muted">
              {done.length}/{TOTAL_TASKS} checkpoints logged
            </p>
          </div>

          <ol className="min-w-0">
            {PHASES.map((phase, index) => {
              const status = statusOf(phase);
              const complete = phase.items.filter((item) => done.includes(item)).length;
              const statusMeta = STATUS_META[status];
              const Icon = phase.icon;
              const phasePct = phase.items.length
                ? Math.round((complete / phase.items.length) * 100)
                : 0;
              return (
                <li
                  key={phase.id}
                  className="grid grid-cols-[38px_minmax(0,1fr)] gap-3 sm:grid-cols-[58px_minmax(0,1fr)] sm:gap-4"
                >
                  <div className="relative flex flex-col items-center">
                    <span
                      className="relative z-10 mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full transition-all sm:h-10 sm:w-10"
                      style={{
                        color: statusMeta.color,
                        background:
                          status === "done"
                            ? "color-mix(in srgb, var(--good) 10%, var(--card))"
                            : status === "active"
                              ? "color-mix(in srgb, var(--cyan) 10%, var(--card))"
                              : "var(--card-elev)",
                        border: `1px solid ${
                          status === "done"
                            ? "color-mix(in srgb, var(--good) 32%, var(--border))"
                            : status === "active"
                              ? "color-mix(in srgb, var(--cyan) 42%, var(--border))"
                              : "var(--border)"
                        }`,
                        boxShadow:
                          status === "active"
                            ? "0 0 0 4px color-mix(in srgb, var(--cyan) 10%, transparent)"
                            : undefined,
                      }}
                    >
                      {status === "done" ? <Check size={16} strokeWidth={2.6} /> : <Icon size={15} />}
                      {status === "active" && (
                        <span
                          aria-hidden
                          className="absolute -inset-1 rounded-full border"
                          style={{ borderColor: "color-mix(in srgb, var(--cyan) 22%, transparent)" }}
                        />
                      )}
                    </span>
                    {index < PHASES.length - 1 && (
                      <span
                        aria-hidden
                        className="my-1 w-px flex-1"
                        style={{
                          background:
                            status === "done"
                              ? "color-mix(in srgb, var(--cyan) 42%, var(--border))"
                              : status === "active"
                                ? "linear-gradient(180deg, color-mix(in srgb, var(--cyan) 38%, var(--border)) 0%, var(--border) 70%)"
                                : "var(--border)",
                        }}
                      />
                    )}
                  </div>

                  <div className="min-w-0 pb-3.5">
                    <Card
                      className="min-w-0 max-w-full overflow-hidden"
                      style={
                        status === "active"
                          ? {
                              borderColor: "color-mix(in srgb, var(--cyan) 32%, var(--border))",
                              boxShadow:
                                "0 18px 40px -34px color-mix(in srgb, var(--cyan) 70%, transparent)",
                            }
                          : undefined
                      }
                    >
                      <div className="px-4 pb-3.5 pt-4 sm:px-5">
                        <div className="flex items-start gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span
                                className="mono text-[9px] font-bold uppercase tracking-[0.16em]"
                                style={{
                                  color: status === "active" ? "var(--cyan)" : "var(--faint)",
                                }}
                              >
                                Phase {String(index + 1).padStart(2, "0")} · {phase.label}
                              </span>
                              <span aria-hidden className="h-3 w-px" style={{ background: "var(--border)" }} />
                              <span className="mono text-[9.5px] tracking-[0.04em] muted">{phase.window}</span>
                              {status === "active" && (
                                <span
                                  className="rounded px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em]"
                                  style={{
                                    color: "var(--cyan)",
                                    background: "color-mix(in srgb, var(--cyan) 9%, transparent)",
                                    border: "1px solid color-mix(in srgb, var(--cyan) 20%, transparent)",
                                  }}
                                >
                                  Now
                                </span>
                              )}
                            </div>
                            <h2
                              id={`phase-${phase.id}`}
                              className="display mt-1.5 break-words text-[15px] font-bold"
                            >
                              {phase.title}
                            </h2>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] muted">
                              <span className="inline-flex items-center gap-1">
                                <UserRound size={11} /> {phase.owner}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock3 size={11} /> {phase.stamp}
                              </span>
                              {phase.items.length > 0 && (
                                <span className="mono text-[9.5px]">
                                  {complete}/{phase.items.length} logged
                                </span>
                              )}
                            </div>
                          </div>

                          {phase.items.length > 0 ? (
                            <CompletionRing
                              value={phasePct}
                              tone={status === "done" ? "var(--good)" : "var(--cyan)"}
                              label={`${phase.label}: ${phasePct}% complete`}
                            />
                          ) : (
                            <span
                              className="grid h-11 w-11 shrink-0 place-items-center rounded-full"
                              style={{
                                background: "var(--card-elev)",
                                border: "1px solid var(--border)",
                                color: "var(--muted)",
                              }}
                              aria-label="Runs automatically after lock"
                            >
                              <Lock size={15} />
                            </span>
                          )}
                        </div>

                        {phase.items.length > 0 && (
                          <div
                            className="mt-3 h-1 overflow-hidden rounded-full"
                            style={{ background: "var(--card-elev)" }}
                            role="progressbar"
                            aria-valuenow={phasePct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`${phase.label} completion`}
                          >
                            <span
                              className="block h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${phasePct}%`,
                                background:
                                  status === "done"
                                    ? "var(--good)"
                                    : "linear-gradient(90deg, var(--cyan), color-mix(in srgb, var(--cyan) 40%, transparent))",
                              }}
                            />
                          </div>
                        )}
                      </div>

                      {phase.items.length > 0 ? (
                        <ul className="border-t" style={{ borderColor: "var(--border)" }}>
                          {phase.items.map((item) => {
                            const checked = done.includes(item);
                            return (
                              <li key={item} className="border-b last:border-b-0" style={{ borderColor: "var(--border)" }}>
                                <button
                                  type="button"
                                  onClick={() => toggle(item)}
                                  aria-pressed={checked}
                                  aria-label={`${checked ? "Mark incomplete" : "Mark complete"}: ${item}`}
                                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[var(--card-elev)] sm:px-5"
                                >
                                  <span
                                    className={cn(
                                      "grid h-5 w-5 shrink-0 place-items-center rounded-[6px] border transition-all",
                                      checked ? "border-transparent text-white" : "text-transparent"
                                    )}
                                    style={
                                      checked
                                        ? { background: "var(--cyan)" }
                                        : { borderColor: "var(--border-strong)", background: "var(--card)" }
                                    }
                                    aria-hidden
                                  >
                                    <Check size={12} strokeWidth={3} />
                                  </span>
                                  <span
                                    className={cn(
                                      "min-w-0 flex-1 break-words text-[12.5px] font-medium",
                                      checked && "muted line-through decoration-1"
                                    )}
                                  >
                                    {item}
                                  </span>
                                  <span className="hidden shrink-0 mono text-[9.5px] muted md:inline">
                                    {ITEM_OWNER[item]}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <div className="border-t px-4 py-4 sm:px-5" style={{ borderColor: "var(--border)" }}>
                          <p className="text-[12px] muted">
                            Triggered automatically when LOCK is signed. Turns today&apos;s service, voids and
                            wastage into tomorrow&apos;s briefing.
                          </p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {["Cash variance digest", "Reorder priorities", "Staffing signal"].map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md px-2 py-1 text-[10px] font-semibold"
                                style={{
                                  background: "var(--card-elev)",
                                  border: "1px solid var(--border)",
                                  color: "var(--muted)",
                                }}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <p className="mt-3 flex items-center gap-1.5 text-[11px] muted">
                            <Lock size={11} />
                            {lockComplete
                              ? "Lock signed — review is ready to run."
                              : "Awaiting manager lock — nothing to action yet."}
                          </p>
                        </div>
                      )}
                    </Card>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <aside className="min-w-0 space-y-3.5 xl:sticky xl:top-5 xl:self-start">
          <Card className="overflow-hidden min-w-0">
            <div
              aria-hidden
              className="h-[3px] w-full"
              style={{
                background:
                  "linear-gradient(90deg, var(--cyan), color-mix(in srgb, var(--cyan) 15%, transparent))",
              }}
            />
            <div className="p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="mono text-[9.5px] font-bold uppercase tracking-[0.16em] muted">Shift console</p>
                <Badge tone={currentPhase ? "brand" : "good"}>
                  <span className="live-dot" aria-hidden />
                  &nbsp;{currentPhase ? currentPhase.label : "Learning"}
                </Badge>
              </div>
              <div className="mt-3 flex items-center gap-4">
                <CompletionRing
                  value={pct}
                  size={84}
                  stroke={7}
                  label={`Day progress: ${pct}% of checkpoints logged`}
                />
                <div className="min-w-0">
                  <p className="display text-[24px] font-extrabold leading-none tabular-nums">
                    {done.length}
                    <span className="text-[13px] font-semibold muted">/{TOTAL_TASKS}</span>
                  </p>
                  <p className="mt-1 text-[11px] muted">checkpoints logged</p>
                  <p className="mono mt-1 text-[9.5px] uppercase tracking-[0.08em]" style={{ color: "var(--cyan)" }}>
                    {completedPhases} of {PHASES.length} phases closed
                  </p>
                </div>
              </div>

              <div
                className="mt-4 grid grid-cols-3 overflow-hidden rounded-lg border"
                style={{ borderColor: "var(--border)" }}
              >
                {[
                  { label: "Current", value: currentPhase ? currentPhase.label : "LEARN" },
                  { label: "Open", value: String(openTasks) },
                  { label: "Next gate", value: "11:30p" },
                ].map((stat, i) => (
                  <div
                    key={stat.label}
                    className={cn("min-w-0 px-2.5 py-2", i > 0 && "border-l")}
                    style={{ borderColor: "var(--border)", background: i === 0 ? "var(--card-elev)" : "var(--card)" }}
                  >
                    <p className="text-[8.5px] font-bold uppercase tracking-[0.1em] muted truncate">
                      {stat.label}
                    </p>
                    <p className="mono mt-1 truncate text-[11px] font-bold">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-3 grid grid-cols-6 gap-1" aria-hidden>
                {PHASES.map((phase) => {
                  const status = statusOf(phase);
                  return (
                    <span
                      key={phase.id}
                      className="h-1.5 rounded-full"
                      title={`${phase.label}: ${STATUS_META[status].label}`}
                      style={{
                        background:
                          status === "done"
                            ? "var(--cyan)"
                            : status === "active"
                              ? "color-mix(in srgb, var(--cyan) 40%, var(--border))"
                              : "var(--border)",
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </Card>

          <Card className="p-4 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="mono text-[9.5px] font-bold uppercase tracking-[0.16em] muted">Handover note</p>
              <span className="mono text-[9px] uppercase tracking-[0.06em] muted">3:42p</span>
            </div>
            <p className="mt-2 break-words text-[12.5px] leading-relaxed">
              Dairy count pending verification. Tomato stock below reorder minimum — purchase to be raised
              before close.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span
                className="grid h-7 w-7 place-items-center rounded-lg text-[10px] font-bold text-white"
                style={{ background: "linear-gradient(135deg, #0e7490, #0891b2)" }}
                aria-hidden
              >
                SP
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold">S. Patil</p>
                <p className="truncate text-[10px] muted">Shift manager · store</p>
              </div>
              <ArrowRight size={14} className="ml-auto shrink-0 muted" aria-hidden />
            </div>
          </Card>

          <Card className="p-4 min-w-0">
            <p className="mono text-[9.5px] font-bold uppercase tracking-[0.16em] muted">Next gates</p>
            <ol className="mt-3 space-y-2.5">
              {[
                { time: "11:30p", label: "Cash reconciliation", owner: "Cashier lead" },
                { time: "12:15a", label: "Manager sign-off", owner: "Manager" },
                { time: "12:30a", label: "AI shift review", owner: "Restaurant OS" },
              ].map((gate, i) => (
                <li key={gate.label} className="flex items-start gap-2.5">
                  <span className="flex flex-col items-center" aria-hidden>
                    <span
                      className="mt-1 h-1.5 w-1.5 rounded-full"
                      style={{ background: i === 0 ? "var(--cyan)" : "var(--border-strong)" }}
                    />
                    {i < 2 && <span className="mt-1 w-px flex-1" style={{ background: "var(--border)" }} />}
                  </span>
                  <div className="min-w-0 flex-1 pb-0.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-[11.5px] font-semibold">{gate.label}</p>
                      <span className="mono shrink-0 text-[9px] muted">{gate.time}</span>
                    </div>
                    <p className="truncate text-[10px] muted">{gate.owner}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </aside>
      </div>
    </div>
  );
}

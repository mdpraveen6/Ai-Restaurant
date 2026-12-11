"use client";

import { useMemo, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BellRing,
  Clock3,
  Download,
  Gauge,
  Minus,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { Badge, Button, Card, PageHero } from "@/components/ui";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

type IconType = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
type ThresholdKey = "foodCost" | "labourCost" | "cashVariance" | "wastage";
type SectionId = "shifts" | "approvals" | "thresholds" | "roles" | "notifications";
type SettingsSnapshot = {
  toggles: Record<string, boolean>;
  thresholds: Record<ThresholdKey, number>;
};

type ThresholdSpec = {
  key: ThresholdKey;
  label: string;
  helper: string;
  min: number;
  max: number;
  step: number;
  actualValue: number;
  actualLabel: string;
  format: (value: number) => string;
};

const SECTIONS: { id: SectionId; label: string; icon: IconType }[] = [
  { id: "shifts", label: "Shifts", icon: Clock3 },
  { id: "approvals", label: "Approval limits", icon: ShieldCheck },
  { id: "thresholds", label: "Thresholds", icon: Gauge },
  { id: "roles", label: "Roles", icon: Users },
  { id: "notifications", label: "Notifications", icon: BellRing },
];

const SHIFTS = [
  { id: "opening", name: "Opening / Prep", time: "08:00–16:00", start: 8, end: 16, tint: "var(--kpi-indigo)" },
  { id: "main", name: "Main / Peak", time: "11:00–20:00", start: 11, end: 20, tint: "var(--kpi-teal)" },
  { id: "closing", name: "Closing", time: "16:00–00:00", start: 16, end: 24, tint: "var(--kpi-orange)" },
  { id: "management", name: "Management overlap", time: "11:00–23:00", start: 11, end: 23, tint: "var(--kpi-violet)" },
];

const APPROVALS = [
  {
    key: "discount",
    label: "Discount above",
    value: "Manager / Owner",
    helper: "Manual waiver or comp above the house limit",
    toggleKey: "approval-discount-reason",
    toggleLabel: "Reason required",
  },
  {
    key: "stock",
    label: "Stock adjustment",
    value: "Manager",
    helper: "Write-offs and count corrections",
    toggleKey: "approval-stock-reason",
    toggleLabel: "Reason required",
  },
  {
    key: "supplier",
    label: "New supplier",
    value: "Owner",
    helper: "Onboarding and bank detail changes",
    toggleKey: "approval-supplier-dual",
    toggleLabel: "Dual approval",
  },
  {
    key: "purchase",
    label: "Purchase above ₹10,000",
    value: "Owner",
    helper: "PO value beyond the manager ceiling",
    toggleKey: "approval-purchase-escalate",
    toggleLabel: "Escalate after 2h",
  },
  {
    key: "payroll",
    label: "Payroll lock",
    value: "Owner",
    helper: "Finalising the monthly payroll run",
    toggleKey: "approval-payroll-mfa",
    toggleLabel: "MFA required",
  },
];

const THRESHOLD_SPECS: ThresholdSpec[] = [
  {
    key: "foodCost",
    label: "Food cost target",
    helper: "Monthly cost of goods ceiling",
    min: 10,
    max: 60,
    step: 1,
    actualValue: 28.4,
    actualLabel: "28.4%",
    format: (value) => `${value}%`,
  },
  {
    key: "labourCost",
    label: "Labour cost target",
    helper: "Monthly payroll against net sales",
    min: 5,
    max: 50,
    step: 1,
    actualValue: 18.9,
    actualLabel: "18.9%",
    format: (value) => `${value}%`,
  },
  {
    key: "cashVariance",
    label: "Cash variance flag",
    helper: "Drawer difference that opens a review",
    min: 0,
    max: 5000,
    step: 100,
    actualValue: 320,
    actualLabel: "₹320 today",
    format: (value) => `> ₹${value.toLocaleString("en-IN")}`,
  },
  {
    key: "wastage",
    label: "Wastage flag",
    helper: "Deviation from the rolling baseline",
    min: 0.5,
    max: 5,
    step: 0.1,
    actualValue: 1.2,
    actualLabel: "1.2× baseline",
    format: (value) => `> ${value.toFixed(1)}×`,
  },
];

const ROLE_POLICIES = [
  {
    key: "role-least-privilege",
    label: "Enforce least privilege",
    helper: "New users start with the minimum module set.",
  },
  {
    key: "role-unique-pin",
    label: "Unique PIN per person",
    helper: "No shared cashier or manager credentials.",
  },
  {
    key: "role-expiry",
    label: "Expire temporary access",
    helper: "Vendor and event roles lapse after seven days.",
  },
];

const NOTIFICATIONS = [
  {
    key: "notify-close",
    label: "Daily close summary",
    helper: "Cash, sales and voids after the day is sealed.",
    channel: "Email",
  },
  {
    key: "notify-cash",
    label: "Cash variance alerts",
    helper: "Immediate when a drawer breaches ₹500.",
    channel: "WhatsApp",
  },
  {
    key: "notify-stock",
    label: "Low-stock alerts",
    helper: "Below par level, grouped by supplier.",
    channel: "Push",
  },
  {
    key: "notify-payroll",
    label: "Payroll reminders",
    helper: "Draft, review and lock milestones.",
    channel: "Email",
  },
  {
    key: "notify-delivery",
    label: "Delivery exceptions",
    helper: "Rejected orders and payout mismatches.",
    channel: "WhatsApp",
  },
];

const ROLE_COUNTS: [string, number][] = [
  ["Owner", 1],
  ["Admin", 1],
  ["Manager", 2],
  ["Cashier", 4],
  ["Storekeeper", 2],
  ["Kitchen", 9],
  ["HR / Payroll", 1],
  ["Accountant", 1],
];

const COVERAGE_LAYERS = [...SHIFTS].sort((a, b) => (a.id === "management" ? -1 : b.id === "management" ? 1 : 0));

const INITIAL_TOGGLES: Record<string, boolean> = {
  "shift-opening": true,
  "shift-main": true,
  "shift-closing": true,
  "shift-management": true,
  "approval-discount-reason": true,
  "approval-stock-reason": true,
  "approval-supplier-dual": false,
  "approval-purchase-escalate": true,
  "approval-payroll-mfa": true,
  "role-least-privilege": true,
  "role-unique-pin": true,
  "role-expiry": false,
  "notify-close": true,
  "notify-cash": true,
  "notify-stock": true,
  "notify-payroll": true,
  "notify-delivery": false,
};

const INITIAL_THRESHOLDS: Record<ThresholdKey, number> = {
  foodCost: 30,
  labourCost: 20,
  cashVariance: 500,
  wastage: 1.5,
};

const TOGGLE_LABELS: Record<string, string> = {
  "shift-opening": "Opening / Prep shift",
  "shift-main": "Main / Peak shift",
  "shift-closing": "Closing shift",
  "shift-management": "Management overlap",
  "approval-discount-reason": "Discount reason required",
  "approval-stock-reason": "Stock reason required",
  "approval-supplier-dual": "Supplier dual approval",
  "approval-purchase-escalate": "Purchase escalation",
  "approval-payroll-mfa": "Payroll MFA",
  "role-least-privilege": "Least privilege",
  "role-unique-pin": "Unique PIN",
  "role-expiry": "Temporary access expiry",
  "notify-close": "Daily close summary",
  "notify-cash": "Cash variance alerts",
  "notify-stock": "Low-stock alerts",
  "notify-payroll": "Payroll reminders",
  "notify-delivery": "Delivery exceptions",
};

type Change = { key: string; label: string; from: string; to: string };

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full border transition-colors focus-visible:outline-offset-2"
      style={{
        background: checked ? "var(--brand-solid)" : "var(--card-elev)",
        borderColor: checked ? "var(--brand-solid)" : "var(--border-strong)",
      }}
    >
      <span
        aria-hidden
        className={cn(
          "block h-[16px] w-[16px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.25)] transition-transform",
          checked ? "translate-x-[18px]" : "translate-x-[2px]"
        )}
      />
    </button>
  );
}

function Stepper({
  label,
  display,
  onDecrease,
  onIncrease,
  canDecrease,
  canIncrease,
}: {
  label: string;
  display: string;
  onDecrease: () => void;
  onIncrease: () => void;
  canDecrease: boolean;
  canIncrease: boolean;
}) {
  return (
    <div
      className="inline-flex shrink-0 items-center overflow-hidden rounded-lg"
      style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={onDecrease}
        disabled={!canDecrease}
        aria-label={`Decrease ${label}`}
        className="grid h-8 w-7 place-items-center muted transition-colors hover:bg-[var(--card)] hover:text-[var(--text)] disabled:pointer-events-none disabled:opacity-35"
      >
        <Minus size={12} />
      </button>
      <span className="min-w-[66px] px-1 text-center text-[12px] font-semibold tabular-nums">{display}</span>
      <button
        type="button"
        onClick={onIncrease}
        disabled={!canIncrease}
        aria-label={`Increase ${label}`}
        className="grid h-8 w-7 place-items-center muted transition-colors hover:bg-[var(--card)] hover:text-[var(--text)] disabled:pointer-events-none disabled:opacity-35"
      >
        <Plus size={12} />
      </button>
    </div>
  );
}

function SettingPanel({
  id,
  index,
  icon,
  title,
  sub,
  children,
}: {
  id: SectionId;
  index: string;
  icon: ReactNode;
  title: string;
  sub: string;
  children: ReactNode;
}) {
  return (
    <section id={`settings-${id}`} className="scroll-mt-4">
      <Card className="overflow-hidden p-0">
        <div className="flex items-start gap-3 border-b px-4 py-4 sm:px-5" style={{ borderColor: "var(--border)" }}>
          <span
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
            style={{ background: "color-mix(in srgb, var(--brand) 8%, transparent)", color: "var(--brand)" }}
          >
            {icon}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="mono text-[9px] tracking-[0.12em] muted">{index}</span>
              <h2 className="display text-[14px] font-semibold tracking-[-0.01em]">{title}</h2>
            </div>
            <p className="mt-0.5 break-words text-[11.5px] muted">{sub}</p>
          </div>
        </div>
        {children}
      </Card>
    </section>
  );
}

export default function SettingsPage() {
  const [active, setActive] = useState<SectionId>("shifts");
  const [toggles, setToggles] = useState<Record<string, boolean>>(INITIAL_TOGGLES);
  const [thresholds, setThresholds] = useState<Record<ThresholdKey, number>>(INITIAL_THRESHOLDS);
  const [baseline, setBaseline] = useState<SettingsSnapshot>({
    toggles: INITIAL_TOGGLES,
    thresholds: INITIAL_THRESHOLDS,
  });

  const changes = useMemo<Change[]>(() => {
    const list: Change[] = [];
    Object.entries(toggles).forEach(([key, value]) => {
      const before = baseline.toggles[key];
      if (before !== value) {
        list.push({
          key,
          label: TOGGLE_LABELS[key] ?? key,
          from: before ? "On" : "Off",
          to: value ? "On" : "Off",
        });
      }
    });
    THRESHOLD_SPECS.forEach((spec) => {
      const before = baseline.thresholds[spec.key];
      const after = thresholds[spec.key];
      if (before !== after) {
        list.push({ key: spec.key, label: spec.label, from: spec.format(before), to: spec.format(after) });
      }
    });
    return list;
  }, [toggles, thresholds, baseline]);

  const hasChanges = changes.length > 0;
  const summary = hasChanges
    ? changes.map((change) => `${change.label}: ${change.from} → ${change.to}`).join(" · ")
    : "Settings apply to Restaurant 01 · Nashik.";

  function goTo(id: SectionId) {
    setActive(id);
    document.getElementById(`settings-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function setToggle(key: string, value: boolean) {
    setToggles((prev) => ({ ...prev, [key]: value }));
  }

  function nudgeThreshold(spec: ThresholdSpec, direction: 1 | -1) {
    setThresholds((prev) => {
      const next = Math.min(spec.max, Math.max(spec.min, Math.round((prev[spec.key] + direction * spec.step) * 10) / 10));
      return { ...prev, [spec.key]: next };
    });
  }

  function saveSettings() {
    setBaseline({ toggles: { ...toggles }, thresholds: { ...thresholds } });
    toast("Settings saved", "Applied to Restaurant 01 (demo)");
  }

  function discardChanges() {
    if (!hasChanges) return;
    setToggles(baseline.toggles);
    setThresholds(baseline.thresholds);
    toast("Changes discarded", "Reverted to the last saved settings");
  }

  return (
    <div className="fade-up min-w-0 max-w-full space-y-4">
      <PageHero
        icon={<SlidersHorizontal size={20} strokeWidth={2.1} />}
        title="Settings"
        badges={
          <>
            <Badge tone="good">Owner access</Badge>
            <Badge tone="neutral">Restaurant 01</Badge>
          </>
        }
        sub="Shifts, limits, recipes, roles, thresholds — no code changes."
        chips={[
          { icon: <Clock3 size={11} style={{ color: "var(--kpi-indigo)" }} />, label: "4 shift windows" },
          { icon: <ShieldCheck size={11} style={{ color: "var(--kpi-teal)" }} />, label: "5 approval gates" },
          { icon: <Users size={11} style={{ color: "var(--kpi-blue)" }} />, label: "8 roles linked" },
        ]}
        actions={
          <Button
            variant="secondary"
            onClick={() => toast("Config exported", "settings.json · Restaurant 01 (demo)")}
          >
            <Download size={14} /> Export config
          </Button>
        }
        glow="var(--kpi-indigo)"
        gradient="linear-gradient(90deg, #4338ca, #4f46e5, #0d9488)"
        iconGradient="linear-gradient(135deg, #1e293b 0%, #4338ca 55%, #0f766e 100%)"
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[236px_minmax(0,1fr)]">
        <aside className="min-w-0 lg:sticky lg:top-4">
          <Card className="p-2">
            <p className="px-2.5 pb-1.5 pt-2 text-[9px] font-semibold uppercase tracking-[0.13em] muted">Control sections</p>
            <nav
              aria-label="Settings sections"
              className="flex gap-1 overflow-x-auto pb-1 scroll-thin lg:flex-col lg:overflow-visible lg:pb-0"
            >
              {SECTIONS.map((section, index) => {
                const SectionIcon = section.icon;
                const isActive = active === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => goTo(section.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "relative flex h-9 shrink-0 items-center gap-2.5 rounded-lg px-2.5 text-left text-[12px] font-medium transition-colors lg:w-full",
                      isActive ? "text-[var(--brand)]" : "text-[var(--muted)] hover:bg-[var(--card-elev)] hover:text-[var(--text)]"
                    )}
                    style={isActive ? { background: "color-mix(in srgb, var(--brand) 7%, transparent)" } : undefined}
                  >
                    <SectionIcon size={14} className="shrink-0" />
                    <span className="whitespace-nowrap">{section.label}</span>
                    <span className="mono ml-auto hidden text-[9px] muted lg:inline">{String(index + 1).padStart(2, "0")}</span>
                    {isActive ? (
                      <span
                        aria-hidden
                        className="absolute bottom-2 left-0 top-2 hidden w-[2px] rounded-full lg:block"
                        style={{ background: "var(--brand)" }}
                      />
                    ) : null}
                  </button>
                );
              })}
            </nav>

            <div className="mt-2 hidden border-t px-2.5 pb-1 pt-3 lg:block" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[9px] font-semibold uppercase tracking-[0.13em] muted">Change summary</p>
                {hasChanges ? (
                  <span className="mono text-[10px] font-semibold" style={{ color: "var(--brand)" }}>
                    {changes.length}
                  </span>
                ) : null}
              </div>
              {hasChanges ? (
                <ul className="mt-2 space-y-1.5">
                  {changes.slice(0, 3).map((change) => (
                    <li key={change.key} className="break-words text-[10px] leading-snug">
                      <span className="font-medium">{change.label}</span>
                      <span className="muted"> · {change.from} → {change.to}</span>
                    </li>
                  ))}
                  {changes.length > 3 ? <li className="text-[10px] muted">+{changes.length - 3} more pending</li> : null}
                </ul>
              ) : (
                <p className="mt-2 text-[10px] leading-snug muted">Edits appear here before you save.</p>
              )}
            </div>
          </Card>
        </aside>

        <div className="min-w-0 space-y-3.5">
          {/* Shifts */}
          <SettingPanel
            id="shifts"
            index="01"
            icon={<Clock3 size={16} />}
            title="Shifts"
            sub="Operating windows, daily coverage and the management overlap."
          >
            <div className="border-b px-4 py-4 sm:px-5" style={{ borderColor: "var(--border)" }}>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-[9px] font-semibold uppercase tracking-[0.1em] muted">Daily coverage · 08:00 → 00:00</p>
                <span className="mono text-[9px] muted">16 h window</span>
              </div>
              <div
                className="relative h-9 overflow-hidden rounded-lg"
                style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
                role="img"
                aria-label="Shift coverage from 8am to midnight"
              >
                {COVERAGE_LAYERS.map((shift) => (
                  <span
                    key={shift.id}
                    aria-hidden
                    className="absolute bottom-1 top-1 rounded-md"
                    title={`${shift.name} · ${shift.time}`}
                    style={{
                      left: `${((shift.start - 8) / 16) * 100}%`,
                      width: `${((shift.end - shift.start) / 16) * 100}%`,
                      background: `color-mix(in srgb, ${shift.tint} 22%, transparent)`,
                      border: `1px solid color-mix(in srgb, ${shift.tint} 42%, transparent)`,
                    }}
                  />
                ))}
              </div>
              <div className="mono mt-1 flex justify-between text-[8.5px] muted">
                <span>08:00</span>
                <span>12:00</span>
                <span>16:00</span>
                <span>20:00</span>
                <span>00:00</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {SHIFTS.map((shift) => (
                  <span key={shift.id} className="inline-flex items-center gap-1.5 text-[9.5px] muted">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: shift.tint }} aria-hidden />
                    {shift.name}
                  </span>
                ))}
              </div>
            </div>

            <ul className="divide-y divide-[var(--border)]">
              {SHIFTS.map((shift) => {
                const key = `shift-${shift.id}`;
                const isActive = toggles[key];
                return (
                  <li
                    key={shift.id}
                    className="flex min-w-0 items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--card-elev)] sm:px-5"
                  >
                    <span aria-hidden className="h-6 w-1.5 shrink-0 rounded-full" style={{ background: shift.tint }} />
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-[12.5px] font-medium">{shift.name}</p>
                      <p className="mono mt-0.5 text-[10px] muted">{shift.time} · daily</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className="hidden text-[9px] font-semibold uppercase tracking-[0.08em] sm:inline"
                        style={{ color: isActive ? "var(--good)" : "var(--faint)" }}
                      >
                        {isActive ? "Active" : "Off"}
                      </span>
                      <Toggle
                        checked={isActive}
                        onChange={(value) => setToggle(key, value)}
                        label={`Set ${shift.name} shift active`}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </SettingPanel>

          {/* Approval limits */}
          <SettingPanel
            id="approvals"
            index="02"
            icon={<ShieldCheck size={16} />}
            title="Approval limits"
            sub="Who can override, and what the override must carry."
          >
            <ul className="divide-y divide-[var(--border)]">
              {APPROVALS.map((approval) => (
                <li
                  key={approval.key}
                  className="flex min-w-0 flex-col gap-2.5 px-4 py-3.5 transition-colors hover:bg-[var(--card-elev)] sm:flex-row sm:items-center sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-[12.5px] font-medium">{approval.label}</p>
                    <p className="mt-0.5 break-words text-[10.5px] muted">{approval.helper}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <span
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold"
                      style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
                    >
                      <ShieldCheck size={10} style={{ color: "var(--brand)" }} /> {approval.value}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9.5px] muted">{approval.toggleLabel}</span>
                      <Toggle
                        checked={toggles[approval.toggleKey]}
                        onChange={(value) => setToggle(approval.toggleKey, value)}
                        label={`${approval.toggleLabel} for ${approval.label}`}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </SettingPanel>

          {/* Thresholds */}
          <SettingPanel
            id="thresholds"
            index="03"
            icon={<Gauge size={16} />}
            title="Thresholds"
            sub="Targets and flags that steer daily operating decisions."
          >
            <ul className="divide-y divide-[var(--border)]">
              {THRESHOLD_SPECS.map((spec) => {
                const target = thresholds[spec.key];
                const within = spec.actualValue <= target;
                return (
                  <li
                    key={spec.key}
                    className="flex min-w-0 flex-col gap-2.5 px-4 py-3.5 transition-colors hover:bg-[var(--card-elev)] sm:flex-row sm:items-center sm:px-5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="break-words text-[12.5px] font-medium">{spec.label}</p>
                        <span
                          className="inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[9px] font-semibold"
                          style={{
                            background: within ? "var(--good-bg)" : "var(--warn-bg)",
                            color: within ? "var(--good)" : "var(--warn)",
                          }}
                        >
                          {within ? "Within target" : "Above target"}
                        </span>
                      </div>
                      <p className="mt-0.5 break-words text-[10.5px] muted">
                        {spec.helper} · actual <span className="font-medium">{spec.actualLabel}</span>
                      </p>
                    </div>
                    <Stepper
                      label={spec.label}
                      display={spec.format(target)}
                      onDecrease={() => nudgeThreshold(spec, -1)}
                      onIncrease={() => nudgeThreshold(spec, 1)}
                      canDecrease={target > spec.min}
                      canIncrease={target < spec.max}
                    />
                  </li>
                );
              })}
            </ul>
          </SettingPanel>

          {/* Roles */}
          <SettingPanel
            id="roles"
            index="04"
            icon={<Users size={16} />}
            title="Roles"
            sub="Governance policy for every account, enforced on the server."
          >
            <ul className="divide-y divide-[var(--border)]">
              {ROLE_POLICIES.map((policy) => (
                <li
                  key={policy.key}
                  className="flex min-w-0 items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--card-elev)] sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-[12.5px] font-medium">{policy.label}</p>
                    <p className="mt-0.5 break-words text-[10.5px] muted">{policy.helper}</p>
                  </div>
                  <Toggle
                    checked={toggles[policy.key]}
                    onChange={(value) => setToggle(policy.key, value)}
                    label={policy.label}
                  />
                </li>
              ))}
            </ul>
            <div className="border-t px-4 py-3 sm:px-5" style={{ borderColor: "var(--border)" }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[9px] font-semibold uppercase tracking-[0.1em] muted">Role distribution</p>
                <Link
                  href="/users"
                  className="inline-flex items-center gap-1 text-[10.5px] font-semibold hover:underline"
                  style={{ color: "var(--brand)" }}
                >
                  Open access matrix <ArrowUpRight size={11} />
                </Link>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {ROLE_COUNTS.map(([role, count]) => (
                  <span
                    key={role}
                    className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[9.5px] font-medium"
                    style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
                  >
                    {role}
                    <span className="mono text-[9px] tabular-nums" style={{ color: "var(--text)" }}>
                      {count}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </SettingPanel>

          {/* Notifications */}
          <SettingPanel
            id="notifications"
            index="05"
            icon={<BellRing size={16} />}
            title="Notifications"
            sub="Signal without noise — route each alert to its owner."
          >
            <ul className="divide-y divide-[var(--border)]">
              {NOTIFICATIONS.map((notification) => (
                <li
                  key={notification.key}
                  className="flex min-w-0 items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--card-elev)] sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-[12.5px] font-medium">{notification.label}</p>
                    <p className="mt-0.5 break-words text-[10.5px] muted">{notification.helper}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="mono hidden text-[9px] uppercase tracking-[0.06em] muted sm:inline">
                      {notification.channel}
                    </span>
                    <Toggle
                      checked={toggles[notification.key]}
                      onChange={(value) => setToggle(notification.key, value)}
                      label={`Toggle ${notification.label}`}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 sm:px-5"
              style={{ borderColor: "var(--border)" }}
            >
              <span className="inline-flex items-center gap-1.5 text-[9.5px] muted">
                <Clock3 size={11} /> Quiet hours 22:00–07:00
              </span>
              <span className="text-[9.5px] muted">Critical cash alerts always send.</span>
            </div>
          </SettingPanel>
        </div>
      </div>

      {/* Sticky save bar */}
      <div className="sticky bottom-3 z-30">
        <div
          className="flex flex-col gap-2.5 rounded-2xl p-3 sm:flex-row sm:items-center sm:px-4"
          style={{
            background: "color-mix(in srgb, var(--card) 90%, transparent)",
            border: "1px solid var(--border-strong)",
            boxShadow: "var(--shadow-pop)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
          }}
        >
          <span
            className="hidden h-9 w-9 shrink-0 place-items-center rounded-xl sm:grid"
            style={{ background: "color-mix(in srgb, var(--brand) 8%, transparent)", color: "var(--brand)" }}
            aria-hidden
          >
            <Save size={16} />
          </span>
          <div className="min-w-0 flex-1" aria-live="polite">
            <p className="text-[12px] font-semibold">
              {hasChanges ? `${changes.length} unsaved ${changes.length === 1 ? "change" : "changes"}` : "All changes saved"}
            </p>
            <p className="truncate text-[10.5px] muted" title={summary}>
              {summary}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:ml-2">
            <Button variant="secondary" size="sm" onClick={discardChanges} disabled={!hasChanges}>
              <RotateCcw size={13} /> Discard
            </Button>
            <Button size="sm" onClick={saveSettings}>
              <Save size={13} /> Save changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

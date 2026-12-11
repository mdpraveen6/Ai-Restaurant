"use client";

import { useMemo, useState } from "react";
import type { ComponentType, CSSProperties } from "react";
import {
  ArrowUpRight,
  Briefcase,
  Calculator,
  Check,
  ChefHat,
  Crown,
  Download,
  FileText,
  KeyRound,
  Minus,
  PackageCheck,
  ScanLine,
  Search,
  Settings2,
  ShieldCheck,
  UserPlus,
  UserX,
  Users,
} from "lucide-react";
import { Badge, Button, Card, Empty, Input, PageHero, SectionTitle } from "@/components/ui";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

type Access = "full" | "limited" | "none";
type IconType = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
type Person = { name: string; initials: string };

type RoleDef = {
  role: string;
  screens: string;
  people: number;
  tint: string;
  icon: IconType;
  team: Person[];
  access: Access[];
};

const MODULES = ["POS", "Inventory", "Payroll", "Reports", "Settings"] as const;

const ACCESS_META: Record<Access, { label: string; short: string; color: string; style: CSSProperties }> = {
  full: {
    label: "Full access",
    short: "Full",
    color: "var(--brand)",
    style: {
      background: "color-mix(in srgb, var(--brand) 10%, transparent)",
      color: "var(--brand)",
      border: "1px solid color-mix(in srgb, var(--brand) 18%, transparent)",
    },
  },
  limited: {
    label: "Limited access",
    short: "Limited",
    color: "var(--warn)",
    style: {
      background: "var(--warn-bg)",
      color: "var(--warn)",
      border: "1px solid color-mix(in srgb, var(--warn) 18%, transparent)",
    },
  },
  none: {
    label: "No access",
    short: "None",
    color: "var(--faint)",
    style: {
      background: "var(--card-elev)",
      color: "var(--faint)",
      border: "1px solid var(--border)",
    },
  },
};

const ROLES: RoleDef[] = [
  {
    role: "Owner",
    screens: "Everything + approvals + lock",
    people: 1,
    tint: "var(--kpi-indigo)",
    icon: Crown,
    team: [{ name: "Alex Kapoor", initials: "AK" }],
    access: ["full", "full", "full", "full", "full"],
  },
  {
    role: "Admin",
    screens: "Masters, permissions, config",
    people: 1,
    tint: "var(--kpi-blue)",
    icon: Settings2,
    team: [{ name: "Priya Deshmukh", initials: "PD" }],
    access: ["full", "full", "none", "full", "full"],
  },
  {
    role: "Manager",
    screens: "Ops, attendance, purchase, close",
    people: 2,
    tint: "var(--kpi-teal)",
    icon: Briefcase,
    team: [
      { name: "Suresh Patil", initials: "SP" },
      { name: "Rohan Mehta", initials: "RM" },
    ],
    access: ["full", "full", "none", "full", "limited"],
  },
  {
    role: "Cashier",
    screens: "POS, bills, cash count",
    people: 4,
    tint: "var(--kpi-orange)",
    icon: ScanLine,
    team: [
      { name: "Amit Shinde", initials: "AS" },
      { name: "Nilesh Pawar", initials: "NP" },
      { name: "Vaishali Kale", initials: "VK" },
      { name: "Sneha Thorat", initials: "ST" },
    ],
    access: ["full", "limited", "none", "none", "none"],
  },
  {
    role: "Storekeeper",
    screens: "GRN, counts, adjustments",
    people: 2,
    tint: "var(--kpi-violet)",
    icon: PackageCheck,
    team: [
      { name: "Kiran More", initials: "KM" },
      { name: "Ganesh Bhosale", initials: "GB" },
    ],
    access: ["limited", "full", "none", "limited", "none"],
  },
  {
    role: "Kitchen",
    screens: "KOT, prep, wastage",
    people: 9,
    tint: "var(--kpi-rose)",
    icon: ChefHat,
    team: [
      { name: "Ravi Jadhav", initials: "RJ" },
      { name: "Vikas Pawar", initials: "VP" },
      { name: "Meena Iyer", initials: "MI" },
      { name: "Sunil Varma", initials: "SV" },
    ],
    access: ["limited", "limited", "none", "none", "none"],
  },
  {
    role: "HR / Payroll",
    screens: "Leave, payroll draft",
    people: 1,
    tint: "var(--kpi-teal)",
    icon: Calculator,
    team: [{ name: "Neha Kulkarni", initials: "NK" }],
    access: ["none", "none", "full", "limited", "limited"],
  },
  {
    role: "Accountant",
    screens: "Invoices, expenses, exports",
    people: 1,
    tint: "var(--kpi-blue)",
    icon: FileText,
    team: [{ name: "Pooja Joshi", initials: "PJ" }],
    access: ["limited", "limited", "limited", "full", "limited"],
  },
];

const TOTAL_PEOPLE = ROLES.reduce((total, role) => total + role.people, 0);

const SECURITY: {
  icon: IconType;
  tint: string;
  title: string;
  body: string;
  action: string | null;
}[] = [
  {
    icon: ShieldCheck,
    tint: "var(--good)",
    title: "Backend enforced",
    body: "Every permission is checked server-side. UI hiding is not security.",
    action: null,
  },
  {
    icon: UserX,
    tint: "var(--warn)",
    title: "2 dormant accounts",
    body: "No sign-in for 30+ days. Review before the next payroll run.",
    action: "Review",
  },
  {
    icon: KeyRound,
    tint: "var(--bad)",
    title: "Owner concentration",
    body: "One owner holds all five modules. Add a break-glass admin.",
    action: "Invite",
  },
];

function AvatarStack({ role }: { role: RoleDef }) {
  const visible = role.team.slice(0, 3);
  const extra = role.people - visible.length;
  const names = visible.map((person) => person.name).join(", ");

  return (
    <div
      className="flex min-w-0 items-center"
      role="group"
      aria-label={`${names}${extra > 0 ? ` and ${extra} more` : ""}`}
    >
      {visible.map((person, index) => (
        <span
          key={person.name}
          title={person.name}
          aria-hidden
          className={cn(
            "grid h-7 w-7 shrink-0 place-items-center rounded-full text-[9px] font-bold",
            index > 0 && "-ml-2"
          )}
          style={{
            background: `color-mix(in srgb, ${role.tint} 14%, var(--card-elev))`,
            color: role.tint,
            border: `1px solid color-mix(in srgb, ${role.tint} 24%, transparent)`,
            boxShadow: "0 0 0 2px var(--card)",
          }}
        >
          {person.initials}
        </span>
      ))}
      {extra > 0 ? (
        <span
          title={`${extra} more`}
          aria-hidden
          className="-ml-2 grid h-7 w-7 shrink-0 place-items-center rounded-full text-[8.5px] font-semibold"
          style={{
            background: "var(--card-elev)",
            color: "var(--muted)",
            border: "1px solid var(--border)",
            boxShadow: "0 0 0 2px var(--card)",
          }}
        >
          +{extra}
        </span>
      ) : null}
    </div>
  );
}

function AccessMark({ access, context }: { access: Access; context: string }) {
  const meta = ACCESS_META[access];
  return (
    <span
      className="inline-grid h-6 w-6 place-items-center rounded-md align-middle"
      style={meta.style}
      title={`${context}: ${meta.label}`}
    >
      {access === "full" ? (
        <Check size={13} strokeWidth={2.6} aria-hidden />
      ) : (
        <Minus size={13} strokeWidth={2.4} aria-hidden />
      )}
      <span className="sr-only">{meta.label}</span>
    </span>
  );
}

function RoleCard({ role, selected, onSelect }: { role: RoleDef; selected: boolean; onSelect: () => void }) {
  const RoleIcon = role.icon;
  const reach = role.access.filter((access) => access !== "none").length;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className="group relative min-w-0 rounded-[var(--radius)] p-4 text-left transition-colors focus-visible:outline-offset-2"
      style={{
        background: selected ? `color-mix(in srgb, ${role.tint} 4%, var(--card))` : "var(--card)",
        border: `1px solid ${selected ? `color-mix(in srgb, ${role.tint} 40%, var(--border))` : "var(--border)"}`,
        boxShadow: "var(--shadow-card)",
      }}
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-[2px] rounded-t-[var(--radius)]"
        style={{ background: `linear-gradient(90deg, ${role.tint}, color-mix(in srgb, ${role.tint} 18%, transparent))` }}
      />
      <div className="flex items-start justify-between gap-2">
        <span
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
          style={{ background: `color-mix(in srgb, ${role.tint} 11%, transparent)`, color: role.tint }}
        >
          <RoleIcon size={15} />
        </span>
        <span className="mono shrink-0 text-[10px] tabular-nums muted">
          {role.people} {role.people === 1 ? "person" : "people"}
        </span>
      </div>

      <p className="display mt-2.5 break-words text-[13px] font-semibold">{role.role}</p>
      <p className="mt-0.5 line-clamp-2 min-h-[2.4em] break-words text-[10.5px] leading-snug muted">{role.screens}</p>

      <div className="mt-3 flex items-end justify-between gap-2">
        <AvatarStack role={role} />
        <span className="shrink-0 text-right">
          <span className="block text-[8px] font-semibold uppercase tracking-[0.08em] muted">Coverage</span>
          <span
            className="mono mt-0.5 block text-[10px] font-semibold tabular-nums"
            style={{ color: selected ? role.tint : "var(--muted)" }}
          >
            {reach}/5
          </span>
        </span>
      </div>
    </button>
  );
}

function runSecurityAction(action: string) {
  if (action === "Review") {
    toast("Access review opened", "2 dormant accounts · 30+ days (demo)");
    return;
  }
  toast("Invite admin", "Break-glass access request (demo)");
}

export default function UsersPage() {
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState("Owner");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return ROLES;
    return ROLES.filter((role) =>
      `${role.role} ${role.screens} ${role.team.map((person) => person.name).join(" ")}`
        .toLowerCase()
        .includes(needle)
    );
  }, [q]);

  const selectedRole = ROLES.find((role) => role.role === selected) ?? ROLES[0];
  const SelectedRoleIcon = selectedRole.icon;

  return (
    <div className="fade-up min-w-0 max-w-full space-y-4">
      <PageHero
        icon={<ShieldCheck size={20} strokeWidth={2.1} />}
        title="Users & Roles"
        badges={
          <>
            <Badge tone="good">{TOTAL_PEOPLE} active people</Badge>
            <Badge tone="neutral">Least privilege</Badge>
          </>
        }
        sub="An access matrix for every role — scoped by module, enforced server-side and reviewed on a cadence."
        chips={[
          { icon: <Users size={11} style={{ color: "var(--kpi-indigo)" }} />, label: `${ROLES.length} roles` },
          { icon: <ShieldCheck size={11} style={{ color: "var(--kpi-teal)" }} />, label: "5 permission modules" },
          { icon: <KeyRound size={11} style={{ color: "var(--kpi-blue)" }} />, label: "Restaurant-scoped" },
        ]}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => toast("Matrix exported", "CSV · 8 roles (demo)")}
            >
              <Download size={14} /> Export matrix
            </Button>
            <Button onClick={() => toast("Invite sent", "New user (demo)")}>
              <UserPlus size={14} /> Invite user
            </Button>
          </>
        }
        glow="var(--kpi-teal)"
        gradient="linear-gradient(90deg, #4338ca, #4f46e5, #0d9488)"
        iconGradient="linear-gradient(135deg, #1e293b 0%, #4338ca 55%, #0f766e 100%)"
      />

      <Card className="p-3 sm:p-3.5">
        <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full min-w-0 sm:max-w-[360px]">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 muted"
              aria-hidden
            />
            <Input
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Search roles, access or people…"
              aria-label="Search roles"
              className="h-9 pl-9"
            />
          </div>
          <div className="mono flex items-center gap-2 text-[9.5px] muted">
            <span>
              {filtered.length} / {ROLES.length} roles
            </span>
            <span aria-hidden>·</span>
            <span>{TOTAL_PEOPLE} people</span>
          </div>
        </div>
      </Card>

      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.13em] muted">Role directory</p>
            <h2 className="display mt-0.5 text-[17px] font-semibold tracking-tight">People by role</h2>
          </div>
          <p className="text-[10.5px] muted">Select a role to pin it in the matrix.</p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {filtered.map((role) => (
            <RoleCard
              key={role.role}
              role={role}
              selected={selectedRole.role === role.role}
              onSelect={() => setSelected(role.role)}
            />
          ))}
          {filtered.length === 0 ? (
            <div className="sm:col-span-2 xl:col-span-4">
              <Card className="p-2">
                <Empty title="No roles found" sub="Try a different role, module or person." />
              </Card>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="overflow-hidden p-0">
          <div className="border-b px-4 pb-3 pt-4 sm:px-5" style={{ borderColor: "var(--border)" }}>
            <SectionTitle
              title="Permission matrix"
              sub="Full, limited or no access across the five operating modules."
              action={<Badge tone="info">Restaurant-scoped</Badge>}
            />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {(Object.keys(ACCESS_META) as Access[]).map((access) => (
                <span key={access} className="inline-flex items-center gap-1.5 text-[9.5px] muted">
                  <span className="grid h-4 w-4 place-items-center rounded" style={ACCESS_META[access].style}>
                    {access === "full" ? (
                      <Check size={9} strokeWidth={2.8} aria-hidden />
                    ) : (
                      <Minus size={9} strokeWidth={2.6} aria-hidden />
                    )}
                  </span>
                  {ACCESS_META[access].label}
                </span>
              ))}
              <span className="ml-auto hidden text-[9.5px] muted sm:inline">Backend enforces every cell</span>
            </div>
          </div>

          <div
            className="overflow-x-auto scroll-thin"
            role="region"
            aria-label="Role permission matrix"
            tabIndex={0}
          >
            <table className="w-full min-w-[720px] text-[12px]">
              <caption className="sr-only">
                Permissions for each role across POS, Inventory, Payroll, Reports and Settings.
              </caption>
              <thead>
                <tr style={{ background: "var(--card-elev)" }}>
                  <th
                    scope="col"
                    className="sticky left-0 z-20 px-4 py-2.5 text-left text-[9px] font-semibold uppercase tracking-[0.1em] muted"
                    style={{
                      background: "var(--card-elev)",
                      borderBottom: "1px solid var(--border)",
                      borderRight: "1px solid var(--border)",
                    }}
                  >
                    Role
                  </th>
                  {MODULES.map((module) => (
                    <th
                      key={module}
                      scope="col"
                      className="whitespace-nowrap px-3 py-2.5 text-center text-[9px] font-semibold uppercase tracking-[0.1em] muted"
                      style={{ borderBottom: "1px solid var(--border)" }}
                    >
                      {module}
                    </th>
                  ))}
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-2.5 text-right text-[9px] font-semibold uppercase tracking-[0.1em] muted"
                    style={{ borderBottom: "1px solid var(--border)" }}
                  >
                    Coverage
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((role) => {
                  const isSelected = selectedRole.role === role.role;
                  const reach = role.access.filter((access) => access !== "none").length;
                  return (
                    <tr
                      key={role.role}
                      style={{ background: isSelected ? "var(--card-elev)" : "var(--card)" }}
                    >
                      <th
                        scope="row"
                        className="sticky left-0 z-10 min-w-[168px] px-4 py-2.5 text-left font-medium"
                        style={{
                          background: isSelected ? "var(--card-elev)" : "var(--card)",
                          borderBottom: "1px solid var(--border)",
                          borderRight: "1px solid var(--border)",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setSelected(role.role)}
                          aria-pressed={isSelected}
                          className="group flex min-w-0 items-center gap-2 text-left"
                        >
                          <span
                            aria-hidden
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ background: role.tint }}
                          />
                          <span className="min-w-0">
                            <span className="block truncate text-[11.5px] font-semibold transition-colors group-hover:text-[var(--brand)]">
                              {role.role}
                            </span>
                            <span className="mono mt-0.5 block text-[9px] muted">
                              {role.people} {role.people === 1 ? "person" : "people"}
                            </span>
                          </span>
                        </button>
                      </th>
                      {role.access.map((access, index) => (
                        <td
                          key={MODULES[index]}
                          className="px-3 py-2.5 text-center"
                          style={{ borderBottom: "1px solid var(--border)" }}
                        >
                          <AccessMark access={access} context={`${role.role} · ${MODULES[index]}`} />
                        </td>
                      ))}
                      <td
                        className="px-4 py-2.5 text-right"
                        style={{ borderBottom: "1px solid var(--border)" }}
                      >
                        <span className="mono text-[10px] tabular-nums muted">{reach}/5</span>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={MODULES.length + 2}>
                      <Empty title="No roles found" sub="Clear the search to restore the full matrix." />
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </Card>

        <aside className="min-w-0 space-y-3">
          <Card className="overflow-hidden p-0">
            <div className="flex items-start justify-between gap-2 border-b px-4 pb-3 pt-4" style={{ borderColor: "var(--border)" }}>
              <div className="min-w-0">
                <p className="text-[9px] font-semibold uppercase tracking-[0.13em] muted">Selected role</p>
                <div className="mt-2 flex min-w-0 items-center gap-2.5">
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                    style={{
                      background: `color-mix(in srgb, ${selectedRole.tint} 11%, transparent)`,
                      color: selectedRole.tint,
                    }}
                  >
                    <SelectedRoleIcon size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="display break-words text-[13px] font-semibold">{selectedRole.role}</p>
                    <p className="mono mt-0.5 text-[9px] muted">
                      {selectedRole.people} {selectedRole.people === 1 ? "person" : "people"}
                    </p>
                  </div>
                </div>
              </div>
              <Badge tone="neutral">{selectedRole.access.filter((access) => access !== "none").length}/5</Badge>
            </div>
            <div className="p-4">
              <p className="break-words text-[11px] leading-relaxed muted">{selectedRole.screens}</p>
              <div className="mt-3">
                {MODULES.map((module, index) => {
                  const access = selectedRole.access[index];
                  const meta = ACCESS_META[access];
                  return (
                    <div
                      key={module}
                      className="flex items-center justify-between gap-2 border-b py-1.5 last:border-b-0"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <span className="text-[11px]">{module}</span>
                      <span className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold" style={{ color: meta.color }}>
                        {access === "full" ? (
                          <Check size={11} strokeWidth={2.4} aria-hidden />
                        ) : (
                          <Minus size={11} strokeWidth={2.4} aria-hidden />
                        )}
                        {meta.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              <Button
                variant="secondary"
                size="sm"
                className="mt-3 w-full"
                onClick={() =>
                  toast("Permission editor", `${selectedRole.role} · ${selectedRole.screens} (demo)`)
                }
              >
                Review permissions
              </Button>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[9px] font-semibold uppercase tracking-[0.13em] muted">Security posture</p>
              <Badge tone="warn">2 reviews</Badge>
            </div>
            <ul className="mt-3 space-y-3">
              {SECURITY.map((item) => {
                const SecurityIcon = item.icon;
                return (
                  <li key={item.title} className="flex min-w-0 items-start gap-2.5">
                    <span
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
                      style={{
                        background: `color-mix(in srgb, ${item.tint} 10%, transparent)`,
                        color: item.tint,
                      }}
                    >
                      <SecurityIcon size={13.5} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-[11px] font-semibold">{item.title}</p>
                      <p className="mt-0.5 break-words text-[10px] leading-snug muted">{item.body}</p>
                      {item.action ? (
                        <button
                          type="button"
                          onClick={() => runSecurityAction(item.action ?? "")}
                          className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold hover:underline"
                          style={{ color: item.tint }}
                        >
                          {item.action} <ArrowUpRight size={10} />
                        </button>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  );
}

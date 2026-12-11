"use client";

import { useMemo, useState } from "react";
import type { ComponentType } from "react";
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  Bike,
  BookOpen,
  Cable,
  Cpu,
  CreditCard,
  Fingerprint,
  MessageSquare,
  MonitorSmartphone,
  RefreshCw,
  ScanBarcode,
  Settings2,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Badge, Button, Card, PageHero, SectionTitle } from "@/components/ui";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

type Tone = "good" | "warn" | "info" | "neutral";
type IconType = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
type ConnectorStatus = "Connected" | "Ready" | "File import" | "Planned";

type Connector = {
  id: string;
  name: string;
  status: ConnectorStatus;
  tone: Tone;
  category: string;
  desc: string;
  direction: string;
  cadence: string;
  endpoint: string;
  protocol: string;
  volume: string;
  tint: string;
  icon: IconType;
};

const TONE_COLOR: Record<Tone, string> = {
  good: "var(--good)",
  warn: "var(--warn)",
  info: "var(--info)",
  neutral: "var(--faint)",
};

const CONNECTORS: Connector[] = [
  {
    id: "pos",
    name: "POS (API / file import)",
    status: "Connected",
    tone: "good",
    category: "Point of sale",
    desc: "Syncs bills, payments, voids",
    direction: "Bidirectional",
    cadence: "Real-time",
    endpoint: "api.positouch.in/v2/tasty-trails",
    protocol: "REST + webhook",
    volume: "1,284 events / day",
    tint: "var(--kpi-indigo)",
    icon: MonitorSmartphone,
  },
  {
    id: "biometric",
    name: "Biometric attendance",
    status: "Ready",
    tone: "info",
    category: "Workforce",
    desc: "Device maps to IN/OUT punches",
    direction: "Inbound",
    cadence: "Every 5 min",
    endpoint: "tcp://192.168.1.42:4370",
    protocol: "TCP / push",
    volume: "Awaiting first pair",
    tint: "var(--kpi-blue)",
    icon: Fingerprint,
  },
  {
    id: "upi",
    name: "UPI / card settlements",
    status: "File import",
    tone: "warn",
    category: "Payments",
    desc: "Daily CSV pull, auto-match",
    direction: "Inbound",
    cadence: "Daily · 06:00",
    endpoint: "hdfc-settlement/2026-12-11.csv",
    protocol: "SFTP · CSV",
    volume: "142 rows / day",
    tint: "var(--kpi-teal)",
    icon: CreditCard,
  },
  {
    id: "zomato",
    name: "Zomato",
    status: "File import",
    tone: "warn",
    category: "Delivery",
    desc: "Orders + commission + payout",
    direction: "Inbound",
    cadence: "Every 15 min",
    endpoint: "partner.zomato.com/exports",
    protocol: "CSV export",
    volume: "42 orders / day",
    tint: "var(--kpi-orange)",
    icon: Bike,
  },
  {
    id: "swiggy",
    name: "Swiggy",
    status: "File import",
    tone: "warn",
    category: "Delivery",
    desc: "Orders + commission + payout",
    direction: "Inbound",
    cadence: "Every 15 min",
    endpoint: "partner.swiggy.com/payouts",
    protocol: "CSV export",
    volume: "37 orders / day",
    tint: "var(--kpi-rose)",
    icon: Bike,
  },
  {
    id: "messaging",
    name: "WhatsApp / SMS / Email",
    status: "Planned",
    tone: "neutral",
    category: "Messaging",
    desc: "Alerts and payroll slips",
    direction: "Outbound",
    cadence: "Event-based",
    endpoint: "events://notify/outbound",
    protocol: "SMTP + API",
    volume: "—",
    tint: "var(--kpi-violet)",
    icon: MessageSquare,
  },
  {
    id: "scanners",
    name: "Barcode / QR scanners",
    status: "Ready",
    tone: "info",
    category: "Hardware",
    desc: "Stock count + GRN inward",
    direction: "Inbound",
    cadence: "On scan",
    endpoint: "BLE · 2 devices discovered",
    protocol: "Bluetooth LE",
    volume: "On demand",
    tint: "var(--kpi-blue)",
    icon: ScanBarcode,
  },
  {
    id: "accounting",
    name: "Accounting export",
    status: "Planned",
    tone: "neutral",
    category: "Finance",
    desc: "Tally-compatible CSV",
    direction: "Outbound",
    cadence: "Nightly · 23:30",
    endpoint: "exports/tally/2026-12.xml",
    protocol: "SFTP · CSV",
    volume: "1 file / night",
    tint: "var(--kpi-teal)",
    icon: BookOpen,
  },
];

const INITIAL_LAST_SYNC: Record<string, string> = {
  pos: "2 min ago",
  biometric: "Never · ready to pair",
  upi: "Today, 06:04",
  zomato: "8 min ago",
  swiggy: "12 min ago",
  messaging: "Not connected",
  scanners: "Pair device",
  accounting: "Not scheduled",
};

type SyncLogEntry = {
  id: number;
  time: string;
  connector: string;
  event: string;
  records: string;
  tone: Tone;
};

const INITIAL_LOG: SyncLogEntry[] = [
  { id: 1, time: "14:32:08", connector: "POS", event: "Bill B-8841 posted · ledger reconciled", records: "1 event", tone: "good" },
  { id: 2, time: "14:18:41", connector: "Zomato", event: "Order batch imported · commission matched", records: "8 orders", tone: "good" },
  { id: 3, time: "14:06:12", connector: "Swiggy", event: "Payout file parsed · 1 line held", records: "7 orders", tone: "warn" },
  { id: 4, time: "06:04:00", connector: "Payments", event: "Settlement CSV imported · auto-matched", records: "142 rows", tone: "good" },
  { id: 5, time: "00:00:04", connector: "Accounting", event: "Nightly export skipped · not configured", records: "0 files", tone: "info" },
];

const FILTERS = ["All", "Connected", "Ready", "File import", "Planned"] as const;
type Filter = (typeof FILTERS)[number];

function StatusLed({ tone, pulse = false }: { tone: Tone; pulse?: boolean }) {
  const color = TONE_COLOR[tone];
  return (
    <span
      aria-hidden
      className={cn("inline-block h-1.5 w-1.5 shrink-0 rounded-full", pulse && "animate-pulse")}
      style={{ background: color, boxShadow: `0 0 0 3px color-mix(in srgb, ${color} 14%, transparent)` }}
    />
  );
}

function FlowArrow() {
  return (
    <div aria-hidden className="flex items-center justify-center py-0.5 lg:min-h-[78px]">
      <span className="hidden w-full items-center lg:flex">
        <span className="flex-1 border-t border-dashed" style={{ borderColor: "var(--border-strong)" }} />
        <ArrowRight size={13} className="muted -ml-0.5 shrink-0" />
      </span>
      <ArrowDown size={14} className="muted lg:hidden" />
    </div>
  );
}

export default function IntegrationsPage() {
  const [selectedId, setSelectedId] = useState(CONNECTORS[0].id);
  const [filter, setFilter] = useState<Filter>("All");
  const [lastSync, setLastSync] = useState<Record<string, string>>(INITIAL_LAST_SYNC);
  const [syncing, setSyncing] = useState<string[]>([]);
  const [log, setLog] = useState<SyncLogEntry[]>(INITIAL_LOG);

  const filtered = useMemo(
    () => (filter === "All" ? CONNECTORS : CONNECTORS.filter((c) => c.status === filter)),
    [filter]
  );

  const selected = CONNECTORS.find((c) => c.id === selectedId) ?? CONNECTORS[0];
  const SelectedIcon = selected.icon;
  const activeChannels = CONNECTORS.filter((c) => c.status !== "Planned").length;
  const fullSyncRunning = syncing.length > 0;

  function runSync(connector: Connector) {
    if (connector.status === "Planned") {
      toast("Connector not live", `${connector.name} is planned (demo)`);
      return;
    }
    if (syncing.includes(connector.id)) return;

    setSyncing((prev) => [...prev, connector.id]);
    window.setTimeout(() => {
      const stamp = new Date().toLocaleTimeString("en-GB", { hour12: false });
      setSyncing((prev) => prev.filter((id) => id !== connector.id));
      setLastSync((prev) => ({ ...prev, [connector.id]: "Just now" }));
      setLog((prev) =>
        [
          {
            id: Date.now(),
            time: stamp,
            connector: connector.category,
            event: `Manual sync completed · ${connector.direction.toLowerCase()} flow reconciled`,
            records: "0 conflicts",
            tone: "good" as Tone,
          },
          ...prev,
        ].slice(0, 6)
      );
      toast("Sync complete", `${connector.name} · no conflicts`, "success");
    }, 900);
  }

  function runFullSync() {
    const runnable = CONNECTORS.filter((c) => c.status !== "Planned");
    if (fullSyncRunning) return;
    setSyncing(runnable.map((c) => c.id));
    window.setTimeout(() => {
      const stamp = new Date().toLocaleTimeString("en-GB", { hour12: false });
      setSyncing([]);
      setLastSync((prev) => {
        const next = { ...prev };
        runnable.forEach((c) => {
          next[c.id] = "Just now";
        });
        return next;
      });
      setLog((prev) =>
        [
          {
            id: Date.now(),
            time: stamp,
            connector: "All channels",
            event: `${runnable.length} connectors reconciled · queue drained`,
            records: `${runnable.length} OK`,
            tone: "good" as Tone,
          },
          ...prev,
        ].slice(0, 6)
      );
      toast("Full sync complete", `${runnable.length} connectors reconciled · 0 conflicts`, "success");
    }, 1200);
  }

  function openConfig() {
    toast("Connector opened", "Configuration (demo)");
  }

  return (
    <div className="fade-up min-w-0 max-w-full space-y-4">
      <PageHero
        icon={<Cable size={20} strokeWidth={2.1} />}
        title="Integrations"
        badges={
          <>
            <Badge tone="good">
              <StatusLed tone="good" pulse /> Live hub
            </Badge>
            <Badge tone="warn">3 file imports</Badge>
          </>
        }
        sub="The connection hub for POS, people, payments, delivery and accounting — every direction, cadence and last sync surfaced."
        chips={[
          { icon: <Zap size={11} style={{ color: "var(--kpi-teal)" }} />, label: `${activeChannels} active channels` },
          { icon: <RefreshCw size={11} style={{ color: "var(--kpi-indigo)" }} />, label: "Last full sync 2 min ago" },
          { icon: <ShieldCheck size={11} style={{ color: "var(--kpi-blue)" }} />, label: "Offline-safe queue" },
        ]}
        actions={
          <>
            <Button variant="secondary" onClick={openConfig}>
              <Settings2 size={14} /> Configure
            </Button>
            <Button onClick={runFullSync} disabled={fullSyncRunning}>
              <RefreshCw size={14} className={fullSyncRunning ? "animate-spin" : undefined} /> Sync all
            </Button>
          </>
        }
        glow="var(--kpi-teal)"
        gradient="linear-gradient(90deg, #4338ca, #4f46e5, #0d9488)"
        iconGradient="linear-gradient(135deg, #1e293b 0%, #4338ca 55%, #0f766e 100%)"
      />

      {/* Visual signal path */}
      <Card className="overflow-hidden p-0">
        <div className="border-b px-4 pb-3 pt-4 sm:px-5" style={{ borderColor: "var(--border)" }}>
          <SectionTitle
            title="Signal path"
            sub="POS feeds the core; payments, delivery and accounting fan out."
            action={
              <Badge tone="good">
                <StatusLed tone="good" pulse /> Pipeline healthy
              </Badge>
            }
          />
        </div>
        <div className="relative">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "linear-gradient(color-mix(in srgb, var(--border) 70%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--border) 70%, transparent) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
              maskImage: "linear-gradient(180deg, black, transparent 96%)",
            }}
          />
          <div className="relative p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-2 lg:grid-cols-[minmax(0,1fr)_28px_minmax(0,1.05fr)_28px_minmax(0,1.35fr)] lg:items-center">
              {/* Source */}
              <div className="min-w-0 rounded-xl p-3.5" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.13em] muted">Source</span>
                  <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.08em]" style={{ color: "var(--good)" }}>
                    <StatusLed tone="good" pulse /> Live
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-2.5">
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                    style={{ background: "color-mix(in srgb, var(--kpi-teal) 11%, transparent)", color: "var(--kpi-teal)" }}
                  >
                    <MonitorSmartphone size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold">POS terminal</p>
                    <p className="mono truncate text-[9px] muted">BILLS · TENDER · VOIDS</p>
                  </div>
                </div>
              </div>

              <FlowArrow />

              {/* Core */}
              <div
                className="relative min-w-0 overflow-hidden rounded-xl p-3.5 text-center"
                style={{ background: "var(--ink-gradient)", color: "var(--card)", border: "1px solid var(--border-strong)" }}
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{ backgroundImage: "radial-gradient(120px 60px at 50% 0%, var(--card), transparent 75%)" }}
                />
                <div className="relative">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.16em]" style={{ opacity: 0.6 }}>
                    Normalisation core
                  </p>
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <span
                      className="grid h-7 w-7 place-items-center rounded-lg"
                      style={{ background: "color-mix(in srgb, var(--card) 15%, transparent)" }}
                    >
                      <Cpu size={15} />
                    </span>
                    <p className="display text-[13.5px] font-bold">Restaurant OS</p>
                  </div>
                  <p className="mono mt-1.5 text-[9px]" style={{ opacity: 0.65 }}>
                    LEDGER · IDENTITY · AUDIT
                  </p>
                </div>
              </div>

              <FlowArrow />

              {/* Destinations */}
              <div className="grid min-w-0 gap-2">
                {[
                  { label: "Payments", meta: "UPI · card settlement", status: "Daily import", tone: "warn" as Tone, icon: CreditCard },
                  { label: "Delivery", meta: "Zomato · Swiggy payouts", status: "2 imports", tone: "warn" as Tone, icon: Bike },
                  { label: "Accounting", meta: "Tally-compatible export", status: "Planned", tone: "neutral" as Tone, icon: BookOpen },
                ].map((destination) => {
                  const DestIcon = destination.icon;
                  return (
                    <div
                      key={destination.label}
                      className="flex min-w-0 items-center gap-2.5 rounded-lg px-3 py-2"
                      style={{ background: "var(--card)", border: "1px solid var(--border)" }}
                    >
                      <StatusLed tone={destination.tone} />
                      <DestIcon size={14} className="shrink-0" style={{ color: TONE_COLOR[destination.tone] }} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11.5px] font-semibold">{destination.label}</p>
                        <p className="truncate text-[9.5px] muted">{destination.meta}</p>
                      </div>
                      <span className="mono hidden shrink-0 text-[8.5px] uppercase tracking-[0.06em] muted sm:inline">
                        {destination.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-3" style={{ borderColor: "var(--border)" }}>
              <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] muted">
                <span className="live-dot" aria-hidden /> Pipeline healthy
              </span>
              <span className="mono text-[9.5px] muted">last full sync · 2 min ago</span>
              <span className="mono text-[9.5px] muted">1,284 events / day</span>
              <span className="mono text-[9.5px] muted">0 open conflicts</span>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_336px]">
        {/* Directory */}
        <div className="min-w-0 space-y-3">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.13em] muted">Connector directory</p>
              <h2 className="display mt-0.5 text-[17px] font-semibold tracking-tight">Registered endpoints</h2>
              <p className="mt-0.5 text-[11.5px] muted">Inspect the wiring, cadence and last known state.</p>
            </div>
            <div className="flex max-w-full items-center gap-1 overflow-x-auto pb-0.5 scroll-thin" role="group" aria-label="Filter connectors by status">
              {FILTERS.map((option) => {
                const count = option === "All" ? CONNECTORS.length : CONNECTORS.filter((c) => c.status === option).length;
                const active = filter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(option)}
                    className={cn(
                      "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[10.5px] font-medium transition-colors",
                      active ? "text-[var(--brand)]" : "muted hover:text-[var(--text)]"
                    )}
                    style={{
                      background: active ? "color-mix(in srgb, var(--brand) 8%, transparent)" : "var(--card-elev)",
                      border: `1px solid ${active ? "color-mix(in srgb, var(--brand) 20%, transparent)" : "var(--border)"}`,
                    }}
                  >
                    {option}
                    <span className="mono text-[9px] opacity-70">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filtered.map((connector) => {
              const ConnectorIcon = connector.icon;
              const isSelected = connector.id === selected.id;
              const isSyncing = syncing.includes(connector.id);
              return (
                <Card
                  key={connector.id}
                  className="relative flex flex-col p-4 transition-colors"
                  style={
                    isSelected
                      ? {
                          borderColor: "color-mix(in srgb, var(--brand) 42%, var(--border))",
                          boxShadow: "0 0 0 1px color-mix(in srgb, var(--brand) 8%, transparent)",
                        }
                      : undefined
                  }
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                      style={{ background: `color-mix(in srgb, ${connector.tint} 11%, transparent)`, color: connector.tint }}
                    >
                      <ConnectorIcon size={17} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedId(connector.id)}
                          aria-pressed={isSelected}
                          className="min-w-0 flex-1 text-left focus-visible:outline-offset-4"
                        >
                          <span className="display block break-words text-[13px] font-semibold leading-snug transition-colors hover:text-[var(--brand)]">
                            {connector.name}
                          </span>
                        </button>
                        <Badge tone={connector.tone}>{connector.status}</Badge>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <StatusLed tone={connector.tone} pulse={connector.status === "Connected"} />
                        <span className="mono truncate text-[9px] uppercase tracking-[0.1em] muted">{connector.category}</span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 break-words text-[11.5px] muted">{connector.desc}</p>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className="min-w-0 rounded-lg p-2" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                      <p className="text-[8.5px] font-semibold uppercase tracking-[0.1em] muted">Direction</p>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-[10.5px] font-medium">
                        <ArrowLeftRight size={10} className="shrink-0 muted" /> {connector.direction}
                      </p>
                    </div>
                    <div className="min-w-0 rounded-lg p-2" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
                      <p className="text-[8.5px] font-semibold uppercase tracking-[0.1em] muted">Cadence</p>
                      <p className="mt-0.5 truncate text-[10.5px] font-medium">{connector.cadence}</p>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
                    <div className="min-w-0">
                      <p className="text-[8.5px] font-semibold uppercase tracking-[0.1em] muted">Last sync</p>
                      <p className="mono mt-0.5 truncate text-[10.5px]">{lastSync[connector.id]}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => runSync(connector)}
                        disabled={connector.status === "Planned" || isSyncing}
                        aria-label={`Sync ${connector.name} now`}
                        className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[10px] font-medium muted transition-colors hover:bg-[var(--card-elev)] hover:text-[var(--text)] disabled:pointer-events-none disabled:opacity-40"
                      >
                        <RefreshCw size={11.5} className={isSyncing ? "animate-spin" : undefined} />
                        {isSyncing ? "Syncing" : connector.status === "Planned" ? "Planned" : "Sync"}
                      </button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedId(connector.id);
                          toast(connector.name, `${connector.status} (demo)`);
                        }}
                      >
                        Manage
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <p className="flex items-center gap-1.5 text-[10.5px] muted">
            <Cable size={11} className="shrink-0" /> Integration-ready · exact wiring depends on available APIs.
          </p>
        </div>

        {/* Inspector rail */}
        <aside className="min-w-0 space-y-3">
          <Card className="overflow-hidden p-0">
            <div className="flex items-center justify-between gap-2 border-b px-4 pb-3 pt-4" style={{ borderColor: "var(--border)" }}>
              <p className="text-[9px] font-semibold uppercase tracking-[0.13em] muted">Selected connector</p>
              <Badge tone={selected.tone}>{selected.status}</Badge>
            </div>
            <div className="p-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                  style={{ background: `color-mix(in srgb, ${selected.tint} 11%, transparent)`, color: selected.tint }}
                >
                  <SelectedIcon size={17} />
                </span>
                <div className="min-w-0">
                  <p className="display break-words text-[13px] font-semibold leading-snug">{selected.name}</p>
                  <p className="mono mt-0.5 flex items-center gap-1.5 text-[9px] uppercase tracking-[0.08em] muted">
                    <StatusLed tone={selected.tone} /> {selected.category}
                  </p>
                </div>
              </div>

              <p className="mt-3 break-words text-[11.5px] muted">{selected.desc}</p>

              <dl className="mt-3 divide-y divide-[var(--border)]">
                {[
                  ["Direction", selected.direction],
                  ["Cadence", selected.cadence],
                  ["Last sync", lastSync[selected.id]],
                  ["Protocol", selected.protocol],
                  ["Volume", selected.volume],
                  ["Endpoint", selected.endpoint],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.09em] muted">{label}</dt>
                    <dd className="mono max-w-[66%] break-words text-right text-[10px] [overflow-wrap:anywhere]">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-3 flex items-center gap-2">
                {selected.status === "Planned" ? (
                  <Button size="sm" variant="secondary" className="min-w-0 flex-1" onClick={openConfig}>
                    <Settings2 size={13} /> Configure
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    className="min-w-0 flex-1"
                    onClick={() => runSync(selected)}
                    disabled={syncing.includes(selected.id)}
                  >
                    <RefreshCw size={13} className={syncing.includes(selected.id) ? "animate-spin" : undefined} />
                    {syncing.includes(selected.id) ? "Syncing" : "Sync now"}
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => toast(selected.name, `${selected.status} (demo)`)}
                >
                  Manage
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <SectionTitle
              title="Sync activity"
              sub="Latest ingress and egress events"
              action={
                <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.08em] muted">
                  <span className="live-dot" aria-hidden /> Live
                </span>
              }
            />
            <ul className="divide-y divide-[var(--border)]">
              {log.map((entry) => (
                <li key={entry.id} className="flex min-w-0 items-start gap-2.5 py-2.5">
                  <span className="mt-[5px]">
                    <StatusLed tone={entry.tone} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[11px] font-semibold">{entry.connector}</p>
                      <span className="mono shrink-0 text-[9px] muted">{entry.time}</span>
                    </div>
                    <p className="mt-0.5 break-words text-[10.5px] leading-snug muted">{entry.event}</p>
                  </div>
                  <span className="mono shrink-0 text-[8.5px] uppercase tracking-[0.04em]" style={{ color: TONE_COLOR[entry.tone] }}>
                    {entry.records}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-4">
            <div className="flex items-start gap-2.5">
              <span
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                style={{ background: "color-mix(in srgb, var(--kpi-teal) 10%, transparent)", color: "var(--kpi-teal)" }}
              >
                <ShieldCheck size={15} />
              </span>
              <div className="min-w-0">
                <p className="text-[11.5px] font-semibold">Offline-safe queue</p>
                <p className="mt-1 break-words text-[10.5px] leading-relaxed muted">
                  Store, kitchen and cashier actions queue locally and sync when connectivity returns — no lost counts or KOTs.
                </p>
              </div>
            </div>
            <div
              className="mono mt-3 flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[9.5px] uppercase tracking-[0.05em]"
              style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
            >
              <span className="muted">Pending mutations</span>
              <span className="font-semibold" style={{ color: "var(--good)" }}>
                0 queued
              </span>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { alerts } from "@/mocks/data";
import { Card, SectionTitle, Badge, Button } from "@/components/ui";
import { CyberPanel, LiveDot, NeuToggle } from "@/components/effects";
import { PageHead } from "@/components/page-head";

export default function AlertsPage() {
  const [sev, setSev] = useState<"all" | "critical" | "warning" | "info">("all");
  const [resolved, setResolved] = useState<string[]>([]);
  const list = alerts.filter((a) => (sev === "all" || a.sev === sev) && !resolved.includes(a.id));
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Alerts & Anomalies" sub="Expected vs actual · variance · evidence · recommended action" actions={<Button variant="secondary">Detector Settings</Button>} />
      <CyberPanel className="card-shadow flex flex-wrap items-center gap-3 min-w-0 max-w-full overflow-hidden">
        <span className="inline-flex items-center gap-2 text-[13px] font-bold shrink-0"><LiveDot /> Anomaly monitors running</span>
        <span className="mono text-[12px] muted break-all min-w-0">food-cost@2.3 · wastage@1.8 · cash@3.1 · invoice@2.0</span>
        <span className="flex-1" />
        <span className="flex flex-wrap gap-2 min-w-0" role="group" aria-label="Severity filter">
          {(["all", "critical", "warning", "info"] as const).map((s) => (
            <NeuToggle key={s} label={`${s} filter`} pressed={sev === s} onClick={() => setSev(s)}>{s}</NeuToggle>
          ))}
        </span>
      </CyberPanel>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 min-w-0">
        {list.map((a) => (
          <Card key={a.id} className="p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-2 min-w-0 max-w-full">
              <Badge tone={a.sev === "critical" ? "bad" : a.sev === "warning" ? "warn" : "info"}>{a.sev}</Badge>
              <span className="text-[12px] muted mono truncate min-w-0 flex-1">{a.id} · {a.branch} · {a.ago}</span>
            </div>
            <p className="text-[15px] font-bold break-words">{a.title}</p>
            <p className="text-[13px] muted mt-1 break-words">{a.desc}</p>
            <div className="surface-elev card-radius p-3 mt-3 text-[12.5px] min-w-0 break-words">
              <p><b>Expected:</b> system baseline · <b>Actual:</b> observed today · <b>Owner:</b> {a.owner}</p>
              <p className="muted mt-1">{a.evidence} supporting records linked — sales, recipe config, wastage, counts, purchases.</p>
            </div>
            <div className="flex flex-wrap gap-2 mt-3 min-w-0">
              <Button size="sm">Investigate</Button>
              <Button size="sm" variant="secondary">Assign</Button>
              <button onClick={() => setResolved((r) => [...r, a.id])} className="text-[13px] font-semibold muted hover:text-current px-2">Resolve with reason</button>
            </div>
          </Card>
        ))}
      </div>
      {list.length === 0 && <Card className="p-4 sm:p-5"><p className="text-sm font-semibold break-words">All caught up — no {sev} alerts.</p></Card>}
      <Card className="p-4 sm:p-5"><SectionTitle title="How detection works" sub="Transactional system is the truth — detectors flag variance, never accuse" /><p className="text-[13px] muted break-words">Example: paneer expected 10kg, implied actual 13kg → +3kg variance alert with linked evidence and a recommended review, in neutral language.</p></Card>
    </div>
  );
}

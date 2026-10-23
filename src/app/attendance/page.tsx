"use client";

import { useState } from "react";
import { employees } from "@/mocks/data";
import { Card, SectionTitle, Badge, Button, DataTable, Input } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";

export default function AttendancePage() {
  const [q, setQ] = useState("");
  const rows = employees.filter((r) => !q || `${r.name} ${r.role} ${r.shift} ${r.status}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Shifts & Attendance" sub="Scheduled vs actual · late, OT and missed-punch corrections" actions={<><Button variant="secondary" onClick={() => toast("Correction raised", "Missing punch (demo)")}>Correct Punch</Button><Button onClick={() => toast("Attendance marked", "Evening shift (demo)")}>Mark Attendance</Button></>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 stagger">
        {[["Present", "24"], ["Late", "2"], ["Missing OUT", "2"], ["Overtime hrs", "11.5"]].map(([l, v]) => (
          <Card key={l} className="p-4 min-w-0 max-w-full overflow-hidden"><p className="text-[11.5px] font-bold uppercase tracking-[0.06em] muted truncate">{l}</p><p className="display text-[19px] sm:text-[22px] font-extrabold tracking-tight leading-tight mt-1 break-words [overflow-wrap:anywhere]">{v}</p></Card>
        ))}
      </div>
      <Card className="p-4 sm:p-5">
        <SectionTitle title="Today — all shifts" sub="Opening 8a–4p · Peak 11a–8p · Closing 4p–12a" action={<Badge tone="warn">Exceptions only: 4</Badge>} />
        <div className="max-w-[320px] w-full min-w-0 mb-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search attendance…" aria-label="Search attendance" />
        </div>
        <DataTable
          columns={[
            { key: "name", label: "Employee" },
            { key: "role", label: "Role" },
            { key: "shift", label: "Scheduled" },
            { key: "inTime", label: "Actual IN" },
            { key: "late", label: "Late" },
            { key: "status", label: "Status", align: "right", render: (r) => <Badge tone={r.status === "Present" ? "good" : r.status === "Missing OUT" ? "bad" : "neutral"}>{String(r.status)}</Badge> },
          ]}
          rows={rows}
          rowKey={(r) => String(r.name)}
        />
      </Card>
    </div>
  );
}

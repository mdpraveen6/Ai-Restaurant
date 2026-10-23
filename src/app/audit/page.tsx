"use client";

import { useState } from "react";
import { audit } from "@/mocks/data";
import { Card, SectionTitle, Badge, Button, DataTable, Input } from "@/components/ui";
import { Terminal } from "@/components/effects";
import { PageHead } from "@/components/page-head";

export default function AuditPage() {
  const [q, setQ] = useState("");
  const rows = audit.filter((a) => !q || JSON.stringify(a).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Audit Trail" sub="Who · when · old → new · reason — no silent edits" actions={<Button variant="secondary">Export Log</Button>} />
      {/* Terminalism: live tail */}
      <Terminal
        title="audit-tail — immutable event stream"
        rows={[
          { sev: "warn", time: "14:14:02", id: "L-9921", msg: "Bill void B-8837 · cashier · ₹1,560 → void" },
          { sev: "info", time: "13:02:44", id: "L-9920", msg: "PO-118 rate edit · manager · ₹385 → ₹390/kg" },
          { sev: "info", time: "11:48:19", id: "L-9919", msg: "attendance correction · missing IN → 8:12a" },
          { sev: "crit", time: "10:20:07", id: "L-9918", msg: "stock adjustment · milk 46L → 42L · spoilage" },
          { sev: "ok", time: "09:44:31", id: "L-9917", msg: "discount approved · 12% B-8839 · guest complaint" },
        ]}
      />
      <Card className="p-4 sm:p-5">
        <SectionTitle title="Critical events" sub="Bills, stock, attendance, rates, payroll, discounts, voids, approvals" action={<Badge tone="info">Immutable</Badge>} />
        <div className="max-w-[320px] w-full min-w-0 mb-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter events…" aria-label="Filter audit events" />
        </div>
        <DataTable
          columns={[
            { key: "id", label: "Event" },
            { key: "action", label: "Action" },
            { key: "user", label: "User" },
            { key: "time", label: "Time" },
            { key: "change", label: "Change" },
            { key: "reason", label: "Reason" },
          ]}
          rows={rows}
          rowKey={(r) => String(r.id)}
        />
      </Card>
    </div>
  );
}

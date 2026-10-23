"use client";

import { useState } from "react";
import { approvals } from "@/mocks/data";
import { Card, SectionTitle, Badge, Button, DataTable, Input } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";

export default function ApprovalsPage() {
  const [q, setQ] = useState("");
  const rows = approvals.filter((r) => !q || `${r.id} ${r.type} ${r.by} ${r.detail} ${r.priority}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Approvals" sub="Central inbox · permissions enforced · no self-approval" actions={<Button variant="secondary" onClick={() => toast("Policy matrix", "Opened (demo)")}>Policy Matrix</Button>} />
      <Card className="p-4 sm:p-5">
        <SectionTitle title="Pending inbox" sub="7 waiting · oldest 2 days" action={<Badge tone="bad">2 urgent</Badge>} />
        <div className="max-w-[320px] w-full min-w-0 mb-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search approvals…" aria-label="Search approvals" />
        </div>
        <DataTable
          columns={[
            { key: "id", label: "ID" },
            { key: "type", label: "Type" },
            { key: "by", label: "Requester" },
            { key: "detail", label: "Detail" },
            { key: "amount", label: "Amount", align: "right" },
            { key: "priority", label: "Priority", align: "right", render: (r) => <Badge tone={r.priority === "High" ? "bad" : "warn"}>{String(r.priority)}</Badge> },
          ]}
          rows={rows}
          rowKey={(r) => String(r.id)}
        />
        <div className="flex flex-wrap gap-2 mt-4">
          <Button size="sm" onClick={() => toast("Approved", "Selected requests (demo)")}>Approve</Button>
          <Button size="sm" variant="secondary" onClick={() => toast("Returned", "Sent back with note (demo)")}>Return</Button>
          <Button size="sm" variant="danger" onClick={() => toast("Rejected", "Reason recorded (demo)")}>Reject</Button>
        </div>
      </Card>
    </div>
  );
}

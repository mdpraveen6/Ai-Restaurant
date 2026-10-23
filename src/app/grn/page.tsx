"use client";

import { useState } from "react";
import { Card, SectionTitle, Badge, Button, DataTable, Input } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";

const grns = [
  { id: "GRN-342", po: "PO-117", received: "Veg 118kg", shortage: "2kg", quality: "Good", by: "K. More" },
  { id: "GRN-341", po: "PO-116", received: "Rice 100kg, Flour 80kg", shortage: "—", quality: "Good", by: "K. More" },
  { id: "GRN-340", po: "PO-118", received: "Paneer 20kg, Milk 58L", shortage: "2L", quality: "Review", by: "K. More" },
];

export default function GrnPage() {
  const [q, setQ] = useState("");
  const rows = grns.filter((r) => !q || `${r.id} ${r.po} ${r.received} ${r.quality}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Goods Received" sub="Qty, quality, shortage and receiver recorded at inward" actions={<Button onClick={() => toast("GRN opened", "Record inward (demo)")}>New GRN</Button>} />
      <Card className="p-4 sm:p-5">
        <SectionTitle title="Receipts" sub="Each GRN updates inventory on posting" action={<Badge tone="warn">1 quality review</Badge>} />
        <div className="max-w-[320px] w-full min-w-0 mb-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search receipts…" aria-label="Search receipts" />
        </div>
        <DataTable
          columns={[
            { key: "id", label: "GRN" },
            { key: "po", label: "PO" },
            { key: "received", label: "Received" },
            { key: "shortage", label: "Shortage" },
            { key: "quality", label: "Quality", align: "right", render: (r) => <Badge tone={r.quality === "Good" ? "good" : "warn"}>{String(r.quality)}</Badge> },
            { key: "by", label: "Receiver" },
          ]}
          rows={rows}
          rowKey={(r) => String(r.id)}
        />
      </Card>
    </div>
  );
}

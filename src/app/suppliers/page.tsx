"use client";

import { useState } from "react";
import { suppliers } from "@/mocks/data";
import { Card, SectionTitle, Badge, Button, DataTable, Input } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";

export default function SuppliersPage() {
  const [q, setQ] = useState("");
  const rows = suppliers.filter((r) => !q || `${r.name} ${r.items} ${r.status}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Suppliers" sub="Rates, history, payables and price-drift alerts" actions={<Button onClick={() => toast("Supplier form", "Opened (demo)")}>New Supplier</Button>} />
      <Card className="p-4 sm:p-5">
        <SectionTitle title="Supplier directory" sub="4 active · ₹68,600 payable" action={<Badge tone="warn">1 rate review</Badge>} />
        <div className="max-w-[320px] w-full min-w-0 mb-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search suppliers…" aria-label="Search suppliers" />
        </div>
        <DataTable
          columns={[
            { key: "name", label: "Supplier" },
            { key: "items", label: "Supplies" },
            { key: "rate", label: "Current rate" },
            { key: "due", label: "Payable", align: "right" },
            { key: "status", label: "Status", align: "right", render: (r) => <Badge tone={r.status === "OK" ? "good" : "warn"}>{String(r.status)}</Badge> },
          ]}
          rows={rows}
          rowKey={(r) => String(r.name)}
        />
      </Card>
    </div>
  );
}

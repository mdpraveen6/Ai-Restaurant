"use client";

import { useState } from "react";
import { Card, SectionTitle, Badge, Button, DataTable, Input } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";

const pos = [
  { id: "PO-118", supplier: "Sharma Dairy", items: "Paneer 20kg, Milk 60L", amount: "₹18,400", status: "Approved" },
  { id: "PO-117", supplier: "Nashik Veg Mart", items: "Veg 120kg", amount: "₹9,600", status: "Received" },
  { id: "PO-116", supplier: "Grain House", items: "Rice 100kg, Flour 80kg", amount: "₹21,400", status: "Received" },
  { id: "PO-115", supplier: "Shree Oil Depot", items: "Oil 4 tins", amount: "₹10,200", status: "Invoiced" },
];

const STAGES = ["Request", "Approval", "PO", "GRN", "Invoice", "Payable"];

export default function PurchaseOrders() {
  const [q, setQ] = useState("");
  const rows = pos.filter((r) => !q || `${r.id} ${r.supplier} ${r.items} ${r.status}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Purchase Orders" sub="Request → Approval → PO → GRN → Invoice → Payable" actions={<Button onClick={() => toast("Request drafted", "Purchase request (demo)")}>New Request</Button>} />
      <Card className="p-4 sm:p-5">
        <ol className="flex flex-wrap items-center gap-1.5 min-w-0" aria-label="Purchasing workflow">
          {STAGES.map((s, i) => (
            <li key={s} className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold surface">
                <span className="w-5 h-5 rounded-full grid place-items-center text-white text-[10.5px]" style={{ background: "var(--brand-gradient)" }}>{i + 1}</span>{s}
              </span>
              {i < STAGES.length - 1 && <span className="muted font-bold">→</span>}
            </li>
          ))}
        </ol>
      </Card>
      <Card className="p-4 sm:p-5">
        <SectionTitle title="Orders" sub="Approval thresholds enforced" />
        <div className="max-w-[320px] w-full min-w-0 mb-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search orders…" aria-label="Search purchase orders" />
        </div>
        <DataTable
          columns={[
            { key: "id", label: "PO" },
            { key: "supplier", label: "Supplier" },
            { key: "items", label: "Items" },
            { key: "amount", label: "Amount", align: "right" },
            { key: "status", label: "Status", align: "right", render: (r) => <Badge tone={r.status === "Received" || r.status === "Invoiced" ? "good" : "info"}>{String(r.status)}</Badge> },
          ]}
          rows={rows}
          rowKey={(r) => String(r.id)}
        />
      </Card>
    </div>
  );
}

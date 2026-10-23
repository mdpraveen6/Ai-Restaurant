"use client";

import { useState } from "react";
import { Card, SectionTitle, Badge, Button, DataTable, Input } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";

const rows = [
  { role: "Owner", screens: "Everything + approvals + lock", people: "1" },
  { role: "Admin", screens: "Masters, permissions, config", people: "1" },
  { role: "Manager", screens: "Ops, attendance, purchase, close", people: "2" },
  { role: "Cashier", screens: "POS, bills, cash count", people: "4" },
  { role: "Storekeeper", screens: "GRN, counts, adjustments", people: "2" },
  { role: "Kitchen", screens: "KOT, prep, wastage", people: "9" },
  { role: "HR / Payroll", screens: "Leave, payroll draft", people: "1" },
  { role: "Accountant", screens: "Invoices, expenses, exports", people: "1" },
];

export default function UsersPage() {
  const [q, setQ] = useState("");
  const filtered = rows.filter((r) => !q || `${r.role} ${r.screens}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Users & Roles" sub="8 roles · least-privilege screens and actions" actions={<Button onClick={() => toast("Invite sent", "New user (demo)")}>Invite User</Button>} />
      <Card className="p-4 sm:p-5">
        <SectionTitle title="Role matrix" sub="Backend enforces every permission — UI hiding is not security" action={<Badge tone="info">Restaurant-scoped</Badge>} />
        <div className="max-w-[320px] w-full min-w-0 mb-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search roles…" aria-label="Search roles" />
        </div>
        <DataTable
          columns={[
            { key: "role", label: "Role" },
            { key: "screens", label: "Access" },
            { key: "people", label: "People", align: "right" },
          ]}
          rows={filtered}
          rowKey={(r) => String(r.role)}
        />
      </Card>
    </div>
  );
}

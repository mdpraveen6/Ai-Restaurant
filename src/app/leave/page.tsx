"use client";

import { useState } from "react";
import { Card, SectionTitle, Badge, Button, DataTable, Input } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";

const rows = [
  { id: "LV-089", who: "R. Jadhav", type: "Sick", days: "2", balance: "6 left", status: "Pending" },
  { id: "LV-088", who: "P. Desai", type: "Casual", days: "1", balance: "9 left", status: "Approved" },
  { id: "LV-087", who: "N. Kulkarni", type: "Earned", days: "3", balance: "11 left", status: "Approved" },
  { id: "LV-086", who: "V. Pawar", type: "Unpaid", days: "1", balance: "—", status: "Rejected" },
];

export default function LeavePage() {
  const [q, setQ] = useState("");
  const filtered = rows.filter((r) => !q || `${r.id} ${r.who} ${r.type} ${r.status}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Leave Management" sub="Balances linked to attendance and payroll" actions={<Button onClick={() => toast("Request drafted", "Leave request (demo)")}>New Request</Button>} />
      <Card className="p-4 sm:p-5">
        <SectionTitle title="Requests" sub="Approved leave flows into payroll automatically" />
        <div className="max-w-[320px] w-full min-w-0 mb-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search requests…" aria-label="Search leave requests" />
        </div>
        <DataTable
          columns={[
            { key: "id", label: "ID" },
            { key: "who", label: "Employee" },
            { key: "type", label: "Type" },
            { key: "days", label: "Days" },
            { key: "balance", label: "Balance" },
            { key: "status", label: "Status", align: "right", render: (r) => <Badge tone={r.status === "Approved" ? "good" : r.status === "Pending" ? "warn" : "bad"}>{String(r.status)}</Badge> },
          ]}
          rows={filtered}
          rowKey={(r) => String(r.id)}
        />
      </Card>
    </div>
  );
}

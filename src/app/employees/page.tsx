"use client";

import { useState } from "react";
import { employees } from "@/mocks/data";
import { Card, SectionTitle, Badge, Button, DataTable, Input } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";

export default function EmployeesPage() {
  const [q, setQ] = useState("");
  const rows = employees.filter((r) => !q || `${r.name} ${r.role} ${r.status}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Employees" sub="Single authoritative directory · 27 staff · Restaurant 01" actions={<Button onClick={() => toast("Invite sent", "New employee (demo)")}>Add Employee</Button>} />
      <Card className="p-4 sm:p-5">
        <SectionTitle title="Directory" sub="Role, department, shift eligibility and status" action={<span className="flex flex-wrap justify-end gap-1.5 min-w-0 max-w-full"><Badge tone="info">24 present</Badge><Badge tone="warn">3 away</Badge></span>} />
        <div className="max-w-[320px] w-full min-w-0 mb-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search staff…" aria-label="Search employees" />
        </div>
        <DataTable
          columns={[
            { key: "name", label: "Employee" },
            { key: "role", label: "Role" },
            { key: "shift", label: "Shift" },
            { key: "inTime", label: "IN" },
            { key: "late", label: "Late" },
            { key: "status", label: "Status", align: "right", render: (r) => <Badge tone={r.status === "Present" ? "good" : r.status === "On leave" ? "warn" : r.status === "Missing OUT" ? "bad" : "neutral"}>{String(r.status)}</Badge> },
          ]}
          rows={rows}
          rowKey={(r) => String(r.name)}
        />
      </Card>
    </div>
  );
}

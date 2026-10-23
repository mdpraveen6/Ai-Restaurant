"use client";

import { useState } from "react";
import { Card, SectionTitle, Badge, Button, DataTable, Input } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";

const rows = [
  { name: "Suresh Patil", base: "₹38,000", ot: "₹2,400", ded: "₹1,800", net: "₹38,600", status: "Approved" },
  { name: "Ravi Jadhav", base: "₹28,000", ot: "₹3,100", ded: "₹1,200", net: "₹29,900", status: "Approved" },
  { name: "Amit Shinde", base: "₹18,000", ot: "₹900", ded: "₹600", net: "₹18,300", status: "Pending" },
  { name: "Kiran More", base: "₹17,000", ot: "₹1,200", ded: "₹500", net: "₹17,700", status: "Flagged" },
];

export default function PayrollPage() {
  const [q, setQ] = useState("");
  const filtered = rows.filter((r) => !q || `${r.name} ${r.status}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Payroll" sub="Base + OT + incentives − deductions − unpaid leave = payable · Sep 2026" actions={<><Button variant="secondary" onClick={() => toast("Bank sheet exported", "CSV ready (demo)")}>Export Bank Sheet</Button><Button onClick={() => toast("Submitted", "Payroll sent for approval (demo)")}>Submit for Approval</Button></>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 stagger">
        {[["Payable", "₹3.42L"], ["Staff", "27"], ["OT total", "₹28,400"], ["Status", "Pending lock"]].map(([l, v]) => (
          <Card key={l} className="p-4 min-w-0 max-w-full overflow-hidden"><p className="text-[11.5px] font-bold uppercase tracking-[0.06em] muted truncate">{l}</p><p className="display text-[19px] sm:text-[22px] font-extrabold tracking-tight leading-tight mt-1 break-words [overflow-wrap:anywhere]">{v}</p></Card>
        ))}
      </div>
      <Card className="p-4 sm:p-5">
        <SectionTitle title="Salary register" sub="Generated from approved attendance only" action={<Badge tone="warn">1 exception flagged</Badge>} />
        <div className="max-w-[320px] w-full min-w-0 mb-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search payroll…" aria-label="Search payroll" />
        </div>
        <DataTable
          columns={[
            { key: "name", label: "Employee" },
            { key: "base", label: "Base", align: "right" },
            { key: "ot", label: "OT", align: "right" },
            { key: "ded", label: "Deductions", align: "right" },
            { key: "net", label: "Payable", align: "right" },
            { key: "status", label: "Status", align: "right", render: (r) => <Badge tone={r.status === "Approved" ? "good" : r.status === "Flagged" ? "bad" : "warn"}>{String(r.status)}</Badge> },
          ]}
          rows={filtered}
          rowKey={(r) => String(r.name)}
        />
      </Card>
    </div>
  );
}

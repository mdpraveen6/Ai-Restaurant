"use client";

import { Card, SectionTitle, Badge, Button } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { RevenueChart } from "@/components/charts";
import { revenueSeries } from "@/mocks/data";
import { toast } from "@/components/toast";

const reports = ["Daily closing", "Attendance", "Payroll register", "Stock & variance", "Purchase & payables", "Food cost trend", "Delivery settlements", "P&L / contribution"];

export default function ReportsPage() {
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Reports & Analytics" sub="Exportable · branch + date filters · printable layouts" actions={<Button onClick={() => toast("Pack exported", "8 reports · PDF (demo)")}>Export Pack</Button>} />
      <Card className="p-4 sm:p-5"><SectionTitle title="Revenue trend" sub="Last 11 hours vs previous period" action={<Badge tone="good">+12.8%</Badge>} />
        <SectionTitle title="Revenue trend" sub="Last 11 hours vs previous period" action={<Badge tone="good">+12.8%</Badge>} />
        <RevenueChart data={revenueSeries} />
      </Card>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 stagger">
        {reports.map((r) => (
          <Card key={r} className="p-4 min-w-0 max-w-full overflow-hidden">
            <p className="display text-[14px] font-extrabold break-words">{r}</p>
            <p className="text-[12px] muted mt-0.5 break-words">CSV + PDF · audit-stamped</p>
            <Button size="sm" variant="secondary" className="mt-3" onClick={() => toast(`${r} ready`, "Download started (demo)")}>Download</Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

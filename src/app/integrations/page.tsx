"use client";

import { Card, SectionTitle, Badge, Button } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";

const rows = [
  ["POS (API / file import)", "Connected", "good", "Syncs bills, payments, voids"],
  ["Biometric attendance", "Ready", "info", "Device maps to IN/OUT punches"],
  ["UPI / card settlements", "File import", "warn", "Daily CSV pull, auto-match"],
  ["Zomato", "File import", "warn", "Orders + commission + payout"],
  ["Swiggy", "File import", "warn", "Orders + commission + payout"],
  ["WhatsApp / SMS / Email", "Planned", "neutral", "Alerts and payroll slips"],
  ["Barcode / QR scanners", "Ready", "info", "Stock count + GRN inward"],
  ["Accounting export", "Planned", "neutral", "Tally-compatible CSV"],
];

export default function IntegrationsPage() {
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Integrations" sub="Integration-ready · exact wiring depends on available APIs" actions={<Button onClick={() => toast("Connector opened", "Configuration (demo)")}>Configure</Button>} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 stagger">
        {rows.map(([name, status, tone, desc]) => (
          <Card key={name} className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 min-w-0"><p className="display font-extrabold text-[14px] truncate min-w-0 flex-1">{name}</p><Badge tone={tone}>{status}</Badge></div>
            <p className="text-[13px] muted mt-1 break-words">{desc}</p>
            <Button size="sm" variant="ghost" className="mt-2 -ml-2" onClick={() => toast(name, `${status} (demo)`)}>Manage →</Button>
          </Card>
        ))}
      </div>
      <Card className="p-4 sm:p-5"><SectionTitle title="Offline safety" sub="Queued mutations with sync status" /><p className="text-[13px] muted break-words">Store, kitchen and cashier actions queue locally and sync when connectivity returns — no lost counts or KOTs.</p></Card>
    </div>
  );
}

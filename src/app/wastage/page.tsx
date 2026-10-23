"use client";

import { useState } from "react";
import { Card, SectionTitle, Badge, Button, DataTable, Input } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";

const rows = [
  { item: "Tomato 3kg", reason: "Spoiled", by: "Kitchen", time: "2:40p", value: "₹180" },
  { item: "Milk 4L", reason: "Expired", by: "Store", time: "10:20a", value: "₹240" },
  { item: "Naan 6pc", reason: "Overcooked", by: "Tandoor", time: "1:15p", value: "₹150" },
  { item: "Veg trim 2kg", reason: "Trimming", by: "Kitchen", time: "12:05p", value: "₹120" },
];

export default function WastagePage() {
  const [q, setQ] = useState("");
  const filtered = rows.filter((r) => !q || `${r.item} ${r.reason} ${r.by}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Wastage & Stock Counts" sub="Quick-tap logging with reason, person and photo" actions={<Button onClick={() => toast("Wastage logged", "Entry saved (demo)")}>Log Wastage</Button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 stagger">
        {[["Today", "₹690"], ["This week", "₹4,120"], ["Top reason", "Trimming"], ["Stock variance", "₹4,850"]].map(([l, v]) => (
          <Card key={l} className="p-4 min-w-0 max-w-full overflow-hidden"><p className="text-[11.5px] font-bold uppercase tracking-[0.06em] muted truncate">{l}</p><p className="display text-[19px] sm:text-[22px] font-extrabold tracking-tight leading-tight mt-1 break-words [overflow-wrap:anywhere]">{v}</p></Card>
        ))}
      </div>
      <Card className="p-4 sm:p-5">
        <SectionTitle title="Wastage log" sub="Item, qty, reason, person, time" />
        <div className="max-w-[320px] w-full min-w-0 mb-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search wastage…" aria-label="Search wastage" />
        </div>
        <DataTable
          columns={[
            { key: "item", label: "Item" },
            { key: "reason", label: "Reason", render: (r) => <Badge tone="warn">{String(r.reason)}</Badge> },
            { key: "by", label: "Logged by" },
            { key: "time", label: "Time" },
            { key: "value", label: "Value", align: "right" },
          ]}
          rows={filtered}
          rowKey={(r, i) => `${r.item}-${i}`}
        />
      </Card>
    </div>
  );
}

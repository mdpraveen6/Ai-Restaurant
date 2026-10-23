"use client";

import { useState } from "react";
import { inventory } from "@/mocks/data";
import { Card, SectionTitle, Badge, Button, DataTable, Input } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";
import { inr } from "@/lib/format";

const toNum = (v: string) => Number(v.replace(/[^0-9.-]/g, "")) || 0;

export default function InventoryPage() {
  const [q, setQ] = useState("");
  const rows = inventory.filter((r) => !q || `${r.item} ${r.stock} ${r.status}`.toLowerCase().includes(q.toLowerCase()));
  const stockValue = inventory.reduce((s, r) => s + toNum(r.value), 0);
  const lowCount = inventory.filter((r) => r.status === "low").length;
  const criticalCount = inventory.filter((r) => r.status === "critical").length;
  const belowMin = lowCount + criticalCount;
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Inventory" sub="Opening + Received − Consumption − Wastage ± Adjustments = Expected" actions={<><Button variant="secondary" onClick={() => toast("Stock count started", "Dairy section (demo)")}>Stock Count</Button><Button onClick={() => toast("GRN opened", "Receive stock (demo)")}>Receive Stock</Button></>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 stagger">
        {[
          ["Stock value", inr(stockValue)],
          ["Below minimum", `${belowMin} items`],
          ["Expiring ≤7d", "2 batches"],
          ["Variance today", "₹4,850"],
        ].map(([l, v]) => (
          <Card key={l} className="p-4 min-w-0 max-w-full overflow-hidden"><p className="text-[11.5px] font-bold uppercase tracking-[0.06em] muted truncate">{l}</p><p className="display text-[19px] sm:text-[22px] font-extrabold tracking-tight leading-tight mt-1 break-words [overflow-wrap:anywhere]">{v}</p></Card>
        ))}
      </div>
      <Card className="p-4 sm:p-5">
        <SectionTitle title="Ingredients" sub="Search, units, reorder levels and movement history" action={<span className="flex flex-wrap justify-end gap-1.5 min-w-0 max-w-full"><Badge tone={belowMin === 0 ? "good" : "warn"}>{belowMin} below min</Badge>{criticalCount > 0 ? <Badge tone="bad">{criticalCount} critical</Badge> : null}</span>} />
        <div className="max-w-[320px] w-full min-w-0 mb-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ingredients…" aria-label="Search ingredients" />
        </div>
        <DataTable
          columns={[
            { key: "item", label: "Ingredient" },
            { key: "stock", label: "Current" },
            { key: "min", label: "Minimum" },
            { key: "value", label: "Value", align: "right" },
            { key: "status", label: "Status", align: "right", render: (r) => <Badge tone={String(r.status)}>{String(r.status) === "ok" ? "Healthy" : String(r.status) === "low" ? "Low stock" : "Critical"}</Badge> },
          ]}
          rows={rows}
          rowKey={(r) => String(r.item)}
        />
        <p className="text-[12.5px] muted mt-3 break-words">Stock value = sum of row values ({inr(stockValue)}) · {lowCount} low + {criticalCount} critical = {belowMin} below minimum. Low: Tomato, Cooking Oil · Critical: Cheese Slice.</p>
      </Card>
    </div>
  );
}

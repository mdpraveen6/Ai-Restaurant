"use client";

import { useState } from "react";
import { Card, SectionTitle, Badge, Button, DataTable, Input } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";

const recipes = [
  { dish: "Paneer Lababdar", cost: "₹86", target: "30%", actual: "32.1%", status: "Review" },
  { dish: "Veg Biryani", cost: "₹64", target: "28%", actual: "27.4%", status: "Healthy" },
  { dish: "Masala Dosa", cost: "₹38", target: "26%", actual: "25.1%", status: "Healthy" },
  { dish: "Paneer Tikka", cost: "₹92", target: "30%", actual: "33.8%", status: "Review" },
  { dish: "Dal Fry + Jeera Rice", cost: "₹52", target: "27%", actual: "26.8%", status: "Healthy" },
];

export default function RecipesPage() {
  const [q, setQ] = useState("");
  const rows = recipes.filter((r) => !q || `${r.dish} ${r.status}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Ingredients & Recipes" sub="POS sales × standard quantity = theoretical consumption" actions={<Button onClick={() => toast("Recipe editor", "Opened (demo)")}>New Recipe</Button>} />
      <Card className="p-4 sm:p-5">
        <SectionTitle title="Recipe cards" sub="Standard qty, yield factor, portion guidance and live cost" action={<Badge tone="warn">2 drifting</Badge>} />
        <div className="max-w-[320px] w-full min-w-0 mb-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dishes…" aria-label="Search recipes" />
        </div>
        <DataTable
          columns={[
            { key: "dish", label: "Dish" },
            { key: "cost", label: "Recipe cost", align: "right" },
            { key: "target", label: "Target", align: "right" },
            { key: "actual", label: "Actual", align: "right" },
            { key: "status", label: "Status", align: "right", render: (r) => <Badge tone={r.status === "Healthy" ? "good" : "warn"}>{String(r.status)}</Badge> },
          ]}
          rows={rows}
          rowKey={(r) => String(r.dish)}
        />
        <p className="text-[12.5px] muted mt-3 break-words">Example: 100 portions × standard paneer qty = expected paneer consumption, compared against actual stock movement.</p>
      </Card>
    </div>
  );
}

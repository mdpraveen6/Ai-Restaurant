"use client";

import { Card, SectionTitle, Button } from "@/components/ui";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";

const groups: [string, [string, string][]][] = [
  ["Shifts", [["Opening / Prep", "08:00–16:00"], ["Main / Peak", "11:00–20:00"], ["Closing", "16:00–00:00"], ["Management overlap", "11:00–23:00"]]],
  ["Approval limits", [["Discount above", "Manager / Owner"], ["Stock adjustment", "Manager"], ["New supplier", "Owner"], ["Purchase above ₹10,000", "Owner"], ["Payroll lock", "Owner"]]],
  ["Thresholds", [["Food cost target", "30%"], ["Labour cost target", "20%"], ["Cash variance flag", "> ₹500"], ["Wastage flag", "> 1.5× baseline"]]],
];

export default function SettingsPage() {
  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="Settings" sub="Shifts, limits, recipes, roles, thresholds — no code changes" actions={<Button onClick={() => toast("Settings saved", "Applied to Restaurant 01 (demo)")}>Save Changes</Button>} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 stagger">
        {groups.map(([title, items]) => (
          <Card key={title} className="p-4 sm:p-5">
            <SectionTitle title={title} />
            <ul className="space-y-2.5 min-w-0">
              {items.map(([l, v]) => (
                <li key={l} className="flex items-center justify-between gap-2 text-[13.5px] min-w-0">
                  <span className="muted truncate min-w-0 flex-1">{l}</span>
                  <span className="font-bold text-right shrink-0 whitespace-nowrap tabular-nums">{v}</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}

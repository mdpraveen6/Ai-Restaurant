"use client";

import { useState } from "react";
import { Banknote, CreditCard, Smartphone, Globe, ReceiptText } from "lucide-react";
import { bills } from "@/mocks/data";
import { Card, SectionTitle, Badge, Button, Input } from "@/components/ui";
import { NeuToggle, LiveDot } from "@/components/effects";
import { PageHead } from "@/components/page-head";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

const CHANNELS = ["All", "Dine-in", "Takeaway", "Zomato", "Swiggy"] as const;

const PAY_ICON: Record<string, React.ReactNode> = {
  UPI: <Smartphone size={13} />,
  Cash: <Banknote size={13} />,
  Card: <CreditCard size={13} />,
  Online: <Globe size={13} />,
};

export default function PosPage() {
  const [q, setQ] = useState("");
  const [channel, setChannel] = useState<(typeof CHANNELS)[number]>("All");
  const rows = bills.filter(
    (r) =>
      (channel === "All" || r.channel === channel) &&
      (!q || `${r.id} ${r.table} ${r.channel} ${r.pay} ${r.status} ${r.total}`.toLowerCase().includes(q.toLowerCase()))
  );
  const gross = rows.filter((r) => r.status !== "Void").reduce((s, r) => s + Number(r.total.replace(/[^0-9]/g, "")), 0);

  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      <PageHead title="POS & Sales" sub="Today's bills across dine-in, takeaway and delivery" actions={<><Button variant="secondary" onClick={() => toast("POS import queued", "Pulling today's bills (demo)")}>Import POS</Button><Button onClick={() => toast("New bill opened", "Table select (demo)")}>New Bill</Button></>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 stagger">
        {[["Gross sales", "₹1,28,450"], ["Bills", "342"], ["Voids / refunds", "4 · ₹4,120"], ["Discounts", "₹3,860"]].map(([l, v]) => (
          <Card key={l} className="p-4 min-w-0"><p className="text-[11.5px] font-bold uppercase tracking-[0.06em] muted truncate">{l}</p><p className="display text-[19px] sm:text-[22px] font-extrabold tracking-tight leading-tight mt-1 break-words [overflow-wrap:anywhere]">{v}</p></Card>
        ))}
      </div>

      <Card className="p-0 overflow-hidden min-w-0 max-w-full">
        <div className="px-5 pt-5 pb-4 border-b min-w-0" style={{ borderColor: "var(--border)" }}>
          <SectionTitle title="Bills" sub="User, timestamp, channel, payment, discount and void state preserved" action={<Badge tone="good"><LiveDot />&nbsp;POS synced 9:42p</Badge>} />
          <div className="flex flex-wrap items-center gap-2">
            <div className="max-w-[300px] flex-1 min-w-[180px]">
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search bills…" aria-label="Search bills" />
            </div>
            <span className="flex flex-wrap gap-1.5" role="group" aria-label="Channel filter">
              {CHANNELS.map((c) => (
                <NeuToggle key={c} label={`${c} channel`} pressed={channel === c} onClick={() => setChannel(c)}>{c}</NeuToggle>
              ))}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto scroll-thin max-w-full" role="region" aria-label="Bills table" tabIndex={0}>
          <table className="w-full text-sm min-w-[620px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-[0.07em] muted border-b" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
                {["Bill", "Table / Order", "Channel", "Payment", "Total", "Status"].map((h, i) => (
                  <th key={h} scope="col" className={cn("py-3 px-4 font-bold whitespace-nowrap", i >= 4 && "text-right")}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border)" } as React.CSSProperties}>
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-black/[0.025] dark:hover:bg-white/[0.04] transition-colors bg-[var(--card)]">
                  <td className="py-3 px-4"><span className="mono font-bold text-[13px]">{r.id}</span></td>
                  <td className="py-3 px-4 font-semibold">{r.table}</td>
                  <td className="py-3 px-4"><Badge tone="neutral">{r.channel}</Badge></td>
                  <td className="py-3 px-4"><span className="inline-flex items-center gap-1.5 muted font-semibold text-[13px] whitespace-nowrap">{PAY_ICON[r.pay] ?? <ReceiptText size={13} />}{r.pay}</span></td>
                  <td className="py-3 px-4 text-right"><span className="mono font-extrabold">{r.total}</span></td>
                  <td className="py-3 px-4 text-right"><Badge tone={r.status === "Paid" ? "good" : r.status === "Void" ? "bad" : "warn"}>{r.status}</Badge></td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={6} className="py-10 text-center muted text-sm">No bills match — try another channel or search.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-2 px-5 py-3.5 border-t text-[13px] min-w-0" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>
          <span className="muted font-semibold shrink-0">{rows.length} bills shown</span>
          <span className="ml-auto font-extrabold min-w-0 break-words text-right">Collectable total <span className="mono tabular-nums">₹{gross.toLocaleString("en-IN")}</span></span>
        </div>
      </Card>
    </div>
  );
}

"use client";

import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, LineChart, Line,
} from "recharts";

const tooltipStyle = {
  background: "var(--card-elev)",
  border: "1px solid var(--border)",
  borderRadius: 10,
  fontSize: 12,
} as const;

export function RevenueChart({ data }: { data: { t: string; today: number; prev: number }[] }) {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <XAxis dataKey="t" tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v, name) => [`₹${Number(v ?? 0).toLocaleString("en-IN")}`, name === "today" ? "Today" : "Previous"]} />
          <Area type="monotone" dataKey="prev" stroke="var(--muted)" strokeDasharray="5 4" fill="transparent" strokeWidth={1.5} name="prev" />
          <Area type="monotone" dataKey="today" stroke="var(--brand)" fill="var(--brand)" fillOpacity={0.14} strokeWidth={2.5} name="today" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

const PIE_COLORS = ["#4F46E5", "#0D9488", "#F59E0B", "#EC4899"];

export function ChannelDonut({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div className="h-[220px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={84} paddingAngle={3} strokeWidth={0}>
            {data.map((_, i) => (
              <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} formatter={(v, name) => [`₹${Number(v ?? 0).toLocaleString("en-IN")}`, name]} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Spark({ data, tone }: { data: number[]; tone: string }) {
  const color = tone === "bad" ? "#DC2626" : tone === "warn" ? "#D97706" : "#0D9488";
  const pts = data.map((v, i) => ({ i, v }));
  return (
    <div className="h-[44px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={pts} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
          <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

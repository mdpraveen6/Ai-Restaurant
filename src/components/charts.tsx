"use client";

import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line,
} from "recharts";

const tooltipStyle = {
  background: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: 10,
  fontSize: 11.5,
  fontFamily: "Inter, ui-sans-serif, system-ui",
  boxShadow: "var(--shadow-pop)",
  padding: "8px 12px",
  color: "var(--text)",
} as const;

export const CHANNEL_COLORS = ["#4f46e5", "#0d9488", "#d97706", "#db2777"];

export function RevenueChart({ data }: { data: { t: string; today: number; prev: number }[] }) {
  return (
    <div className="h-[272px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 6, left: -14, bottom: 0 }}>
          <defs>
            <linearGradient id="revenue-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--brand)" stopOpacity={0.16} />
              <stop offset="100%" stopColor="var(--brand)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="previous-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--faint)" stopOpacity={0.06} />
              <stop offset="100%" stopColor="var(--faint)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
          <XAxis dataKey="t" tick={{ fontSize: 10.5, fill: "var(--muted)", fontFamily: "Inter" }} axisLine={false} tickLine={false} tickMargin={10} />
          <YAxis width={52} tick={{ fontSize: 10.5, fill: "var(--muted)", fontFamily: "Inter" }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`} />
          <Tooltip
            contentStyle={tooltipStyle}
            cursor={{ stroke: "var(--border-strong)", strokeWidth: 1 }}
            formatter={(v, name) => [`₹${Number(v ?? 0).toLocaleString("en-IN")}`, name === "today" ? "Today" : "Previous"]}
          />
          <Area type="monotone" dataKey="prev" stroke="var(--faint)" strokeDasharray="4 4" fill="url(#previous-gradient)" strokeWidth={1.25} name="prev" dot={false} />
          <Area type="monotone" dataKey="today" stroke="var(--brand)" fill="url(#revenue-gradient)" strokeWidth={2} name="today" dot={false} activeDot={{ r: 3.5, fill: "var(--brand)", stroke: "var(--card)", strokeWidth: 2 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ChannelDonut({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div className="h-[196px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={57}
            outerRadius={82}
            paddingAngle={3}
            cornerRadius={4}
            strokeWidth={0}
            startAngle={90}
            endAngle={-270}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={CHANNEL_COLORS[i % CHANNEL_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} formatter={(v, name) => [`₹${Number(v ?? 0).toLocaleString("en-IN")}`, name]} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Spark({ data, tone, color }: { data: number[]; tone: string; color?: string }) {
  const strokeColor = color ?? (tone === "bad" ? "#e11d48" : tone === "warn" ? "#d97706" : "#0d9488");
  const pts = data.map((v, i) => ({ i, v }));
  return (
    <div className="h-[38px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={pts} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
          <Line type="monotone" dataKey="v" stroke={strokeColor} strokeWidth={1.5} dot={false} activeDot={{ r: 3, fill: strokeColor, stroke: "var(--card)", strokeWidth: 1.5 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

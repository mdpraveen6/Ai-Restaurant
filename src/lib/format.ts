export const inr = (n: number, decimals = 0) =>
  "₹" +
  n.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

export const num = (n: number) => n.toLocaleString("en-IN");

export const pct = (n: number, decimals = 1) => `${n.toFixed(decimals)}%`;

export const timeAgo = (iso: string) => {
  const mins = Math.max(
    1,
    Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  );
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
};

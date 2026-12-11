"use client";

import { useState } from "react";
import {
  Banknote, CreditCard, Smartphone, Globe, ReceiptText, IndianRupee,
  RotateCcw, BadgePercent, Search, Armchair, ShoppingBag, Bike,
  ArrowUpRight, ArrowDownRight, CheckCircle2, X, LayoutGrid,
  Plus, Minus, Trash2, CookingPot, Flame, CupSoda, IceCreamBowl,
  Utensils, Wheat, Soup, ScanLine, Download, Send,
} from "lucide-react";
import { bills } from "@/mocks/data";
import { Input } from "@/components/ui";
import { LiveDot } from "@/components/effects";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

const EMERALD = "#0f9d76";
const EMERALD_DEEP = "#047857";
const AMBER = "#d97706";

const inr = (value: number) => `₹${value.toLocaleString("en-IN")}`;

const CHANNELS = ["All", "Dine-in", "Takeaway", "Zomato", "Swiggy"] as const;
type Channel = (typeof CHANNELS)[number];

const SERVICE_CHANNELS = ["Dine-in", "Takeaway", "Zomato", "Swiggy"] as const;
type ServiceChannel = (typeof SERVICE_CHANNELS)[number];

const CHANNEL_META: Record<string, { icon: React.ReactNode; tint: string }> = {
  "Dine-in": { icon: <Armchair size={14} />, tint: "var(--kpi-indigo)" },
  "Takeaway": { icon: <ShoppingBag size={14} />, tint: "var(--kpi-teal)" },
  "Zomato": { icon: <Bike size={14} />, tint: "var(--kpi-rose)" },
  "Swiggy": { icon: <Bike size={14} />, tint: "var(--kpi-orange)" },
};

const PAY_ICON: Record<string, React.ReactNode> = {
  UPI: <Smartphone size={13} />,
  Cash: <Banknote size={13} />,
  Card: <CreditCard size={13} />,
  Online: <Globe size={13} />,
};

const PAY_METHODS = ["UPI", "Cash", "Card", "Online"] as const;
type PayMethod = (typeof PAY_METHODS)[number];

const POS_STATS = [
  {
    label: "Gross sales",
    value: "₹1,28,450",
    delta: "+8.2%",
    trend: "up",
    tone: "good",
    icon: <IndianRupee size={16} />,
  },
  {
    label: "Bills today",
    value: "342",
    delta: "+24",
    trend: "up",
    tone: "good",
    icon: <ReceiptText size={16} />,
  },
  {
    label: "Voids / refunds",
    value: "4 · ₹4,120",
    delta: "−0.4%",
    trend: "down",
    tone: "bad",
    icon: <RotateCcw size={16} />,
  },
  {
    label: "Discounts",
    value: "₹3,860",
    delta: "+₹320",
    trend: "up",
    tone: "warn",
    icon: <BadgePercent size={16} />,
  },
];

const CHANNEL_COUNTS: Record<string, number> = CHANNELS.reduce<Record<string, number>>((acc, c) => {
  acc[c] = c === "All" ? bills.length : bills.filter((b) => b.channel === c).length;
  return acc;
}, {});

type MenuCategory = "Starters" | "Tandoor" | "Mains" | "Breads" | "Rice" | "South" | "Drinks" | "Desserts";

type MenuItem = {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  cost: number;
  station: string;
  veg: boolean;
};

const CATEGORY_OPTIONS: { id: "All" | MenuCategory; label: string; icon: React.ReactNode }[] = [
  { id: "All", label: "All", icon: <LayoutGrid size={16} /> },
  { id: "Starters", label: "Starters", icon: <Soup size={16} /> },
  { id: "Tandoor", label: "Tandoor", icon: <Flame size={16} /> },
  { id: "Mains", label: "Mains", icon: <CookingPot size={16} /> },
  { id: "Breads", label: "Breads", icon: <Wheat size={16} /> },
  { id: "Rice", label: "Rice", icon: <Utensils size={16} /> },
  { id: "South", label: "South", icon: <Utensils size={16} /> },
  { id: "Drinks", label: "Drinks", icon: <CupSoda size={16} /> },
  { id: "Desserts", label: "Desserts", icon: <IceCreamBowl size={16} /> },
];

const MENU: MenuItem[] = [
  { id: "M-01", name: "Paneer Tikka", category: "Tandoor", price: 320, cost: 108, station: "Tandoor", veg: true },
  { id: "M-02", name: "Murgh Malai Tikka", category: "Tandoor", price: 380, cost: 148, station: "Tandoor", veg: false },
  { id: "M-03", name: "Tandoori Mushroom", category: "Tandoor", price: 300, cost: 82, station: "Tandoor", veg: true },
  { id: "M-04", name: "Hara Bhara Kebab", category: "Starters", price: 260, cost: 72, station: "Tandoor", veg: true },
  { id: "M-05", name: "Veg Manchow Soup", category: "Starters", price: 180, cost: 42, station: "Main", veg: true },
  { id: "M-06", name: "Crispy Corn", category: "Starters", price: 220, cost: 58, station: "Main", veg: true },
  { id: "M-07", name: "Chilli Paneer", category: "Starters", price: 280, cost: 84, station: "Main", veg: true },
  { id: "M-08", name: "Paneer Lababdar", category: "Mains", price: 360, cost: 126, station: "Main", veg: true },
  { id: "M-09", name: "Dal Fry", category: "Mains", price: 240, cost: 62, station: "Main", veg: true },
  { id: "M-10", name: "Dal Makhani", category: "Mains", price: 280, cost: 78, station: "Main", veg: true },
  { id: "M-11", name: "Kadhai Veg", category: "Mains", price: 300, cost: 96, station: "Main", veg: true },
  { id: "M-12", name: "Butter Chicken", category: "Mains", price: 400, cost: 164, station: "Main", veg: false },
  { id: "M-13", name: "Butter Naan", category: "Breads", price: 60, cost: 14, station: "Tandoor", veg: true },
  { id: "M-14", name: "Garlic Naan", category: "Breads", price: 80, cost: 20, station: "Tandoor", veg: true },
  { id: "M-15", name: "Laccha Paratha", category: "Breads", price: 70, cost: 18, station: "Tandoor", veg: true },
  { id: "M-16", name: "Tandoori Roti", category: "Breads", price: 35, cost: 8, station: "Tandoor", veg: true },
  { id: "M-17", name: "Veg Biryani", category: "Rice", price: 310, cost: 96, station: "Main", veg: true },
  { id: "M-18", name: "Chicken Biryani", category: "Rice", price: 380, cost: 156, station: "Main", veg: false },
  { id: "M-19", name: "Jeera Rice", category: "Rice", price: 180, cost: 42, station: "Main", veg: true },
  { id: "M-20", name: "Raita", category: "Rice", price: 90, cost: 24, station: "Main", veg: true },
  { id: "M-21", name: "Masala Dosa", category: "South", price: 180, cost: 48, station: "South", veg: true },
  { id: "M-22", name: "Mysore Dosa", category: "South", price: 200, cost: 56, station: "South", veg: true },
  { id: "M-23", name: "Idli Sambar", category: "South", price: 140, cost: 36, station: "South", veg: true },
  { id: "M-24", name: "Fresh Lime Soda", category: "Drinks", price: 120, cost: 28, station: "Bar", veg: true },
  { id: "M-25", name: "Masala Chai", category: "Drinks", price: 60, cost: 12, station: "Bar", veg: true },
  { id: "M-26", name: "Sweet Lassi", category: "Drinks", price: 140, cost: 38, station: "Bar", veg: true },
  { id: "M-27", name: "Filter Coffee", category: "Drinks", price: 90, cost: 22, station: "Bar", veg: true },
  { id: "M-28", name: "Gulab Jamun", category: "Desserts", price: 140, cost: 36, station: "Main", veg: true },
  { id: "M-29", name: "Rasmalai", category: "Desserts", price: 160, cost: 44, station: "Main", veg: true },
  { id: "M-30", name: "Kulfi Falooda", category: "Desserts", price: 180, cost: 52, station: "Main", veg: true },
];

const MENU_BY_ID: Record<string, MenuItem> = Object.fromEntries(MENU.map((item) => [item.id, item]));

type CartLine = { itemId: string; qty: number };

const SEED_CART: CartLine[] = [
  { itemId: "M-01", qty: 2 },
  { itemId: "M-09", qty: 1 },
  { itemId: "M-13", qty: 4 },
];

const TABLES = ["T-04", "T-09", "T-12", "T-14", "Parcel", "S-118"];

const marginOf = (item: MenuItem) => Math.round(((item.price - item.cost) / item.price) * 100);

export default function PosPage() {
  const [category, setCategory] = useState<"All" | MenuCategory>("All");
  const [menuQ, setMenuQ] = useState("");
  const [cart, setCart] = useState<CartLine[]>(SEED_CART);
  const [table, setTable] = useState("T-12");
  const [service, setService] = useState<ServiceChannel>("Dine-in");
  const [discount, setDiscount] = useState(false);
  const [pay, setPay] = useState<PayMethod>("UPI");
  const [tab, setTab] = useState<"ticket" | "shift">("ticket");
  const [draftNo, setDraftNo] = useState(413);
  const [billQ, setBillQ] = useState("");
  const [channel, setChannel] = useState<Channel>("All");

  const menuItems = MENU.filter(
    (item) =>
      (category === "All" || item.category === category) &&
      (!menuQ || `${item.name} ${item.category} ${item.station}`.toLowerCase().includes(menuQ.toLowerCase()))
  );

  const qtyByItem: Record<string, number> = {};
  for (const line of cart) qtyByItem[line.itemId] = line.qty;

  const subtotal = cart.reduce((sum, line) => sum + MENU_BY_ID[line.itemId].price * line.qty, 0);
  const discountValue = discount ? Math.round(subtotal * 0.1) : 0;
  const taxable = subtotal - discountValue;
  const tax = Math.round(taxable * 0.05);
  const total = taxable + tax;
  const cartCount = cart.reduce((sum, line) => sum + line.qty, 0);

  const rows = bills.filter(
    (r) =>
      (channel === "All" || r.channel === channel) &&
      (!billQ || `${r.id} ${r.table} ${r.channel} ${r.pay} ${r.status} ${r.total}`.toLowerCase().includes(billQ.toLowerCase()))
  );
  const paidRows = rows.filter((r) => r.status !== "Void");
  const gross = paidRows.reduce((s, r) => s + Number(r.total.replace(/[^0-9]/g, "")), 0);
  const avg = paidRows.length ? Math.round(gross / paidRows.length) : 0;
  const settling = rows.filter((r) => r.status === "Settling").length;

  const addItem = (id: string) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.itemId === id);
      if (existing) return prev.map((line) => (line.itemId === id ? { ...line, qty: line.qty + 1 } : line));
      return [...prev, { itemId: id, qty: 1 }];
    });
  };

  const changeQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev.flatMap((line) => {
        if (line.itemId !== id) return [line];
        const qty = line.qty + delta;
        return qty <= 0 ? [] : [{ ...line, qty }];
      })
    );
  };

  const removeLine = (id: string) => setCart((prev) => prev.filter((line) => line.itemId !== id));

  const resetTicket = () => {
    setCart([]);
    setDiscount(false);
    setPay("UPI");
    setDraftNo((n) => n + 1);
  };

  const sendKot = () => {
    if (cart.length === 0) {
      toast("Ticket is empty", "Add a dish before firing the KOT.", "error");
      return;
    }
    const stations = Array.from(new Set(cart.map((line) => MENU_BY_ID[line.itemId].station)));
    toast(`KOT-${draftNo} fired to kitchen`, `${stations.join(" · ")} · ${cartCount} items (demo)`, "success");
  };

  const charge = () => {
    if (cart.length === 0) {
      toast("Nothing to charge", "Add a dish to start this bill.", "error");
      return;
    }
    toast(`${inr(total)} collected · ${pay}`, `${table} · ${service} · Bill B-8842 (demo)`, "success");
    setCart([]);
    setDiscount(false);
    setDraftNo((n) => n + 1);
  };

  return (
    <div className="fade-up min-w-0 max-w-full">
      <section
        className="overflow-hidden rounded-2xl border"
        style={{ borderColor: "var(--border)", background: "var(--card)", boxShadow: "var(--shadow-pop)" }}
        aria-label="Service terminal"
      >
        {/* Terminal header */}
        <header className="relative isolate overflow-hidden">
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(620px 230px at 8% -30%, rgba(16, 185, 129, 0.34), transparent 64%), radial-gradient(520px 220px at 92% 140%, rgba(245, 158, 11, 0.2), transparent 62%), linear-gradient(118deg, #061a14 0%, #0a2a20 54%, #0f3a2a 100%)",
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.09) 1px, transparent 1px)",
              backgroundSize: "34px 34px",
              maskImage: "radial-gradient(640px 220px at 18% 0%, black, transparent 78%)",
              WebkitMaskImage: "radial-gradient(640px 220px at 18% 0%, black, transparent 78%)",
            }}
          />
          <div className="relative flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                style={{
                  background: "linear-gradient(150deg, rgba(52, 211, 153, 0.26), rgba(16, 185, 129, 0.1))",
                  border: "1px solid rgba(110, 231, 183, 0.32)",
                  color: "#a7f3d0",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.14), 0 10px 24px -14px rgba(16,185,129,0.8)",
                }}
              >
                <ScanLine size={19} strokeWidth={2.1} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.24em]" style={{ color: "rgba(167, 243, 208, 0.66)" }}>
                    Service terminal · 02
                  </p>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em]"
                    style={{ background: "rgba(16, 185, 129, 0.16)", border: "1px solid rgba(110, 231, 183, 0.28)", color: "#a7f3d0" }}
                  >
                    <LiveDot /> Live
                  </span>
                </div>
                <h1 className="display mt-0.5 truncate text-[19px] font-bold tracking-tight text-white sm:text-[21px]">
                  Counter two · Dinner
                </h1>
                <p className="mt-0.5 truncate text-[10px] font-medium" style={{ color: "rgba(209, 250, 229, 0.58)" }}>
                  Cashier Alex K. · 9:42p · shift open
                </p>
              </div>
            </div>

            <div className="order-last grid w-full min-w-0 flex-none basis-full grid-cols-2 gap-1.5 sm:grid-cols-4 xl:order-none xl:w-auto xl:basis-auto xl:flex-1 xl:max-w-[560px]">
              {POS_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="min-w-0 rounded-lg px-2.5 py-1.5"
                  style={{ background: "rgba(255,255,255,0.055)", border: "1px solid rgba(255,255,255,0.09)" }}
                >
                  <p className="truncate text-[8px] font-semibold uppercase tracking-[0.1em]" style={{ color: "rgba(209, 250, 229, 0.55)" }}>
                    {stat.label}
                  </p>
                  <div className="mt-0.5 flex items-baseline justify-between gap-1">
                    <p className="mono truncate text-[12px] font-bold tabular-nums text-white">{stat.value}</p>
                    <span
                      className="inline-flex shrink-0 items-center text-[8.5px] font-bold tabular-nums"
                      style={{ color: stat.trend === "down" ? "#fda4af" : "#6ee7b7" }}
                    >
                      {stat.trend === "down" ? <ArrowDownRight size={9} /> : <ArrowUpRight size={9} />}
                      {stat.delta}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              <button
                onClick={() => toast("POS import queued", "Pulling today's bills (demo)")}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold transition-colors hover:bg-white/15"
                style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", color: "#d1fae5" }}
              >
                <Download size={13} /> <span className="hidden sm:inline">Import POS</span>
              </button>
              <button
                onClick={() => {
                  resetTicket();
                  toast("New bill opened", "Blank ticket on counter two (demo)", "success");
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[11px] font-bold transition-all hover:brightness-105 active:translate-y-px"
                style={{ background: "linear-gradient(135deg, #fbbf24, #f59e0b)", color: "#231607", boxShadow: "0 8px 18px -10px rgba(245,158,11,0.8)" }}
              >
                <Plus size={13} strokeWidth={2.6} /> New bill
              </button>
            </div>
          </div>
        </header>

        {/* Terminal body */}
        <div className="grid min-h-0 min-w-0 grid-cols-1 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_370px] xl:h-[calc(100dvh-15rem)] xl:min-h-[580px] xl:grid-cols-[88px_minmax(0,1fr)_392px] xl:overflow-hidden">
          {/* Category rail */}
          <aside
            aria-label="Menu categories"
            className="flex min-h-0 shrink-0 gap-1 overflow-x-auto border-b p-2 scroll-thin md:col-span-2 xl:col-span-1 xl:flex-col xl:overflow-y-auto xl:border-b-0 xl:border-r xl:p-2"
            style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}
          >
            <p className="hidden px-1 pb-1 pt-0.5 text-[8px] font-bold uppercase tracking-[0.18em] muted xl:block">
              Menu
            </p>
            {CATEGORY_OPTIONS.map((option) => {
              const active = category === option.id;
              const count = option.id === "All" ? MENU.length : MENU.filter((item) => item.category === option.id).length;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${option.label} category, ${count} items`}
                  onClick={() => setCategory(option.id)}
                  className={cn(
                    "group flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold transition-all duration-150 active:scale-[0.98] xl:w-full xl:flex-col xl:gap-0.5 xl:px-1 xl:py-1.5",
                    active ? "text-white" : "text-[var(--muted)] hover:bg-[var(--card)] hover:text-[var(--text)]"
                  )}
                  style={
                    active
                      ? {
                          background: `linear-gradient(155deg, ${EMERALD} 0%, ${EMERALD_DEEP} 100%)`,
                          boxShadow: "0 6px 14px -8px rgba(6, 95, 70, 0.7), inset 0 1px 0 rgba(255,255,255,0.18)",
                        }
                      : { border: "1px solid transparent" }
                  }
                >
                  <span className="shrink-0">{option.icon}</span>
                  <span className="whitespace-nowrap leading-tight xl:text-center xl:text-[9px]">{option.label}</span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-[8px] font-bold tabular-nums leading-4 xl:mt-0.5 xl:leading-3 xl:text-[7.5px]",
                      active ? "bg-white/20 text-white" : "border text-[var(--faint)]"
                    )}
                    style={active ? undefined : { borderColor: "var(--border)", background: "var(--card)" }}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Menu grid */}
          <section aria-label="Menu items" className="flex min-h-0 min-w-0 flex-col border-b md:border-b-0" style={{ borderColor: "var(--border)" }}>
            <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2.5 sm:px-4" style={{ borderColor: "var(--border)" }}>
              <div className="flex min-w-0 items-center gap-2">
                <span className="display text-[11px] font-bold uppercase tracking-[0.14em]">Menu</span>
                <span className="hidden text-[10px] muted sm:inline">
                  {menuItems.length} items · {category === "All" ? "all stations" : category}
                </span>
              </div>
              <div className="relative ml-auto w-full sm:w-[250px]">
                <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 muted" />
                <input
                  value={menuQ}
                  onChange={(e) => setMenuQ(e.target.value)}
                  placeholder="Find a dish or station…"
                  aria-label="Search menu"
                  className="h-8 w-full rounded-lg pl-7.5 pr-7 text-[11.5px] outline-none transition-all placeholder:text-[var(--faint)] focus:ring-2 focus:ring-[var(--ring)]"
                  style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--text)" }}
                />
                {menuQ ? (
                  <button
                    type="button"
                    onClick={() => setMenuQ("")}
                    aria-label="Clear menu search"
                    className="absolute right-1.5 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-md muted hover:bg-[var(--card)] hover:text-[var(--text)]"
                  >
                    <X size={11} />
                  </button>
                ) : null}
              </div>
            </div>

            <div className="max-h-[58vh] min-h-0 flex-1 overflow-y-auto p-2.5 scroll-thin sm:p-3 md:max-h-none">
              {menuItems.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {menuItems.map((item) => {
                    const qty = qtyByItem[item.id] ?? 0;
                    const margin = marginOf(item);
                    const lowMargin = margin < 65;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => addItem(item.id)}
                        aria-label={`Add ${item.name} for ${inr(item.price)}`}
                        className="group relative flex min-h-[100px] min-w-0 flex-col items-start justify-between gap-2 overflow-hidden rounded-xl border p-2.5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[var(--shadow-pop)] active:translate-y-0 active:scale-[0.99]"
                        style={{
                          borderColor: qty > 0 ? `color-mix(in srgb, ${EMERALD} 45%, var(--border))` : "var(--border)",
                          background:
                            qty > 0
                              ? `linear-gradient(155deg, color-mix(in srgb, ${EMERALD} 8%, var(--card)), var(--card))`
                              : `linear-gradient(155deg, color-mix(in srgb, ${EMERALD} 3%, var(--card)), var(--card))`,
                          boxShadow: qty > 0 ? `inset 0 0 0 1px color-mix(in srgb, ${EMERALD} 14%, transparent)` : "var(--shadow-xs)",
                        }}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full border transition-all duration-150",
                            qty > 0 ? "text-white" : "text-[var(--faint)] group-hover:text-white"
                          )}
                          style={
                            qty > 0
                              ? { background: EMERALD, borderColor: EMERALD }
                              : {
                                  background: "var(--card)",
                                  borderColor: "var(--border-strong)",
                                }
                          }
                        >
                          <Plus size={11} strokeWidth={2.8} />
                        </span>

                        <span className="flex min-w-0 items-start gap-1.5 pr-6">
                          <span
                            aria-hidden
                            className="mt-0.5 grid h-3 w-3 shrink-0 place-items-center rounded-[3px] border"
                            style={{ borderColor: item.veg ? "#16a34a" : "#be123c" }}
                          >
                            <span className="h-1.5 w-1.5 rounded-full" style={{ background: item.veg ? "#16a34a" : "#be123c" }} />
                          </span>
                          <span className="break-words text-[12px] font-semibold leading-snug">{item.name}</span>
                        </span>

                        <span className="w-full min-w-0">
                          <span className="flex items-baseline justify-between gap-1.5">
                            <span className="mono text-[14px] font-bold tabular-nums tracking-tight">{inr(item.price)}</span>
                            {qty > 0 ? (
                              <span
                                className="shrink-0 rounded-full px-1.5 py-0.5 text-[8px] font-bold tabular-nums text-white"
                                style={{ background: EMERALD }}
                              >
                                {qty} in ticket
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-0.5 flex items-center justify-between gap-1.5 text-[8.5px] font-medium">
                            <span
                              className="truncate tabular-nums"
                              style={{ color: lowMargin ? AMBER : "var(--muted)" }}
                              title={`Plate cost ${inr(item.cost)} · gross margin ${margin}%`}
                            >
                              Cost {inr(item.cost)} · {margin}% GM
                            </span>
                            <span className="shrink-0 truncate muted">{item.station}</span>
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div
                  className="grid min-h-[240px] place-items-center rounded-xl border border-dashed"
                  style={{ borderColor: "var(--border)" }}
                >
                  <div className="px-4 py-10 text-center">
                    <span
                      className="mx-auto grid h-10 w-10 place-items-center rounded-xl"
                      style={{ background: "var(--card-elev)", color: "var(--muted)" }}
                    >
                      <Search size={17} />
                    </span>
                    <p className="display mt-3 text-[13px] font-semibold">No dishes match</p>
                    <p className="mt-1 text-[11px] muted">Try a different category or clear the search.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuQ("");
                        setCategory("All");
                      }}
                      className="mt-3 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors hover:bg-[var(--card)]"
                      style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}
                    >
                      Show full menu
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Order ticket / shift view */}
          <aside
            aria-label="Order ticket and shift ledger"
            className="relative flex min-h-0 min-w-0 flex-col border-t md:border-l md:border-t-0"
            style={{ borderColor: "var(--border)", background: "var(--receipt-bg)" }}
          >
            <span
              aria-hidden
              className="h-[3px] w-full shrink-0"
              style={{ background: `linear-gradient(90deg, ${EMERALD}, #34d399 55%, #fbbf24)` }}
            />

            <div className="shrink-0 px-3.5 pt-3">
              <div className="flex items-center justify-between gap-2">
                <p className="mono text-[9px] font-bold uppercase tracking-[0.2em]" style={{ color: EMERALD }}>
                  Order ticket
                </p>
                <button
                  type="button"
                  onClick={resetTicket}
                  disabled={cart.length === 0}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[9px] font-semibold transition-colors hover:bg-[var(--card-elev)] disabled:cursor-not-allowed disabled:opacity-40"
                  style={{ color: "var(--muted)" }}
                  aria-label="Clear current ticket and start a new bill"
                >
                  <Trash2 size={10} /> Clear
                </button>
              </div>

              <div
                className="mt-2 grid grid-cols-2 gap-1 rounded-lg p-1"
                style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
                role="group"
                aria-label="Receipt view"
              >
                <button
                  type="button"
                  aria-pressed={tab === "ticket"}
                  onClick={() => setTab("ticket")}
                  className={cn(
                    "flex h-7 items-center justify-center gap-1.5 rounded-md text-[10.5px] font-semibold transition-all",
                    tab === "ticket" ? "text-[var(--text)]" : "muted hover:text-[var(--text)]"
                  )}
                  style={tab === "ticket" ? { background: "var(--card)", boxShadow: "var(--shadow-xs)" } : undefined}
                >
                  Current ticket
                  <span
                    className="rounded-full px-1.5 text-[8px] font-bold tabular-nums"
                    style={{ background: `color-mix(in srgb, ${EMERALD} 12%, transparent)`, color: EMERALD }}
                  >
                    {cartCount}
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={tab === "shift"}
                  onClick={() => setTab("shift")}
                  className={cn(
                    "flex h-7 items-center justify-center gap-1.5 rounded-md text-[10.5px] font-semibold transition-all",
                    tab === "shift" ? "text-[var(--text)]" : "muted hover:text-[var(--text)]"
                  )}
                  style={tab === "shift" ? { background: "var(--card)", boxShadow: "var(--shadow-xs)" } : undefined}
                >
                  Shift ledger
                  <span
                    className="rounded-full px-1.5 text-[8px] font-bold tabular-nums"
                    style={{ background: "var(--card-elev)", color: "var(--muted)", border: "1px solid var(--border)" }}
                  >
                    {bills.length}
                  </span>
                </button>
              </div>
            </div>

            {tab === "ticket" ? (
              <>
                <div className="shrink-0 px-3.5 pb-2 pt-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="mono text-[17px] font-extrabold leading-none tracking-tight">KOT-{draftNo}</p>
                      <p className="mt-1 text-[9.5px] muted">Alex K. · 2 covers · 9:42p</p>
                    </div>
                    <label className="shrink-0 text-right">
                      <span className="block text-[8px] font-bold uppercase tracking-[0.12em] muted">Table</span>
                      <select
                        value={table}
                        onChange={(e) => setTable(e.target.value)}
                        aria-label="Table for this ticket"
                        className="mt-0.5 h-7 rounded-md px-1.5 text-[10.5px] font-bold outline-none transition-colors focus:ring-2 focus:ring-[var(--ring)]"
                        style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--text)" }}
                      >
                        {TABLES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="mt-2 grid grid-cols-4 gap-1" role="group" aria-label="Order channel">
                    {SERVICE_CHANNELS.map((c) => {
                      const meta = CHANNEL_META[c];
                      const active = service === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          aria-pressed={active}
                          aria-label={`${c} order`}
                          onClick={() => setService(c)}
                          className={cn(
                            "flex h-7 min-w-0 items-center justify-center gap-1 rounded-md border text-[8.5px] font-semibold transition-all",
                            active ? "text-[var(--text)]" : "muted hover:text-[var(--text)]"
                          )}
                          style={
                            active
                              ? {
                                  background: `color-mix(in srgb, ${EMERALD} 9%, var(--card))`,
                                  borderColor: `color-mix(in srgb, ${EMERALD} 30%, var(--border))`,
                                }
                              : { background: "var(--card)", borderColor: "var(--border)" }
                          }
                        >
                          <span className="shrink-0 [&>svg]:h-3 [&>svg]:w-3" style={{ color: active ? EMERALD : meta?.tint }}>
                            {meta?.icon ?? <ReceiptText size={12} />}
                          </span>
                          <span className="truncate">{c === "Takeaway" ? "Takeaway" : c}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  className="min-h-0 flex-1 overflow-y-auto border-t border-dashed px-3.5 py-1 scroll-thin"
                  style={{ borderColor: "var(--border-strong)" }}
                >
                  {cart.length > 0 ? (
                    <ul>
                      {cart.map((line) => {
                        const item = MENU_BY_ID[line.itemId];
                        const lineTotal = item.price * line.qty;
                        return (
                          <li key={line.itemId} className="border-b border-dashed py-2.5 last:border-0" style={{ borderColor: "var(--border)" }}>
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="break-words text-[12.5px] font-semibold leading-snug">{item.name}</p>
                                <p className="mono mt-0.5 text-[9px] muted tabular-nums">
                                  {inr(item.price)} · {item.station}
                                </p>
                              </div>
                              <p className="mono shrink-0 text-[12.5px] font-bold tabular-nums">{inr(lineTotal)}</p>
                            </div>
                            <div className="mt-1.5 flex items-center justify-between gap-2">
                              <div
                                className="inline-flex items-center overflow-hidden rounded-lg border"
                                style={{ borderColor: "var(--border)", background: "var(--card)" }}
                              >
                                <button
                                  type="button"
                                  onClick={() => changeQty(line.itemId, -1)}
                                  aria-label={`Decrease ${item.name} quantity`}
                                  className="grid h-7 w-7 place-items-center transition-colors hover:bg-[var(--card-elev)] active:bg-[var(--border)]"
                                >
                                  <Minus size={11} />
                                </button>
                                <span className="w-7 text-center text-[11px] font-bold tabular-nums" aria-live="polite">
                                  {line.qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => changeQty(line.itemId, 1)}
                                  aria-label={`Increase ${item.name} quantity`}
                                  className="grid h-7 w-7 place-items-center transition-colors hover:bg-[var(--card-elev)] active:bg-[var(--border)]"
                                >
                                  <Plus size={11} />
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeLine(line.itemId)}
                                aria-label={`Remove ${item.name} from ticket`}
                                className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[9px] font-semibold transition-colors hover:bg-[var(--bad-bg)]"
                                style={{ color: "var(--muted)" }}
                              >
                                <Trash2 size={10} /> Remove
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="grid min-h-[180px] place-items-center py-8 text-center">
                      <div>
                        <span
                          className="mx-auto grid h-11 w-11 place-items-center rounded-xl"
                          style={{ background: "var(--card-elev)", color: "var(--muted)", border: "1px dashed var(--border-strong)" }}
                        >
                          <ReceiptText size={18} />
                        </span>
                        <p className="display mt-2.5 text-[13px] font-semibold">Ticket is empty</p>
                        <p className="mt-1 max-w-[26ch] text-[10.5px] muted">Tap a menu tile to start the bill. Quantities update here live.</p>
                      </div>
                    </div>
                  )}
                </div>

                <div
                  className="shrink-0 border-t border-dashed px-3.5 pb-3 pt-2.5"
                  style={{
                    borderColor: "var(--border-strong)",
                    background: "color-mix(in srgb, var(--card) 44%, var(--receipt-bg))",
                  }}
                >
                  <div className="space-y-1 text-[10.5px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="muted">Subtotal · {cartCount} items</span>
                      <span className="mono font-semibold tabular-nums">{inr(subtotal)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        aria-pressed={discount}
                        onClick={() => setDiscount((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-md py-0.5 font-semibold transition-colors hover:text-[var(--text)]"
                        style={{ color: discount ? EMERALD : "var(--muted)" }}
                      >
                        <BadgePercent size={11} /> 10% staff discount
                        <span
                          className="relative inline-flex h-3.5 w-6 items-center rounded-full transition-colors"
                          style={{ background: discount ? EMERALD : "var(--border-strong)" }}
                        >
                          <span
                            className="absolute h-2.5 w-2.5 rounded-full bg-white shadow-sm transition-all"
                            style={{ left: discount ? 12 : 2 }}
                          />
                        </span>
                      </button>
                      <span className="mono font-semibold tabular-nums" style={{ color: discount ? EMERALD : "var(--faint)" }}>
                        {discount ? `−${inr(discountValue)}` : "—"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="muted">GST 5%</span>
                      <span className="mono font-semibold tabular-nums">{inr(tax)}</span>
                    </div>
                  </div>

                  <div
                    className="mt-2 flex items-end justify-between gap-2 border-t border-dashed pt-2"
                    style={{ borderColor: "var(--border-strong)" }}
                  >
                    <div>
                      <p className="text-[8px] font-bold uppercase tracking-[0.16em] muted">Amount due</p>
                      <p className="text-[9px] muted">{service} · {table}</p>
                    </div>
                    <p className="mono text-[22px] font-extrabold leading-none tracking-tight tabular-nums" aria-live="polite">
                      {inr(total)}
                    </p>
                  </div>

                  <div className="mt-2 grid grid-cols-4 gap-1" role="group" aria-label="Payment method">
                    {PAY_METHODS.map((method) => {
                      const active = pay === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          aria-pressed={active}
                          aria-label={`Pay by ${method}`}
                          onClick={() => setPay(method)}
                          className={cn(
                            "flex h-8 min-w-0 items-center justify-center gap-1 rounded-lg border text-[9.5px] font-semibold transition-all",
                            active ? "text-[var(--text)]" : "muted hover:text-[var(--text)]"
                          )}
                          style={
                            active
                              ? {
                                  background: `color-mix(in srgb, ${EMERALD} 10%, var(--card))`,
                                  borderColor: `color-mix(in srgb, ${EMERALD} 34%, var(--border))`,
                                  boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${EMERALD} 12%, transparent)`,
                                }
                              : { background: "var(--card)", borderColor: "var(--border)" }
                          }
                        >
                          <span className="shrink-0" style={{ color: active ? EMERALD : "var(--muted)" }}>
                            {PAY_ICON[method]}
                          </span>
                          <span className="truncate">{method}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-2 flex items-stretch gap-1.5">
                    <button
                      type="button"
                      onClick={sendKot}
                      disabled={cart.length === 0}
                      className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border text-[10.5px] font-bold transition-all hover:bg-[var(--card)] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-45"
                      style={{ borderColor: "var(--border-strong)", background: "var(--card-elev)" }}
                    >
                      <Send size={13} /> Send KOT
                    </button>
                    <button
                      type="button"
                      onClick={charge}
                      disabled={cart.length === 0}
                      className="inline-flex h-10 flex-[1.45] items-center justify-center gap-1.5 rounded-lg text-[11.5px] font-bold text-white transition-all hover:brightness-105 active:translate-y-px active:brightness-95 disabled:cursor-not-allowed disabled:opacity-45"
                      style={{
                        background: `linear-gradient(135deg, ${EMERALD} 0%, ${EMERALD_DEEP} 100%)`,
                        boxShadow: "0 10px 20px -12px rgba(4, 120, 87, 0.8), inset 0 1px 0 rgba(255,255,255,0.16)",
                      }}
                      aria-label={`Charge ${inr(total)} by ${pay}`}
                    >
                      Charge {inr(total)}
                      <ArrowUpRight size={13} strokeWidth={2.6} />
                    </button>
                  </div>
                  <p className="mt-1.5 text-center text-[8px] font-medium uppercase tracking-[0.12em] muted">
                    Settles to counter two · amounts in INR
                  </p>
                </div>

              </>
            ) : (
              <>
                <div className="min-h-0 flex-1 overflow-y-auto p-3 scroll-thin">
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { label: "Filtered gross", value: inr(gross) },
                      { label: "Average bill", value: paidRows.length ? inr(avg) : "—" },
                      { label: "Checks", value: String(rows.length) },
                      { label: "Settling", value: String(settling) },
                    ].map((s) => (
                      <div
                        key={s.label}
                        className="min-w-0 rounded-lg border px-2 py-1.5"
                        style={{ borderColor: "var(--border)", background: "var(--card)" }}
                      >
                        <p className="truncate text-[8px] font-bold uppercase tracking-[0.1em] muted">{s.label}</p>
                        <p className="mono mt-0.5 truncate text-[13px] font-bold tabular-nums">{s.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="relative mt-2.5">
                    <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 z-10 -translate-y-1/2 muted" />
                    <Input
                      value={billQ}
                      onChange={(e) => setBillQ(e.target.value)}
                      placeholder="Search bill, table, payment…"
                      aria-label="Search shift bills"
                      className="h-9 pl-8 text-[11.5px]"
                    />
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Channel filter">
                    {CHANNELS.map((c) => {
                      const active = channel === c;
                      const meta = CHANNEL_META[c];
                      return (
                        <button
                          key={c}
                          type="button"
                          aria-pressed={active}
                          aria-label={`${c} bills`}
                          onClick={() => setChannel(c)}
                          className={cn(
                            "inline-flex h-6 items-center gap-1 rounded-full border px-1.5 text-[9px] font-semibold transition-all",
                            active ? "text-white" : "text-[var(--muted)] hover:text-[var(--text)]"
                          )}
                          style={
                            active
                              ? { background: EMERALD_DEEP, borderColor: EMERALD_DEEP }
                              : { background: "var(--card)", borderColor: "var(--border)" }
                          }
                        >
                          <span className="shrink-0 [&>svg]:h-2.5 [&>svg]:w-2.5" style={{ color: active ? "#d1fae5" : meta?.tint }}>
                            {meta?.icon ?? <LayoutGrid size={10} />}
                          </span>
                          {c}
                          <span className={cn("tabular-nums", active ? "text-white/75" : "text-[var(--faint)]")}>
                            {CHANNEL_COUNTS[c]}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    className="mt-2.5 flex items-baseline justify-between gap-2 border-b pb-1.5"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <p className="text-[8px] font-bold uppercase tracking-[0.14em] muted">Transactions</p>
                    <p className="text-[9px] muted">{rows.length} shown</p>
                  </div>

                  {rows.length > 0 ? (
                    <ul className="mt-1.5 space-y-1">
                      {rows.map((r) => {
                        const meta = CHANNEL_META[r.channel] ?? { icon: <ReceiptText size={14} />, tint: "var(--brand)" };
                        const tone = r.status === "Paid" ? "var(--good)" : r.status === "Void" ? "var(--bad)" : "var(--warn)";
                        return (
                          <li key={r.id}>
                            <button
                              type="button"
                              onClick={() => toast("Receipt opened", `${r.id} · ${r.total} (demo)`)}
                              aria-label={`Open receipt ${r.id} for ${r.table}, ${r.total}`}
                              className="group flex w-full min-w-0 items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-all hover:border-[var(--border-strong)] hover:bg-[var(--card)]"
                              style={{ borderColor: "var(--border)", background: "var(--receipt-bg)" }}
                            >
                              <span
                                className="grid h-7 w-7 shrink-0 place-items-center rounded-md [&>svg]:h-3.5 [&>svg]:w-3.5"
                                style={{ background: `color-mix(in srgb, ${meta.tint} 11%, transparent)`, color: meta.tint }}
                              >
                                {meta.icon}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="flex min-w-0 items-center gap-1.5">
                                  <span className="mono text-[10.5px] font-bold tracking-tight">{r.id}</span>
                                  <span
                                    className="inline-flex items-center gap-0.5 rounded-full px-1 py-0.5 text-[7.5px] font-bold uppercase tracking-[0.04em]"
                                    style={{
                                      color: tone,
                                      background: `color-mix(in srgb, ${tone} 9%, transparent)`,
                                      border: `1px solid color-mix(in srgb, ${tone} 16%, transparent)`,
                                    }}
                                  >
                                    {r.status === "Paid" ? <CheckCircle2 size={8} /> : r.status === "Void" ? <X size={8} /> : null}
                                    {r.status}
                                  </span>
                                </span>
                                <span className="mt-0.5 flex min-w-0 items-center gap-1 text-[8.5px] muted">
                                  <span className="truncate">{r.table} · {r.channel}</span>
                                  <span style={{ color: "var(--faint)" }}>·</span>
                                  <span className="inline-flex shrink-0 items-center gap-0.5 [&>svg]:h-2.5 [&>svg]:w-2.5">
                                    {PAY_ICON[r.pay]}
                                  </span>
                                  <span className="shrink-0">{r.pay}</span>
                                </span>
                              </span>
                              <span className="mono shrink-0 text-[11px] font-bold tabular-nums">{r.total}</span>
                              <ArrowUpRight
                                size={11}
                                className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                style={{ color: "var(--faint)" }}
                              />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="grid place-items-center rounded-lg border border-dashed px-3 py-8 text-center" style={{ borderColor: "var(--border)" }}>
                      <div>
                        <Search size={16} className="mx-auto muted" />
                        <p className="display mt-2 text-[12px] font-semibold">No bills match</p>
                        <p className="mt-1 text-[10px] muted">Try another channel or clear the search.</p>
                        <button
                          type="button"
                          onClick={() => {
                            setBillQ("");
                            setChannel("All");
                          }}
                          className="mt-2.5 rounded-lg border px-2.5 py-1 text-[10px] font-semibold"
                          style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}
                        >
                          Clear filters
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div
                  className="shrink-0 border-t px-3.5 py-2.5"
                  style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--card) 55%, var(--receipt-bg))" }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[8px] font-bold uppercase tracking-[0.16em] muted">Collectable · filtered</p>
                      <p className="mt-0.5 text-[9px] muted">{paidRows.length} paid checks · {settling} settling</p>
                    </div>
                    <p className="mono shrink-0 text-[17px] font-extrabold tabular-nums">{inr(gross)}</p>
                  </div>
                </div>

              </>
            )}
          </aside>

        </div>
      </section>
    </div>
  );
}

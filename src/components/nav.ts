import {
  LayoutDashboard, ClipboardCheck, ShoppingCart, CookingPot, Wallet,
  ArrowLeftRight, Boxes, ChefHat, Truck, PackagePlus, ClipboardList, Trash2,
  Users, CalendarClock, Palmtree, IndianRupee, Inbox, BellRing, BarChart3,
  ScrollText, Plug, Settings, ShieldCheck,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: unknown; badge?: string };
export type NavSection = { title: string; items: NavItem[] };

export const NAV: NavSection[] = [
  { title: "Overview", items: [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/daily-ops", label: "Daily Operations", icon: ClipboardCheck },
  ]},
  { title: "Restaurant Operations", items: [
    { href: "/pos", label: "POS & Sales", icon: ShoppingCart },
    { href: "/orders", label: "Orders & Kitchen", icon: CookingPot },
    { href: "/cash-closing", label: "Cash Closing", icon: Wallet },
    { href: "/reconciliation", label: "Reconciliation", icon: ArrowLeftRight, badge: "2" },
  ]},
  { title: "Inventory & Supply", items: [
    { href: "/inventory", label: "Inventory", icon: Boxes, badge: "3" },
    { href: "/recipes", label: "Ingredients & Recipes", icon: ChefHat },
    { href: "/suppliers", label: "Suppliers", icon: Truck },
    { href: "/purchase-orders", label: "Purchase Orders", icon: PackagePlus },
    { href: "/grn", label: "Goods Received", icon: ClipboardList },
    { href: "/wastage", label: "Wastage & Counts", icon: Trash2 },
  ]},
  { title: "People", items: [
    { href: "/employees", label: "Employees", icon: Users },
    { href: "/attendance", label: "Shifts & Attendance", icon: CalendarClock },
    { href: "/leave", label: "Leave Management", icon: Palmtree },
    { href: "/payroll", label: "Payroll", icon: IndianRupee },
  ]},
  { title: "Management", items: [
    { href: "/approvals", label: "Approvals", icon: Inbox, badge: "7" },
    { href: "/alerts", label: "Alerts & Anomalies", icon: BellRing, badge: "5" },
    { href: "/reports", label: "Reports & Analytics", icon: BarChart3 },
    { href: "/audit", label: "Audit Trail", icon: ScrollText },
  ]},
  { title: "System", items: [
    { href: "/integrations", label: "Integrations", icon: Plug },
    { href: "/settings", label: "Settings", icon: Settings },
    { href: "/users", label: "Users & Roles", icon: ShieldCheck },
  ]},
];

// Clearly-labelled demo data for client review. Replace with generated API client later.
export const DEMO_MODE = true;

export const restaurant = {
  name: "AI Restaurant Operating System",
  branch: "Restaurant 01 — Nashik",
  branches: ["Restaurant 01 — Nashik", "Restaurant 02 — Upcoming"],
  date: "Tue, 14 Oct 2026",
  staffPresent: "24/27",
};

export const kpis = [
  { id: "revenue", label: "Today's Revenue", value: "₹1,28,450", delta: "+12.8% vs last Tue", tone: "good" as const, spark: [42, 55, 48, 62, 70, 66, 78, 84, 92, 88, 96, 104] },
  { id: "orders", label: "Total Orders", value: "342", delta: "+8.4% vs last Tue", tone: "good" as const, spark: [30, 38, 35, 44, 52, 49, 58, 63, 60, 70, 74, 80] },
  { id: "foodcost", label: "Food Cost", value: "31.4%", delta: "Target 30.0% · +1.4 pts over", tone: "bad" as const, spark: [29, 30, 31, 30.5, 31.8, 31.2, 31.4, 32, 31.6, 31.4, 31.5, 31.4] },
  { id: "variance", label: "Inventory Variance", value: "₹4,850", delta: "Unexplained · investigate", tone: "warn" as const, spark: [2, 3, 2.5, 4, 3, 5, 4.2, 5.5, 4.8, 5.1, 4.6, 4.85] },
  { id: "labour", label: "Labour Cost", value: "18.6%", delta: "Target 20% · within limit", tone: "good" as const, spark: [19, 18.5, 19.2, 18.8, 18.4, 18.9, 18.6, 18.2, 18.7, 18.5, 18.6, 18.6] },
  { id: "approvals", label: "Pending Approvals", value: "7", delta: "2 urgent · rest routine", tone: "warn" as const, spark: [3, 4, 5, 4, 6, 5, 7, 6, 8, 7, 6, 7] },
];

export const revenueSeries = [
  { t: "11a", today: 8200, prev: 7100 },
  { t: "12p", today: 18400, prev: 16200 },
  { t: "1p", today: 22100, prev: 19800 },
  { t: "2p", today: 14800, prev: 13900 },
  { t: "3p", today: 9200, prev: 8600 },
  { t: "4p", today: 7400, prev: 6900 },
  { t: "5p", today: 9800, prev: 9100 },
  { t: "6p", today: 15200, prev: 13100 },
  { t: "7p", today: 19600, prev: 17400 },
  { t: "8p", today: 17400, prev: 16800 },
  { t: "9p", today: 12350, prev: 11500 },
];

export const channelSplit = [
  { name: "Dine-in", value: 58200 },
  { name: "Takeaway", value: 27400 },
  { name: "Zomato", value: 24850 },
  { name: "Swiggy", value: 18000 },
];

export const opsSteps = [
  { id: "open", label: "OPEN", desc: "Opening checks", status: "done" as const, meta: "8:05a · S. Patil" },
  { id: "run", label: "RUN", desc: "Attendance review", status: "done" as const, meta: "9:40a · Manager" },
  { id: "mid", label: "MID-DAY", desc: "Mid-day stock check", status: "active" as const, meta: "In progress · Store" },
  { id: "close", label: "CLOSE", desc: "Cash reconciliation", status: "pending" as const, meta: "Due 11:30p" },
  { id: "lock", label: "LOCK", desc: "Daily close", status: "pending" as const, meta: "Not started" },
  { id: "learn", label: "LEARN", desc: "AI review", status: "pending" as const, meta: "Runs after lock" },
];

export const alerts = [
  { id: "A-1042", sev: "critical" as const, title: "Cash variance ₹2,450", desc: "Physical cash exceeds expected by ₹2,450 at main counter.", branch: "Nashik", evidence: 4, ago: "22m ago", owner: "Manager" },
  { id: "A-1041", sev: "warning" as const, title: "Unusual wastage — vegetables", desc: "Trimming wastage 2.1× the 14-day baseline.", branch: "Kitchen", evidence: 6, ago: "1h ago", owner: "Head Cook" },
  { id: "A-1040", sev: "warning" as const, title: "3 repeated order voids", desc: "Same terminal voided 3 bills between 1–2p.", branch: "POS-2", evidence: 3, ago: "2h ago", owner: "Cashier lead" },
  { id: "A-1039", sev: "info" as const, title: "Supplier invoice mismatch", desc: "Sharma Dairy invoice ₹480 above PO rate for paneer.", branch: "Store", evidence: 2, ago: "3h ago", owner: "Storekeeper" },
  { id: "A-1038", sev: "info" as const, title: "2 missing clock-outs", desc: "Two staff have IN without OUT from the morning shift.", branch: "HR", evidence: 2, ago: "4h ago", owner: "Manager" },
];

export const approvals = [
  { id: "PR-231", type: "Purchase request", by: "Kitchen", detail: "Paneer 20kg · Veg 35kg", age: "2h", priority: "High" as const, amount: "₹18,400" },
  { id: "LV-089", type: "Leave request", by: "R. Jadhav", detail: "2 days · sick", age: "5h", priority: "Normal" as const, amount: "—" },
  { id: "EX-156", type: "Expense claim", by: "Manager", detail: "Gas refill + repair", age: "1d", priority: "Normal" as const, amount: "₹6,200" },
  { id: "SA-041", type: "Stock adjustment", by: "Storekeeper", detail: "Milk 4L · spoiled", age: "1d", priority: "Low" as const, amount: "₹240" },
  { id: "PY-10", type: "Payroll submission", by: "HR", detail: "Sep · 27 staff", age: "2d", priority: "High" as const, amount: "₹3.42L" },
];

export const activity = [
  { id: 1, text: "Purchase order PO-118 approved", user: "Owner", ago: "35m ago", branch: "Nashik" },
  { id: 2, text: "Stock count submitted — dairy", user: "Storekeeper", ago: "1h ago", branch: "Store" },
  { id: 3, text: "Shift updated — closing +1 cover", user: "Manager", ago: "2h ago", branch: "Nashik" },
  { id: 4, text: "Cash closing completed — counter 1", user: "Cashier", ago: "3h ago", branch: "Counter" },
  { id: 5, text: "Supplier invoice imported — Sharma Dairy", user: "Accountant", ago: "5h ago", branch: "Store" },
];

export const inventory = [
  { item: "Paneer (Amul)", stock: "18.5 kg", unit: "kg", min: "10 kg", value: "₹7,215", status: "ok" as const },
  { item: "Milk (Full cream)", stock: "42 L", unit: "L", min: "20 L", value: "₹2,730", status: "ok" as const },
  { item: "Basmati Rice", stock: "64 kg", unit: "kg", min: "50 kg", value: "₹8,320", status: "ok" as const },
  { item: "Tomato", stock: "9 kg", unit: "kg", min: "12 kg", value: "₹540", status: "low" as const },
  { item: "Onion", stock: "22 kg", unit: "kg", min: "15 kg", value: "₹880", status: "ok" as const },
  { item: "Cooking Oil (15L)", stock: "2 tins", unit: "pcs", min: "3 tins", value: "₹5,100", status: "low" as const },
  { item: "Masala Mix", stock: "6.2 kg", unit: "kg", min: "5 kg", value: "₹3,100", status: "ok" as const },
  { item: "Cheese Slice", stock: "1.1 kg", unit: "kg", min: "2 kg", value: "₹880", status: "critical" as const },
];

export const employees = [
  { name: "Suresh Patil", role: "Manager", shift: "11a–11p", status: "Present" as const, inTime: "10:52a", late: "—" },
  { name: "Ravi Jadhav", role: "Head Cook", shift: "8a–4p", status: "Present" as const, inTime: "7:58a", late: "—" },
  { name: "Amit Shinde", role: "Cashier", shift: "11a–8p", status: "Present" as const, inTime: "11:09a", late: "9m" },
  { name: "Pooja Desai", role: "Steward", shift: "11a–8p", status: "Present" as const, inTime: "10:59a", late: "—" },
  { name: "Kiran More", role: "Storekeeper", shift: "8a–4p", status: "Present" as const, inTime: "8:12a", late: "12m" },
  { name: "Neha Kulkarni", role: "Accountant", shift: "11a–8p", status: "On leave" as const, inTime: "—", late: "—" },
  { name: "Vikas Pawar", role: "Cook", shift: "4p–12a", status: "Scheduled" as const, inTime: "—", late: "—" },
  { name: "Sneha Thorat", role: "Steward", shift: "4p–12a", status: "Missing OUT" as const, inTime: "3:55p", late: "—" },
];

export const bills = [
  { id: "B-8841", table: "T-12", channel: "Dine-in", pay: "UPI", total: "₹1,240", status: "Paid" as const },
  { id: "B-8840", table: "Parcel", channel: "Takeaway", pay: "Cash", total: "₹640", status: "Paid" as const },
  { id: "B-8839", table: "T-04", channel: "Dine-in", pay: "Card", total: "₹2,180", status: "Paid" as const },
  { id: "B-8838", table: "Z-221", channel: "Zomato", pay: "Online", total: "₹890", status: "Settling" as const },
  { id: "B-8837", table: "T-09", channel: "Dine-in", pay: "UPI", total: "₹1,560", status: "Void" as const },
  { id: "B-8836", table: "S-118", channel: "Swiggy", pay: "Online", total: "₹720", status: "Settling" as const },
];

export const suppliers = [
  { name: "Sharma Dairy", items: "Paneer, Milk, Cheese", rate: "Paneer ₹390/kg", due: "₹24,600", status: "Review" as const },
  { name: "Nashik Veg Mart", items: "Vegetables", rate: "Tomato ₹60/kg", due: "₹11,200", status: "OK" as const },
  { name: "Shree Oil Depot", items: "Oil, Ghee", rate: "Oil ₹2,550/tin", due: "₹0", status: "OK" as const },
  { name: "Grain House", items: "Rice, Flour, Pulses", rate: "Basmati ₹130/kg", due: "₹32,800", status: "OK" as const },
];

export const audit = [
  { id: "L-9921", action: "Bill void B-8837", user: "Cashier", time: "2:14p", change: "₹1,560 → void", reason: "Wrong table punched" },
  { id: "L-9920", action: "PO-118 rate edit", user: "Manager", time: "1:02p", change: "₹385 → ₹390/kg", reason: "Supplier revised" },
  { id: "L-9919", action: "Attendance correction", user: "Manager", time: "11:48a", change: "Missing IN → 8:12a", reason: "Biometric miss" },
  { id: "L-9918", action: "Stock adjustment", user: "Storekeeper", time: "10:20a", change: "Milk 46L → 42L", reason: "Spoilage" },
  { id: "L-9917", action: "Discount 12% B-8839", user: "Manager", time: "9:44a", change: "₹0 → ₹262 off", reason: "Guest complaint" },
];

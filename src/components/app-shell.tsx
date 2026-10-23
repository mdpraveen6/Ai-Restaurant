"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, Search, Sun, Moon, Monitor, Menu, X, ChevronDown, ChevronsLeft,
  UtensilsCrossed, CircleHelp, Command, Plus,
  LogOut, Settings as SettingsIcon, User as UserIcon,
} from "lucide-react";
import { useMounted } from "@/components/theme-provider";
import { NAV } from "@/components/nav";
import { restaurant, alerts } from "@/mocks/data";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

function Logo({ collapsed }: { collapsed: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3 px-3 h-14 shrink-0 group">
      <span className="relative grid place-items-center w-10 h-10 rounded-2xl text-white shrink-0 shadow-[0_10px_24px_-8px_rgba(99,102,241,0.8)] ring-1 ring-white/40" style={{ background: "var(--brand-gradient)" }}>
        <UtensilsCrossed size={19} strokeWidth={2.4} />
        <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-white" />
      </span>
      {!collapsed && (
        <span className="leading-none min-w-0">
          <span className="display block text-[15px] font-extrabold tracking-tight truncate">Restaurant OS</span>
          <span className="block text-[10.5px] font-bold uppercase tracking-[0.14em] gradient-text mt-1">Command centre</span>
        </span>
      )}
    </Link>
  );
}

function ThemePill() {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  if (!mounted) return <span className="w-[104px] h-9 rounded-full surface" />;
  const opts = [
    { id: "light", icon: Sun }, { id: "dark", icon: Moon }, { id: "system", icon: Monitor },
  ] as const;
  return (
    <div className="liquid flex items-center gap-0.5 p-1 rounded-full" role="group" aria-label="Theme">
      {opts.map((o) => {
        const Icon = o.icon;
        const active = theme === o.id;
        return (
          <button key={o.id} aria-label={`${o.id} theme`} aria-pressed={active} onClick={() => setTheme(o.id)}
            className={cn("relative w-8 h-7 grid place-items-center rounded-full transition-colors", active ? "text-white" : "muted hover:text-current")}>
            {active && <motion.span layoutId="theme-liquid" className="absolute inset-0 rounded-full" style={{ background: "var(--brand-gradient)" }} />}
            <Icon size={14} className="relative" />
          </button>
        );
      })}
    </div>
  );
}

function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const pages = useMemo(() => {
    const n = q.trim().toLowerCase();
    return NAV.flatMap((s) => s.items.map((i) => ({ ...i, group: s.title })))
      .filter((i) => !n || i.label.toLowerCase().includes(n)).slice(0, 8);
  }, [q]);
  useEffect(() => {
    if (!open) setQ("");
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [open, onClose]);
  if (!open) return null;
  const go = (href: string, label: string) => { onClose(); router.push(href); toast(`Opening ${label}`, href); };
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center pt-[10vh] px-4" role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, y: -14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="glass relative w-full max-w-[600px] rounded-3xl overflow-hidden">
        <div className="flex items-center gap-3 px-5 border-b" style={{ borderColor: "var(--border)" }}>
          <Search size={17} className="muted" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Jump to, or ask…  (try “payroll”, “cash”, “stock”)" className="flex-1 h-14 bg-transparent outline-none text-[15px]" aria-label="Search" />
          <kbd className="text-[11px] border rounded-lg px-2 py-1 muted mono" style={{ borderColor: "var(--border)" }}>ESC</kbd>
        </div>
        <div className="p-2.5 max-h-[340px] overflow-y-auto scroll-thin">
          <p className="px-3 pt-1.5 pb-1 text-[10.5px] font-bold uppercase tracking-[0.1em] muted">Pages</p>
          {pages.map((r) => (
            <button key={r.href} onClick={() => go(r.href, r.label)} className="w-full text-left px-3.5 py-2.5 rounded-2xl text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2.5">
              <Command size={14} className="muted" /> {r.label}
              <span className="ml-auto text-[11px] muted">{r.group}</span>
            </button>
          ))}
          {pages.length === 0 && <p className="px-3 py-6 text-sm muted text-center">No matches.</p>}
          <p className="px-3 pt-2 pb-1 text-[10.5px] font-bold uppercase tracking-[0.1em] muted">Quick actions</p>
          <div className="grid grid-cols-2 gap-1.5 px-1 pb-1">
            {[["New sale", "/pos"], ["Close the day", "/cash-closing"], ["Count stock", "/inventory"], ["Run payroll", "/payroll"]].map(([l, h]) => (
              <button key={l} onClick={() => go(h, l)} className="text-left px-3.5 py-2.5 rounded-2xl text-[13px] font-bold surface hover:brightness-[1.03]">{l}</button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const [notif, setNotif] = useState(false);
  const [account, setAccount] = useState(false);
  const [branch, setBranch] = useState(restaurant.branch);
  const [branchOpen, setBranchOpen] = useState(false);
  const [day, setDay] = useState("Today");

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette(true); }
      if (e.key === "Escape") { setNotif(false); setAccount(false); setBranchOpen(false); }
    };
    // Dismiss floating panels on outside click so they never trap/block content
    const outside = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest?.("[data-pop]")) {
        setNotif(false); setAccount(false); setBranchOpen(false);
      }
    };
    window.addEventListener("keydown", fn);
    document.addEventListener("pointerdown", outside);
    return () => { window.removeEventListener("keydown", fn); document.removeEventListener("pointerdown", outside); };
  }, []);

  const crumbs = pathname === "/" ? ["Dashboard"] : pathname.slice(1).split("-").map((w) => w[0].toUpperCase() + w.slice(1));

  const sidebarBody = (isMobile = false) => (
    <div className={cn("flex flex-col h-full", collapsed && !isMobile ? "w-[84px]" : "w-[272px]")}>
      <div className="flex items-center justify-between pr-2">
        <Logo collapsed={collapsed && !isMobile} />
        {!collapsed && !isMobile && (
          <button aria-label="Collapse sidebar" onClick={() => setCollapsed(true)} className="neu w-7 h-7 grid place-items-center rounded-lg muted hover:text-current">
            <ChevronsLeft size={14} />
          </button>
        )}
      </div>

      {(!collapsed || isMobile) && (
        <div className="mx-3 mt-1 mb-2 relative" data-pop>
          <button aria-haspopup="listbox" aria-expanded={branchOpen} onClick={() => setBranchOpen((v) => !v)}
            className="w-full surface rounded-2xl px-3 py-2.5 flex items-center gap-2.5 text-left hover:border-[var(--border-strong)] transition-colors">
            <span className="w-8 h-8 rounded-xl grid place-items-center text-white text-[11px] font-extrabold shrink-0" style={{ background: "var(--ink-gradient)" }}>TT</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[10.5px] font-bold uppercase tracking-[0.08em] muted">Tasty Trails · Nashik</span>
              <span className="block text-[13px] font-bold truncate">{branch}</span>
            </span>
            <ChevronDown size={15} className="muted shrink-0" />
          </button>
          {branchOpen && (
            <ul role="listbox" className="glass absolute z-40 mt-1.5 w-full rounded-2xl p-1.5 text-[13px]">
              {restaurant.branches.map((b) => (
                <li key={b}>
                  <button role="option" aria-selected={b === branch} onClick={() => { setBranch(b); setBranchOpen(false); toast("Branch switched", b); }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 font-semibold">
                    {b}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <nav aria-label="Primary" className="flex-1 overflow-y-auto scroll-thin px-3 pb-3" onClick={() => setMobileOpen(false)}>
        {NAV.map((sec) => (
          <div key={sec.title} className="mt-3.5 first:mt-1.5">
            {(!collapsed || isMobile) && (
              <p className="px-2 mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] muted">{sec.title}</p>
            )}
            <ul className="space-y-1">
              {sec.items.map((item) => {
                const Icon = item.icon as React.ComponentType<{ size?: number; className?: string }>;
                const active = pathname === item.href;
                return (
                  <li key={item.href} className="relative">
                    {active && !collapsed && (
                      <motion.span layoutId="nav-glass" className="absolute inset-0 rounded-2xl nav-glass" transition={{ type: "spring", stiffness: 500, damping: 40 }} />
                    )}
                    <Link href={item.href} title={collapsed && !isMobile ? item.label : undefined} aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex items-center gap-3 rounded-2xl text-[13.5px] font-semibold transition-all",
                        collapsed && !isMobile ? "justify-center px-0 py-3" : "px-3 py-2.5",
                        active ? (collapsed ? "nav-glass" : "text-[var(--text)]") : "hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.07]"
                      )}>
                      <span className="grid place-items-center w-7 h-7 rounded-xl shrink-0 text-white shadow-sm" style={active ? { background: "var(--brand-gradient)" } : { background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}>
                        <Icon size={15} />
                      </span>
                      {(!collapsed || isMobile) && <span className="truncate flex-1">{item.label}</span>}
                      {(!collapsed || isMobile) && item.badge && (
                        <span className="text-[10.5px] font-extrabold rounded-full px-2 py-0.5 min-w-[22px] text-center text-white"
                          style={{ background: "var(--brand-gradient)" }}>
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {collapsed && !isMobile && (
        <button aria-label="Expand sidebar" onClick={() => setCollapsed(false)} className="m-3 neu h-10 rounded-xl grid place-items-center">
          <Menu size={16} />
        </button>
      )}
    </div>
  );

  return (
    <div className="flex gap-3 p-3 h-dvh overflow-hidden">
      <aside className="hidden lg:block panel shrink-0 overflow-hidden" style={{ borderRadius: 24 }}>
        {sidebarBody()}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: "spring", damping: 30 }} className="absolute left-3 top-3 bottom-3 panel w-[284px] overflow-hidden">
              <button aria-label="Close menu" className="absolute top-3.5 right-3 p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 z-10" onClick={() => setMobileOpen(false)}>
                <X size={18} />
              </button>
              {sidebarBody(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0 gap-3">
        {/* floating glass header */}
        <header className="glass shrink-0 z-30" style={{ borderRadius: 20 }}>
          <div className="flex items-center gap-2 px-3 sm:px-4 h-[64px] min-w-0">
            <button aria-label="Menu" className="lg:hidden p-2 -ml-1 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 shrink-0" onClick={() => setMobileOpen(true)}>
              <Menu size={19} />
            </button>
            <nav aria-label="Breadcrumb" className="hidden xl:block min-w-0 max-w-[220px]">
              <p className="display text-[14px] font-extrabold truncate">{crumbs.join("  /  ")}</p>
              <p className="text-[11.5px] muted font-medium -mt-0.5 truncate">{branch} · {restaurant.date}</p>
            </nav>
            <div className="hidden xl:flex items-center gap-1 p-1 rounded-full surface ml-3 shrink-0" role="group" aria-label="Business date">
              {["Today", "Yesterday"].map((d) => (
                <button key={d} onClick={() => { setDay(d); toast("Business date set", d); }} aria-pressed={day === d}
                  className={cn("px-3 h-7 rounded-full text-[12.5px] font-bold transition-all whitespace-nowrap", day === d ? "text-white" : "muted hover:text-current")}
                  style={day === d ? { background: "var(--ink)" } : undefined}>{d}</button>
              ))}
            </div>
            <div className="flex-1 min-w-2" />
            <button onClick={() => setPalette(true)} aria-label="Open search"
              className="neu-inset hidden md:flex items-center gap-2.5 rounded-full pl-4 pr-2.5 h-10 text-[13px] muted flex-1 min-w-0 max-w-[280px] surface hover:border-[var(--border-strong)]">
              <Search size={15} className="shrink-0" />
              <span className="truncate">Search bills, items, staff…</span>
              <kbd className="ml-auto text-[11px] border rounded-lg px-1.5 py-0.5 mono shrink-0 hidden lg:inline" style={{ borderColor: "var(--border)" }}>⌘K</kbd>
            </button>
            <button onClick={() => toast("Quick create", "Sale · PO · Expense · Staff")} aria-label="Quick create" className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-2xl text-white text-[13.5px] font-bold btn-shine hover:brightness-110 shrink-0" style={{ background: "var(--brand-gradient)" }}>
              <Plus size={16} strokeWidth={2.6} /> <span className="hidden xl:inline">New</span>
            </button>
            <span className="shrink-0"><ThemePill /></span>
            <button aria-label="Help" onClick={() => toast("Help centre", "Guides, shortcuts and support")} className="hidden md:grid w-10 h-10 place-items-center rounded-2xl hover:bg-black/5 dark:hover:bg-white/10 shrink-0"><CircleHelp size={18} /></button>
            <div className="relative shrink-0" data-pop>
              <button aria-label="Notifications" aria-expanded={notif} onClick={() => setNotif((v) => !v)} className="relative w-10 h-10 grid place-items-center rounded-2xl surface hover:border-[var(--border-strong)]">
                <Bell size={17} />
                <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-gradient-to-r from-rose-500 to-orange-400 ring-2 ring-white dark:ring-transparent" />
              </button>
              <AnimatePresence>
                {notif && (
                  <motion.div initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} className="glass absolute right-0 mt-2 w-[360px] max-w-[calc(100vw-2rem)] rounded-3xl p-2 z-50">
                    <p className="display px-3 py-2.5 text-[13.5px] font-extrabold">Notifications <span className="muted font-semibold">· {alerts.length} active</span></p>
                    <ul className="max-h-[320px] overflow-y-auto scroll-thin">
                      {alerts.slice(0, 5).map((a) => (
                        <li key={a.id}>
                          <Link href="/alerts" onClick={() => setNotif(false)} className="block px-3 py-2.5 rounded-2xl hover:bg-black/5 dark:hover:bg-white/10">
                            <p className="text-[13px] font-bold">{a.title}</p>
                            <p className="text-[12px] muted truncate">{a.desc} · {a.ago}</p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link href="/alerts" onClick={() => setNotif(false)} className="block text-center text-[13px] font-bold py-2.5 rounded-2xl hover:bg-black/5 dark:hover:bg-white/10" style={{ color: "var(--brand)" }}>Open alert inbox</Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="relative shrink-0" data-pop>
              <button onClick={() => setAccount((v) => !v)} aria-label="Account" aria-expanded={account} className="flex items-center gap-2 pl-1 pr-1.5 py-1 rounded-2xl hover:bg-black/5 dark:hover:bg-white/10">
                <span className="w-9 h-9 rounded-2xl grid place-items-center text-white text-[12px] font-extrabold ring-2 ring-white dark:ring-transparent shadow-md" style={{ background: "var(--brand-gradient)" }}>AK</span>
              </button>
              <AnimatePresence>
                {account && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="glass absolute right-0 mt-2 w-[240px] rounded-2xl p-1.5 z-50">
                    <div className="px-3 py-2.5">
                      <p className="text-[13.5px] font-extrabold">Alex Kapoor</p>
                      <p className="text-[12px] muted">Owner · Tasty Trails</p>
                    </div>
                    {[
                      { icon: UserIcon, label: "Profile", href: "/users" },
                      { icon: SettingsIcon, label: "Settings", href: "/settings" },
                    ].map((m) => (
                      <Link key={m.label} href={m.href} onClick={() => setAccount(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold hover:bg-black/5 dark:hover:bg-white/10">
                        <m.icon size={15} className="muted" /> {m.label}
                      </Link>
                    ))}
                    <button onClick={() => { setAccount(false); toast("Signed out (demo)", "Session kept for review"); }} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold hover:bg-black/5 dark:hover:bg-white/10">
                      <LogOut size={15} className="muted" /> Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto scroll-thin min-h-0 pb-8">
          <div className="max-w-[1460px] mx-auto w-full px-1 sm:px-2">{children}</div>
        </main>
      </div>

      <Palette open={palette} onClose={() => setPalette(false)} />
    </div>
  );
}

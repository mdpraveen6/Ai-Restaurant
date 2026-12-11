"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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

function Logo({ compact }: { compact: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5 h-16 shrink-0 group", compact ? "justify-center px-0 w-full" : "px-4")}>
      <span
        className="relative grid place-items-center w-[34px] h-[34px] rounded-[10px] shrink-0 shadow-[0_4px_12px_-4px_rgba(17,19,24,0.5)]"
        style={{ background: "var(--ink)", color: "var(--card)" }}
      >
        <UtensilsCrossed size={17} strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="leading-none min-w-0">
          <span className="display block text-[14.5px] font-semibold tracking-[-0.015em] truncate">Restaurant OS</span>
          <span className="block text-[9.5px] font-semibold uppercase tracking-[0.16em] muted mt-1.5 truncate">Command centre</span>
        </span>
      )}
    </Link>
  );
}

function ThemePill() {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  if (!mounted) return <span className="w-[92px] h-8 rounded-lg surface" />;
  const opts = [
    { id: "light", icon: Sun }, { id: "dark", icon: Moon }, { id: "system", icon: Monitor },
  ] as const;
  return (
    <div
      className="flex items-center gap-0.5 p-0.5 rounded-lg"
      style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
      role="group"
      aria-label="Theme"
    >
      {opts.map((o) => {
        const Icon = o.icon;
        const active = theme === o.id;
        return (
          <button
            key={o.id}
            aria-label={`${o.id} theme`}
            aria-pressed={active}
            onClick={() => setTheme(o.id)}
            className={cn("relative w-7 h-7 grid place-items-center rounded-[7px] transition-colors", active ? "text-[var(--brand)]" : "muted hover:text-[var(--text)]")}
            style={active ? { background: "var(--card)", boxShadow: "var(--shadow-xs)" } : undefined}
          >
            <Icon size={13.5} className="relative" />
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
  const close = useCallback(() => { setQ(""); onClose(); }, [onClose]);
  useEffect(() => {
    if (!open) return;
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [open, close]);
  if (!open) return null;
  const go = (href: string, label: string) => { close(); router.push(href); toast(`Opening ${label}`, href); };
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center pt-[12vh] px-4" role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px]" onClick={close} />
      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative w-full max-w-[580px] rounded-xl overflow-hidden"
        style={{ background: "var(--card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-elevated)" }}
      >
        <div className="flex items-center gap-3 px-4 border-b" style={{ borderColor: "var(--border)" }}>
          <Search size={16} className="muted" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Jump to, or ask…  (try “payroll”, “cash”, “stock”)" style={{ outline: "none" }} className="flex-1 h-13 bg-transparent text-[14px]" aria-label="Search" />
          <kbd className="text-[10.5px] border rounded-md px-1.5 py-0.5 muted mono" style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}>ESC</kbd>
        </div>
        <div className="p-2 max-h-[340px] overflow-y-auto scroll-thin">
          <p className="px-2.5 pt-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] muted">Pages</p>
          {pages.map((r) => (
            <button key={r.href} onClick={() => go(r.href, r.label)} className="w-full text-left px-2.5 py-2.5 rounded-lg text-[13px] font-medium hover:bg-[var(--card-elev)] flex items-center gap-2.5">
              <Command size={13.5} className="muted" /> {r.label}
              <span className="ml-auto text-[11px] muted">{r.group}</span>
            </button>
          ))}
          {pages.length === 0 && <p className="px-3 py-6 text-sm muted text-center">No matches.</p>}
          <p className="px-2.5 pt-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] muted">Quick actions</p>
          <div className="grid grid-cols-2 gap-1 px-0.5 pb-1">
            {[["New sale", "/pos"], ["Close the day", "/cash-closing"], ["Count stock", "/inventory"], ["Run payroll", "/payroll"]].map(([l, h]) => (
              <button key={l} onClick={() => go(h, l)} className="text-left px-2.5 py-2.5 rounded-lg text-[12.5px] font-medium surface hover:bg-[var(--card-elev)]">{l}</button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const [openPopover, setOpenPopover] = useState<"notifications" | "account" | null>(null);
  const [branch, setBranch] = useState(restaurant.branch);
  const [branchOpen, setBranchOpen] = useState(false);
  const [day, setDay] = useState("Today");

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette(true); }
      if (e.key === "Escape") { setOpenPopover(null); setBranchOpen(false); }
    };
    // Dismiss floating panels on outside click so they never trap/block content
    const outside = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest?.("[data-pop]")) {
        setOpenPopover(null); setBranchOpen(false);
      }
    };
    window.addEventListener("keydown", fn);
    document.addEventListener("pointerdown", outside);
    return () => { window.removeEventListener("keydown", fn); document.removeEventListener("pointerdown", outside); };
  }, []);

  const currentNav = NAV.flatMap((s) => s.items).find((i) => i.href === pathname);
  const crumbs = currentNav
    ? [currentNav.label]
    : pathname === "/"
      ? ["Dashboard"]
      : pathname.slice(1).split("-").map((w) => w[0].toUpperCase() + w.slice(1));

  const sidebarBody = (isMobile = false) => {
    const compact = collapsed && !isMobile;
    return (
      <div className={cn("flex flex-col h-full", compact ? "w-[76px]" : "w-[264px]")}>
        <div className={cn("flex items-center", compact ? "justify-center" : "justify-between pr-3")}>
          <Logo compact={compact} />
          {!compact && !isMobile && (
            <button aria-label="Collapse sidebar" onClick={() => setCollapsed(true)} className="w-7 h-7 grid place-items-center rounded-md muted hover:text-[var(--text)] hover:bg-[var(--card-elev)] transition-colors">
              <ChevronsLeft size={15} />
            </button>
          )}
        </div>

        {!compact && (
          <div className="mx-3 mt-0.5 mb-3 relative" data-pop>
            <button
              aria-haspopup="listbox"
              aria-expanded={branchOpen}
              onClick={() => setBranchOpen((v) => !v)}
              className="w-full rounded-[10px] px-2.5 py-2 flex items-center gap-2.5 text-left transition-colors hover:bg-[var(--card-elev)]"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <span className="w-7 h-7 rounded-lg grid place-items-center text-[10px] font-semibold shrink-0" style={{ background: "var(--ink-gradient)", color: "var(--card)" }}>TT</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[9.5px] font-semibold uppercase tracking-[0.09em] muted">Tasty Trails · Nashik</span>
                <span className="block text-[12.5px] font-medium truncate mt-0.5">{branch}</span>
              </span>
              <ChevronDown size={14} className="muted shrink-0" />
            </button>
            {branchOpen && (
              <ul role="listbox" className="absolute z-40 mt-1.5 w-full rounded-[10px] p-1 text-[12.5px]" style={{ background: "var(--card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-pop)" }}>
                {restaurant.branches.map((b) => (
                  <li key={b}>
                    <button
                      role="option"
                      aria-selected={b === branch}
                      onClick={() => { setBranch(b); setBranchOpen(false); toast("Branch switched", b); }}
                      className={cn("w-full text-left px-2.5 py-2 rounded-md font-medium", b === branch ? "text-[var(--brand)]" : "hover:bg-[var(--card-elev)]")}
                      style={b === branch ? { background: "color-mix(in srgb, var(--brand) 7%, transparent)" } : undefined}
                    >
                      {b}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <nav aria-label="Primary" className="flex-1 overflow-y-auto scroll-thin px-2.5 pb-4" onClick={() => setMobileOpen(false)}>
          {NAV.map((sec, si) => (
            <div key={sec.title} className={cn(si > 0 && "mt-5")}>
              {!compact && (
                <p className="px-2.5 mb-1.5 text-[9.5px] font-semibold uppercase tracking-[0.13em]" style={{ color: "var(--faint)" }}>{sec.title}</p>
              )}
              <ul className="space-y-0.5">
                {sec.items.map((item) => {
                  const Icon = item.icon as React.ComponentType<{ size?: number; className?: string }>;
                  const active = pathname === item.href;
                  return (
                    <li key={item.href} className="relative">
                      <Link
                        href={item.href}
                        title={compact ? item.label : undefined}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative flex items-center gap-2.5 h-9 rounded-lg text-[12.5px] font-medium transition-colors",
                          compact ? "justify-center px-0" : "px-2.5",
                          active ? "text-[var(--brand)]" : "text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--card-elev)]"
                        )}
                        style={active ? { background: "color-mix(in srgb, var(--brand) 7%, transparent)" } : undefined}
                      >
                        {active && <span aria-hidden className="absolute left-0 top-2 bottom-2 w-[2px] rounded-full" style={{ background: "var(--brand)" }} />}
                        <Icon size={15.5} className="shrink-0" />
                        {!compact && <span className="truncate flex-1">{item.label}</span>}
                        {!compact && item.badge && (
                          <span
                            className="text-[10px] font-semibold rounded-full px-1.5 min-w-[18px] h-[18px] grid place-items-center tabular-nums"
                            style={active
                              ? { background: "var(--brand-solid)", color: "#fff" }
                              : { background: "var(--card-elev)", color: "var(--muted)", border: "1px solid var(--border)" }}
                          >
                            {item.badge}
                          </span>
                        )}
                        {compact && item.badge && (
                          <span aria-hidden className="absolute top-1.5 right-2.5 w-1.5 h-1.5 rounded-full" style={{ background: "var(--brand)" }} />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {compact && (
          <div className="p-3 border-t" style={{ borderColor: "var(--border)" }}>
            <button aria-label="Expand sidebar" onClick={() => setCollapsed(false)} className="w-full h-9 rounded-lg grid place-items-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--card-elev)] transition-colors">
              <Menu size={16} />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-dvh overflow-hidden">
      <aside
        className="hidden lg:flex shrink-0 flex-col overflow-hidden border-r"
        style={{ width: collapsed ? 76 : 264, background: "var(--sidebar)", borderColor: "var(--border)", transition: "width 0.2s ease" }}
      >
        {sidebarBody()}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 32, stiffness: 380 }}
              className="absolute left-0 top-0 bottom-0 w-[280px] overflow-hidden border-r"
              style={{ background: "var(--sidebar)", borderColor: "var(--border)" }}
            >
              <button aria-label="Close menu" className="absolute top-4 right-3 p-1.5 rounded-md text-[var(--muted)] hover:bg-[var(--card-elev)] z-10" onClick={() => setMobileOpen(false)}>
                <X size={17} />
              </button>
              {sidebarBody(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0">
        <header
          className="shrink-0 z-30 border-b"
          style={{
            borderColor: "var(--border)",
            background: "color-mix(in srgb, var(--card) 92%, transparent)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
          }}
        >
          <div className="flex items-center gap-2 px-4 sm:px-5 lg:px-6 h-16 min-w-0">
            <button aria-label="Menu" className="lg:hidden p-1.5 -ml-1 rounded-md text-[var(--muted)] hover:bg-[var(--card-elev)] shrink-0" onClick={() => setMobileOpen(true)}>
              <Menu size={18} />
            </button>
            <nav aria-label="Breadcrumb" className="hidden lg:block min-w-0 max-w-[240px]">
              <p className="display text-[13.5px] font-semibold truncate">{crumbs.join("  /  ")}</p>
              <p className="hidden xl:block text-[11px] muted -mt-0.5 truncate">{branch} · {restaurant.date}</p>
            </nav>
            <div className="hidden 2xl:flex items-center gap-0.5 p-0.5 rounded-lg ml-2 shrink-0" style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }} role="group" aria-label="Business date">
              {["Today", "Yesterday"].map((d) => (
                <button
                  key={d}
                  onClick={() => { setDay(d); toast("Business date set", d); }}
                  aria-pressed={day === d}
                  className={cn("px-3 h-7 rounded-[7px] text-[11.5px] font-medium transition-all whitespace-nowrap", day === d ? "text-[var(--text)]" : "muted hover:text-[var(--text)]")}
                  style={day === d ? { background: "var(--card)", boxShadow: "var(--shadow-xs)" } : undefined}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="flex-1 min-w-2" />
            <button
              onClick={() => setPalette(true)}
              aria-label="Open search"
              className="hidden md:flex items-center gap-2 rounded-lg px-3 h-9 text-[12.5px] muted flex-1 min-w-0 max-w-[300px] transition-colors hover:border-[var(--border-strong)]"
              style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
            >
              <Search size={14.5} className="shrink-0" />
              <span className="truncate">Search bills, items, staff…</span>
              <kbd className="ml-auto text-[10px] border rounded px-1.5 py-0.5 mono shrink-0 hidden lg:inline" style={{ borderColor: "var(--border)", background: "var(--card)" }}>⌘K</kbd>
            </button>
            <button
              onClick={() => toast("Quick create", "Sale · PO · Expense · Staff")}
              aria-label="Quick create"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-white text-[12.5px] font-semibold hover:brightness-110 transition-all shrink-0"
              style={{ background: "var(--brand-solid)", boxShadow: "0 1px 2px rgba(16,24,40,0.12)" }}
            >
              <Plus size={15} strokeWidth={2.4} /> <span className="hidden xl:inline">New</span>
            </button>
            <span className="shrink-0 ml-0.5"><ThemePill /></span>
            <button aria-label="Help" onClick={() => toast("Help centre", "Guides, shortcuts and support")} className="hidden md:grid w-9 h-9 place-items-center rounded-lg text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--card-elev)] shrink-0"><CircleHelp size={17} /></button>
            <div className="relative shrink-0" data-pop>
              <button aria-label="Notifications" aria-expanded={openPopover === "notifications"} onClick={() => setOpenPopover((v) => (v === "notifications" ? null : "notifications"))} className="relative w-9 h-9 grid place-items-center rounded-lg text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--card-elev)] transition-colors">
                <Bell size={16.5} />
                <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-rose-500 ring-2 ring-[var(--card)]" />
              </button>
              <AnimatePresence>
                {openPopover === "notifications" && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 mt-2 w-[360px] max-w-[calc(100vw-2rem)] rounded-xl p-1.5 z-50"
                    style={{ background: "var(--card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-elevated)" }}
                  >
                    <p className="display px-2.5 py-2 text-[12.5px] font-semibold">Notifications <span className="muted font-normal">· {alerts.length} active</span></p>
                    <ul className="max-h-[320px] overflow-y-auto scroll-thin">
                      {alerts.slice(0, 5).map((a) => (
                        <li key={a.id}>
                          <Link href="/alerts" onClick={() => setOpenPopover(null)} className="block px-2.5 py-2 rounded-lg hover:bg-[var(--card-elev)]">
                            <p className="text-[12.5px] font-medium">{a.title}</p>
                            <p className="text-[11.5px] muted truncate mt-0.5">{a.desc} · {a.ago}</p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link href="/alerts" onClick={() => setOpenPopover(null)} className="block text-center text-[12.5px] font-medium py-2 rounded-lg hover:bg-[var(--card-elev)]" style={{ color: "var(--brand)" }}>Open alert inbox</Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="relative shrink-0" data-pop>
              <button onClick={() => setOpenPopover((v) => (v === "account" ? null : "account"))} aria-label="Account" aria-expanded={openPopover === "account"} className="flex items-center gap-2 p-0.5 rounded-lg hover:bg-[var(--card-elev)] transition-colors">
                <span className="w-8 h-8 rounded-lg grid place-items-center text-white text-[11px] font-semibold" style={{ background: "var(--brand-solid)" }}>AK</span>
              </button>
              <AnimatePresence>
                {openPopover === "account" && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 mt-2 w-[236px] rounded-xl p-1.5 z-50"
                    style={{ background: "var(--card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-elevated)" }}
                  >
                    <div className="px-2.5 py-2.5 border-b mb-1" style={{ borderColor: "var(--border)" }}>
                      <p className="text-[13px] font-semibold">Alex Kapoor</p>
                      <p className="text-[11.5px] muted mt-0.5">Owner · Tasty Trails</p>
                    </div>
                    {[
                      { icon: UserIcon, label: "Profile", href: "/users" },
                      { icon: SettingsIcon, label: "Settings", href: "/settings" },
                    ].map((m) => (
                      <Link key={m.label} href={m.href} onClick={() => setOpenPopover(null)} className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[12.5px] font-medium hover:bg-[var(--card-elev)]">
                        <m.icon size={14.5} className="muted" /> {m.label}
                      </Link>
                    ))}
                    <button onClick={() => { setOpenPopover(null); toast("Signed out (demo)", "Session kept for review"); }} className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[12.5px] font-medium hover:bg-[var(--card-elev)]">
                      <LogOut size={14.5} className="muted" /> Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main ref={mainRef} className="flex-1 overflow-y-auto scroll-thin min-h-0">
          <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-5 lg:px-6 py-5 lg:py-6 pb-10">{children}</div>
        </main>
      </div>

      <Palette open={palette} onClose={() => setPalette(false)} />
    </div>
  );
}

"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";

type Toast = { id: number; title: string; sub?: string; type?: "success" | "info" | "error" };
const Ctx = createContext<(t: Omit<Toast, "id">) => void>(() => {});

export const useToast = () => useContext(Ctx);

let seq = 1;

const typeIcons = {
  success: { icon: CheckCircle2, bg: "var(--good-bg)", text: "var(--good)" },
  info: { icon: Info, bg: "var(--info-bg)", text: "var(--info)" },
  error: { icon: AlertCircle, bg: "var(--bad-bg)", text: "var(--bad)" },
};

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const { icon: Icon, bg, text } = typeIcons[toast.type ?? "info"];
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.98 }}
      className="rounded-xl px-3.5 py-3 flex items-start gap-3 min-w-[300px] max-w-[440px] pointer-events-auto"
      style={{ background: "var(--card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-pop)" }}
    >
      <span className="w-8 h-8 rounded-lg grid place-items-center shrink-0" style={{ background: bg }}>
        <Icon size={16} style={{ color: text }} />
      </span>
      <div className="flex-1 min-w-0">
        <span className="block text-[12.5px] font-medium leading-snug">{toast.title}</span>
        {toast.sub ? <span className="block text-[11.5px] muted mt-0.5">{toast.sub}</span> : null}
      </div>
      <button
        onClick={onClose}
        className="shrink-0 w-7 h-7 rounded-md hover:bg-[var(--card-elev)] grid place-items-center transition-colors"
        aria-label="Dismiss"
      >
        <X size={13} className="muted" />
      </button>
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = seq++;
    setItems((arr) => [...arr.slice(-2), { ...t, id }]);
    setTimeout(() => setItems((arr) => arr.filter((x) => x.id !== id)), 3500);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[90] flex flex-col items-center gap-2 pointer-events-none" aria-live="polite">
        <AnimatePresence>
          {items.map((t) => (
            <ToastItem key={t.id} toast={t} onClose={() => setItems((arr) => arr.filter((x) => x.id !== t.id))} />
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

// Simple static toaster used from layout (no context needed for basic demo feedback)
export function Toaster() {
  return <ToastHost />;
}

type Win = typeof window & { __toast?: (t: Omit<Toast, "id">) => void };
function ToastHost() {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(() => {
    (window as Win).__toast = (t) => {
      const id = seq++;
      setItems((arr) => [...arr.slice(-2), { ...t, id }]);
      setTimeout(() => setItems((arr) => arr.filter((x) => x.id !== id)), 3500);
    };
  }, []);
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] flex flex-col items-center gap-2 pointer-events-none" aria-live="polite">
      <AnimatePresence>
        {items.map((t) => (
          <ToastItem key={t.id} toast={t} onClose={() => setItems((arr) => arr.filter((x) => x.id !== t.id))} />
        ))}
      </AnimatePresence>
    </div>
  );
}

export function toast(title: string, sub?: string, type: "success" | "info" | "error" = "info") {
  (window as Win).__toast?.({ title, sub, type });
}

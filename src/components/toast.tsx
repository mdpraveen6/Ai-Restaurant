"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info } from "lucide-react";

type Toast = { id: number; title: string; sub?: string };
const Ctx = createContext<(t: Omit<Toast, "id">) => void>(() => {});

export const useToast = () => useContext(Ctx);

let seq = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = seq++;
    setItems((arr) => [...arr.slice(-2), { ...t, id }]);
    setTimeout(() => setItems((arr) => arr.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[90] flex flex-col items-center gap-2 pointer-events-none" aria-live="polite">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} className="glass toast-in rounded-2xl px-4 py-3 flex items-center gap-2.5 min-w-[280px] max-w-[420px]">
              <span className="w-8 h-8 rounded-xl grid place-items-center text-white shrink-0" style={{ background: "var(--brand-gradient)" }}>
                <CheckCircle2 size={16} />
              </span>
              <span>
                <span className="block text-[13px] font-bold">{t.title}</span>
                {t.sub ? <span className="block text-[12px] muted">{t.sub}</span> : null}
              </span>
            </motion.div>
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

import { useEffect } from "react";
type Win = typeof window & { __toast?: (t: Omit<Toast, "id">) => void };
function ToastHost() {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(() => {
    (window as Win).__toast = (t) => {
      const id = seq++;
      setItems((arr) => [...arr.slice(-2), { ...t, id }]);
      setTimeout(() => setItems((arr) => arr.filter((x) => x.id !== id)), 3200);
    };
  }, []);
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] flex flex-col items-center gap-2 pointer-events-none" aria-live="polite">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass rounded-2xl px-4 py-3 flex items-center gap-2.5 min-w-[280px] max-w-[calc(100vw-2rem)]">
            <span className="w-8 h-8 rounded-xl grid place-items-center text-white shrink-0" style={{ background: "var(--brand-gradient)" }}>
              <Info size={16} />
            </span>
            <span>
              <span className="block text-[13px] font-bold">{t.title}</span>
              {t.sub ? <span className="block text-[12px] muted">{t.sub}</span> : null}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function toast(title: string, sub?: string) {
  (window as Win).__toast?.({ title, sub });
}

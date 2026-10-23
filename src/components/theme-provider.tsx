"use client";

import { ThemeProvider as NextThemeProvider } from "next-themes";
import { useSyncExternalStore, type ReactNode } from "react";

const noop = () => () => {};

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemeProvider attribute="class" defaultTheme="light" storageKey="restaurant-os-theme-v2" enableSystem disableTransitionOnChange>
      {children}
    </NextThemeProvider>
  );
}

export function useMounted() {
  return useSyncExternalStore(noop, () => true, () => false);
}

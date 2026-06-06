import type { ReactNode } from "react";

import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";

/**
 * App shell: safe-area header, scrollable main content (the only place that
 * bounces/scrolls — body overscroll is locked), and the fixed bottom nav.
 */
export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-10 flex h-[100dvh] flex-col">
      <Header />
      <main className="flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto w-full max-w-3xl px-4 py-6">{children}</div>
      </main>
      <BottomNav />
    </div>
  );
}

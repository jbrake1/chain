import { Wordmark } from "@/components/layout/Wordmark";

/**
 * Top app header. Respects the top safe-area inset (notch / status bar) so it
 * sits correctly inside a mobile WebView without breaking desktop.
 */
export function Header() {
  return (
    <header
      className="sticky top-0 z-30 border-b border-border bg-cream/85 backdrop-blur-sm"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        <Wordmark />
      </div>
    </header>
  );
}

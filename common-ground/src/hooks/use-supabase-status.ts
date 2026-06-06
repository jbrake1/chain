import { useEffect, useState } from "react";
import { isSupabaseConfigured } from "@/lib/supabase";

export type SupabaseStatus = "checking" | "connected" | "unconfigured" | "error";

/**
 * Lightweight connectivity probe for the scaffold. Hits the Supabase Auth
 * health endpoint (no auth required beyond the anon key) so the Dashboard can
 * show a clear connected / unconfigured / error state instead of a blank flash.
 */
export function useSupabaseStatus(): SupabaseStatus {
  const [status, setStatus] = useState<SupabaseStatus>(
    isSupabaseConfigured ? "checking" : "unconfigured"
  );

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setStatus("unconfigured");
      return;
    }

    let cancelled = false;
    const url = import.meta.env.VITE_SUPABASE_URL;
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    fetch(`${url}/auth/v1/health`, {
      headers: { apikey: anonKey },
      signal: controller.signal,
    })
      .then((res) => {
        if (cancelled) return;
        setStatus(res.ok ? "connected" : "error");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      })
      .finally(() => clearTimeout(timeout));

    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(timeout);
    };
  }, []);

  return status;
}

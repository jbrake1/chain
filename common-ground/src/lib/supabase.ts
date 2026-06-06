import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * Single shared Supabase client, typed against the generated `Database` schema.
 * URL + anon key come exclusively from `.env` — never hard-coded (CLAUDE.md
 * hard rule: no secrets in code). The anon/publishable key is safe in the
 * client; the service-role key must never appear here.
 */

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** True only when both required env vars are present and non-placeholder. */
export const isSupabaseConfigured =
  Boolean(url) &&
  Boolean(anonKey) &&
  !url.includes("your-project-ref") &&
  !anonKey.includes("your-anon-public-key");

if (!isSupabaseConfigured) {
  // Surfaced clearly in dev; the UI also shows a configuration state.
  console.warn(
    "[supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set. " +
      "Copy .env.example to .env and add your project values."
  );
}

export const supabase: SupabaseClient<Database> = createClient<Database>(
  // Fall back to harmless placeholders so the client constructs without
  // throwing when env is missing; the configured flag gates real usage.
  url || "https://placeholder.supabase.co",
  anonKey || "placeholder-anon-key",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

/** The one shared Storage bucket all uploads write to (data-model.md). */
export const STORAGE_BUCKET = "uploads";

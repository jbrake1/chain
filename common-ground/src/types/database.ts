/**
 * Supabase database types.
 *
 * In later builds (once tables exist) this file is REGENERATED from the live
 * schema with:
 *
 *   npx supabase gen types typescript --project-id <ref> > src/types/database.ts
 *
 * For Build 0 (scaffold) no tables exist yet, so this is a minimal, valid
 * placeholder that gives the typed client (`SupabaseClient<Database>`) something
 * to bind to. Do not hand-edit table shapes here once generation is wired up.
 */
export interface Database {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

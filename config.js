/* ============================================================
   VibeCity — public configuration
   Fill both values to switch from per-browser storage to the shared
   Supabase database (see README, "База данных").

   The anon key is MEANT to be public: it only allows what the access
   rules in supabase/schema.sql allow. Never put the service_role key
   here or anywhere in this repository.
   ============================================================ */
window.VC_CONFIG = {
    supabaseUrl: '',
    supabaseAnonKey: ''
};

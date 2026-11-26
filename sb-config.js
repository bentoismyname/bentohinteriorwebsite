/* Supabase connection for the ebook download list (home page form) and the admin page (/admin).
   Paste the two values from Supabase: Project Settings > API (or Data API).
   The anon / publishable key is meant to be public; the database rules (setup.sql) only let visitors ADD a row,
   and only Benjamin's login can READ the list. Never put the service_role / secret key here. */
window.SB_CONFIG = {
  url: 'https://pzowsolpovgbrdzrnwkn.supabase.co',
  key: 'sb_publishable_O3B8M5LBVG7d5iWS4_X3IA_F9PnizTM'   // publishable key (safe to be public)
};

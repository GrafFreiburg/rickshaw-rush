/* =====================================================================
   RICKSHAW RUSH – Einstellungen
   ---------------------------------------------------------------------
   Online-Bestenliste (für die ganze Klasse):
   1. Kostenloses Projekt bei https://supabase.com anlegen (Region: Frankfurt)
   2. Datei supabase-setup.sql im SQL-Editor ausführen
   3. Unten die Project-URL und den "Publishable key" (bzw. "anon public")
      eintragen – beides steht unter Project Settings → API Keys / Data API.
   Bleiben die Felder leer, gibt es nur eine Bestenliste pro Gerät.
   ===================================================================== */
window.RR_CONFIG = {
  supabaseUrl: "",   // z. B. "https://abcdefgh.supabase.co"
  supabaseKey: "",   // z. B. "sb_publishable_..." oder "eyJhbGciOi..."

  // Optional: Standard-Klassencode, falls der Link keinen ?klasse=... enthält
  defaultClass: "",
};

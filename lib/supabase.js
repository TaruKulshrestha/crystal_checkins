import { createClient } from "@supabase/supabase-js";

let client;

// Server-only client. The service role key never reaches the browser;
// every read and write goes through an API route that checks the session first.
export function db() {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Supabase env vars are missing");
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}

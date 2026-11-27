import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * The fixed realtime channel both devices join. No pairing step, no QR code:
 * opening the same URL on the projector and the phone puts them on this
 * channel automatically.
 */
export const SESSION_ID = 'cv-presentation-sohail-asim' + (import.meta.env.DEV ? '-dev' : '')
// ↑ the local dev server uses its own channel, so testing on a laptop can
//   never move the slides of the real, live presentation.

/*
 * Only the *publishable* (anon) key is ever used here — it is designed to be
 * shipped in client bundles. Never put a service-role key in this file.
 *
 * Values come from VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. The fallbacks
 * are this project's own public URL + publishable key, so a static deploy
 * works even if the host's env vars were forgotten the night before.
 */
const FALLBACK_URL = 'https://rvfoccdsjtppsjyruvaj.supabase.co'
const FALLBACK_KEY = 'sb_publishable_4pePu63p03v8t94d89U-ow_yBV8Eue1'

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || FALLBACK_URL
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || FALLBACK_KEY

let client: SupabaseClient | null = null

/** Lazily created singleton; returns null (offline mode) if creation fails. */
export const getSupabase = (): SupabaseClient | null => {
  if (client) return client
  try {
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      realtime: { params: { eventsPerSecond: 20 } },
    })
  } catch (err) {
    console.error('[realtime] could not create Supabase client', err)
    client = null
  }
  return client
}

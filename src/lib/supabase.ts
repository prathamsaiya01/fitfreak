import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Create a real client only when configuration is present. Otherwise export
// a lightweight stub that implements the auth methods used by the app so
// the UI can still render and surface errors instead of crashing.
let supabaseClient: any;
if (isSupabaseConfigured) {
  supabaseClient = createClient(supabaseUrl as string, supabaseAnonKey as string, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
} else {
  // Minimal stub to satisfy callers in the app. Each method returns a
  // predictable resolved value so callers can handle absent configuration.
  supabaseClient = {
    auth: {
      async getSession() {
        return { data: { session: null } };
      },
      onAuthStateChange(_cb: any) {
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
      async signInWithPassword() {
        return { error: { message: 'Supabase is not configured' } };
      },
      async signInWithOAuth() {
        return { error: { message: 'Supabase is not configured' } };
      },
      async signUp() {
        return { data: { user: null }, error: { message: 'Supabase is not configured' } };
      },
      async signOut() {
        return { error: { message: 'Supabase is not configured' } };
      },
      async resetPasswordForEmail() {
        return { error: { message: 'Supabase is not configured' } };
      },
      async exchangeCodeForSession() {
        return { data: { session: null }, error: { message: 'Supabase is not configured' } };
      },
    },
  };
}

export const supabase = supabaseClient;

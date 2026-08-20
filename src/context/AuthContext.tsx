import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import type { Provider, Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import type { UserProfile } from '@/types';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, username: string) => Promise<{ error: string | null }>;
  signInWithProvider: (provider: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: (uid?: string) => Promise<void>;
  updateProfile: (changes: Partial<UserProfile>) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const PROFILE_COLUMNS = 'id, username, avatar_url, level, xp, coins, total_steps, total_calories, total_distance, streak, height, weight, created_at';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (uid: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('id', uid)
      .maybeSingle();

    if (error) {
      console.error('Profile load error:', error.message);
      return;
    }

    if (data) {
      setProfile(data as UserProfile);
    } else {
      const { data: newProfile, error: insertError } = await supabase
        .from('profiles')
        .insert({ id: uid })
        .select(PROFILE_COLUMNS)
        .maybeSingle();

      if (insertError) {
        console.error('Profile create error:', insertError.message);
        return;
      }
      setProfile(newProfile as UserProfile);
    }
  }, []);

  const refreshProfile = useCallback(async (uid?: string) => {
    const profileUserId = uid ?? user?.id;
    if (profileUserId) await loadProfile(profileUserId);
  }, [user, loadProfile]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      // Supabase not configured: avoid calling network APIs and allow the
      // app UI to render. The auth methods will return errors handled by
      // callers (e.g., components will show toasts).
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      (async () => {
        setSession(newSession);
        setUser(newSession?.user ?? null);
        if (newSession?.user) {
          await loadProfile(newSession.user.id);
        } else {
          setProfile(null);
        }
      })();
    });

    return () => authListener.subscription.unsubscribe();
  }, [loadProfile]);

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured) return { error: 'Supabase is not configured' };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  };

  const signInWithProvider = async (provider: string) => {
    if (!isSupabaseConfigured) return { error: 'Supabase is not configured' };
    try {
      const redirectUrl = `${window.location.origin}/auth/callback`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: provider as Provider,
        options: {
          redirectTo: redirectUrl,
        },
      });
      return { error: error?.message ?? null };
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : String(err) };
    }
  };

  const signUp = async (email: string, password: string, username: string) => {
    if (!isSupabaseConfigured) return { error: 'Supabase is not configured' };
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { error: error.message };
    if (data.user) {
      await supabase.from('profiles').insert({ id: data.user.id, username });
    }
    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  const updateProfile = async (changes: Partial<UserProfile>) => {
    if (!profile || !user) return { error: 'Please log in to update your rewards.' };

    // Update the UI immediately; restore the previous profile if persistence fails.
    const previousProfile = profile;
    setProfile((current) => (current ? { ...current, ...changes } : current));

    if (!isSupabaseConfigured) return { error: null };

    const { data, error } = await supabase
      .from('profiles')
      .update(changes)
      .eq('id', user.id)
      .select(PROFILE_COLUMNS)
      .maybeSingle();

    if (error) {
      setProfile(previousProfile);
      return { error: error.message };
    }
    if (data) setProfile(data as UserProfile);
    return { error: null };
  };

  return (
    <AuthContext.Provider
      value={{ session, user, profile, loading, signIn, signUp, signOut, refreshProfile, updateProfile, signInWithProvider }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

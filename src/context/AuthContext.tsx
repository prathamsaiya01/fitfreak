import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import type { Provider, Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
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
  refreshProfile: () => Promise<void>;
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

  const refreshProfile = useCallback(async () => {
    if (user) await loadProfile(user.id);
  }, [user, loadProfile]);

  useEffect(() => {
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

  // Handle OAuth redirect callback (supabase returns tokens in the URL)
  useEffect(() => {
    const handleOAuthRedirect = async () => {
      try {
        const url = new URL(window.location.href);
        const hasAuthParams = url.searchParams.has('code');
        if (!hasAuthParams) return;

        const { data, error } = await supabase.auth.exchangeCodeForSession(window.location.href);
        if (error) {
          console.error('Error getting session from URL:', error.message);
          return;
        }

        if (data?.session) {
          setSession(data.session);
          setUser(data.session.user);
          await loadProfile(data.session.user.id);
        }

        // Clean up the URL to remove auth query params
        window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
      } catch (err: unknown) {
        console.error('OAuth redirect handling failed:', err instanceof Error ? err.message : String(err));
      }
    };

    handleOAuthRedirect();
  }, [loadProfile]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  };

  const signInWithProvider = async (provider: string) => {
    try {
      const envRedirect = import.meta.env.VITE_OAUTH_REDIRECT as string | undefined;
      const redirectPath = '/auth/callback';
      const redirectTo = envRedirect?.length ? envRedirect : `${window.location.origin}${redirectPath}`;
      const { error } = await supabase.auth.signInWithOAuth({ provider: provider as Provider, options: { redirectTo } });
      return { error: error?.message ?? null };
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : String(err) };
    }
  };

  const signUp = async (email: string, password: string, username: string) => {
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

  return (
    <AuthContext.Provider
      value={{ session, user, profile, loading, signIn, signUp, signOut, refreshProfile, signInWithProvider }}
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

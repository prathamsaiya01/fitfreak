import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    let active = true;

    const completeOAuth = async () => {
      const url = new URL(window.location.href);
      const code = url.searchParams.get('code');

      if (!code) {
        toast('Missing Google sign-in callback code.', 'error');
        navigate('/login', { replace: true });
        return;
      }

      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        toast(error.message, 'error');
        navigate('/login', { replace: true });
        return;
      }

      if (data.session?.user.id) {
        await refreshProfile(data.session.user.id);
      }

      if (!active) return;
      window.history.replaceState({}, document.title, '/auth/callback');
      navigate('/dashboard', { replace: true });
    };

    completeOAuth();

    return () => {
      active = false;
    };
  }, [navigate, refreshProfile, toast]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="glass-card p-8 flex items-center gap-3 text-white/80">
        <Loader2 className="w-5 h-5 animate-spin text-neon-green" />
        Completing Google sign-in...
      </div>
    </div>
  );
}

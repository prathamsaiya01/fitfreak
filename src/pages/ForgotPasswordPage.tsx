import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Mail } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/ui/Toast';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);

    try {
      const redirectTo = `${window.location.origin}/login`;
      // Supabase v2 API: resetPasswordForEmail accepts an object with email and options
      // Use the same pattern as other auth calls in this project
      const { error } = await supabase.auth.resetPasswordForEmail({
        email,
        options: { redirectTo },
      } as any);

      if (error) {
        toast(error.message, 'error');
      } else {
        toast('Password reset email sent. Check your inbox.', 'success');
        navigate('/login');
      }
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : String(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-24">
      <div className="glass-card p-8 sm:p-10 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-center">Reset your password</h2>
        <p className="text-sm text-white/60 mb-6 text-center">Enter your email and we'll send a password reset link.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-xl glass text-sm focus:outline-none focus:ring-2 focus:ring-neon-green/50 transition-all"
              required
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="btn-neon w-full flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Send reset email'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button onClick={() => navigate('/login')} className="text-sm text-white/60 hover:text-white">
            Back to sign in
          </button>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;

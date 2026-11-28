import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { dataService } from '../lib/dataService';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLive = dataService.isLiveBackend();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await dataService.signInAdmin(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen paper-texture flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#C59B43]/45 bg-[#FBF7F0] p-8 shadow-xl shadow-[#3B2621]/10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A232E] hover:underline mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Invitation
        </Link>

        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-[#7A232E]/10 text-[#7A232E] flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#3B2621]">
              Wedding Admin
            </h1>
            <p className="text-xs text-[#6E544C]">
              {isLive ? 'Protected by Supabase Auth' : 'Local Preview Mode (No Supabase .env yet)'}
            </p>
          </div>
        </div>

        {!isLive && (
          <div className="mt-4 rounded-xl bg-[#F4ECE0] border border-[#C59B43]/35 p-3 text-xs text-[#6E544C]">
            Supabase credentials are not configured in <code>.env</code> yet. Enter any email and a
            4+ character password to test the Admin Dashboard locally.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-[#982B36]/10 border border-[#982B36]/30 px-3.5 py-2.5 text-xs text-[#7A232E]">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="block text-xs uppercase tracking-wider text-[#6E544C] mb-1.5">
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="couple@example.com"
              className="w-full rounded-xl border border-[#C59B43]/40 bg-[#FBF7F0] px-4 py-2.5 text-sm focus:border-[#7A232E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs uppercase tracking-wider text-[#6E544C] mb-1.5">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#C59B43]/40 bg-[#FBF7F0] px-4 py-2.5 text-sm focus:border-[#7A232E] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#7A232E] py-3 text-sm font-medium text-[#FBF7F0] hover:bg-[#591620] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Sign In to Dashboard</span>
          </button>
        </form>
      </div>
    </div>
  );
}


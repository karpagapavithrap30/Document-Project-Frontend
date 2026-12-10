import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email.trim() || !form.password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07070b] text-white relative overflow-hidden flex items-center justify-center px-4 py-12">
      <div className="absolute inset-0 mesh-glow pointer-events-none" />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/15 bg-zinc-950/80 backdrop-blur-2xl shadow-2xl p-8">
        <div className="flex flex-col items-center text-center mb-8">
          <Link to="/" className="text-3xl font-extrabold tracking-tight mb-3 inline-flex items-center">
            <span>docvault</span>
            <span className="text-orange-500">.</span>
          </Link>
          <h1 className="text-xl font-bold text-white">Sign In to DocVault</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Access your validated documents and expiry alerts
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-2xl bg-rose-500/15 border border-rose-400/30 p-3.5 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-zinc-500 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="jane@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-white placeholder-zinc-500 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/60 focus:border-orange-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-zinc-500 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Enter your password"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-white placeholder-zinc-500 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/60 focus:border-orange-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 rounded-full bg-white hover:bg-zinc-200 disabled:opacity-60 text-zinc-950 font-bold text-sm shadow-lg transition-colors inline-flex items-center justify-center gap-2"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-zinc-400">
          Need an account?{' '}
          <Link to="/register" className="font-semibold text-white hover:text-orange-400">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}

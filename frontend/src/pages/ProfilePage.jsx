import { useEffect, useState } from 'react';
import { Calendar, Mail, User } from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user: cachedUser } = useAuth();
  const [profile, setProfile] = useState(cachedUser);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [profileRes, docsRes] = await Promise.all([
          apiClient.get('/auth/profile'),
          apiClient.get('/documents'),
        ]);
        setProfile(profileRes.data.user);
        setStats(docsRes.data.stats);
      } catch {
        // Keep cached profile if transient error occurs
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          User Profile<span className="text-orange-500">.</span>
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Account identity and document vault summary.
        </p>
      </div>

      <div className="rounded-3xl border border-white/15 bg-zinc-950/80 backdrop-blur-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-orange-500 to-fuchsia-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
            {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{profile?.name}</h2>
            <p className="text-sm text-zinc-400">{profile?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10">
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
            <User className="h-5 w-5 text-orange-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-zinc-400">Full Name</p>
              <p className="text-sm font-semibold text-white truncate">{profile?.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
            <Mail className="h-5 w-5 text-indigo-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-zinc-400">Email Address</p>
              <p className="text-sm font-semibold text-white truncate">{profile?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
            <Calendar className="h-5 w-5 text-emerald-400 shrink-0" />
            <div>
              <p className="text-xs text-zinc-400">Member Since</p>
              <p className="text-sm font-semibold text-white">
                {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '—'}
              </p>
            </div>
          </div>
        </div>

        {!loading && stats && (
          <div className="pt-4 border-t border-white/10">
            <h3 className="text-sm font-bold text-white mb-3">Vault Summary</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="rounded-2xl bg-white/[0.03] p-3.5 border border-white/10">
                <p className="text-xl font-extrabold text-white">{stats.totalDocuments}</p>
                <p className="text-xs text-zinc-400">Stored</p>
              </div>
              <div className="rounded-2xl bg-emerald-500/10 p-3.5 border border-emerald-400/20">
                <p className="text-xl font-extrabold text-emerald-300">{stats.validDocuments}</p>
                <p className="text-xs text-emerald-300/80">Valid</p>
              </div>
              <div className="rounded-2xl bg-amber-500/10 p-3.5 border border-amber-400/20">
                <p className="text-xl font-extrabold text-amber-300">
                  {stats.expiringSoonDocuments}
                </p>
                <p className="text-xs text-amber-300/80">Expiring Soon</p>
              </div>
              <div className="rounded-2xl bg-rose-500/10 p-3.5 border border-rose-400/20">
                <p className="text-xl font-extrabold text-rose-300">{stats.rejectedDocuments}</p>
                <p className="text-xs text-rose-300/80">Rejected</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

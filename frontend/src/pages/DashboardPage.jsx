import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Ban,
  Bell,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  XCircle,
} from 'lucide-react';
import apiClient from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, refreshUnreadCount, unreadNotifications } = useAuth();
  const [stats, setStats] = useState({
    totalDocuments: 0,
    validDocuments: 0,
    expiringSoonDocuments: 0,
    expiredDocuments: 0,
    rejectedDocuments: 0,
  });
  const [documents, setDocuments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [docsRes, notifRes] = await Promise.all([
          apiClient.get('/documents'),
          apiClient.get('/notifications'),
        ]);
        setStats(docsRes.data.stats);
        setDocuments(docsRes.data.documents || []);
        setNotifications((notifRes.data.notifications || []).slice(0, 5));
        await refreshUnreadCount();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [refreshUnreadCount]);

  const totalMonitored = stats.totalDocuments || 0;
  const complianceRate =
    totalMonitored > 0
      ? Math.round(((stats.validDocuments + stats.expiringSoonDocuments) / totalMonitored) * 100)
      : 100;

  const validPct = totalMonitored > 0 ? (stats.validDocuments / totalMonitored) * 100 : 0;
  const expiringPct =
    totalMonitored > 0 ? (stats.expiringSoonDocuments / totalMonitored) * 100 : 0;
  const expiredPct = totalMonitored > 0 ? (stats.expiredDocuments / totalMonitored) * 100 : 0;

  const statCards = [
    {
      label: 'Total Uploaded',
      sublabel: 'Accepted in vault',
      value: stats.totalDocuments,
      icon: FileText,
      to: '/documents',
      iconStyle: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
      hoverBorder: 'hover:border-indigo-400/40',
    },
    {
      label: 'Valid Documents',
      sublabel: '> 30 days left',
      value: stats.validDocuments,
      icon: CheckCircle2,
      to: '/documents',
      iconStyle: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
      hoverBorder: 'hover:border-emerald-400/40',
    },
    {
      label: 'Expiring Soon',
      sublabel: 'Within 30 days',
      value: stats.expiringSoonDocuments,
      icon: Clock,
      to: '/documents',
      iconStyle: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
      hoverBorder: 'hover:border-amber-400/40',
    },
    {
      label: 'Expired Documents',
      sublabel: 'Needs renewal',
      value: stats.expiredDocuments,
      icon: XCircle,
      to: '/documents',
      iconStyle: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
      hoverBorder: 'hover:border-rose-400/40',
    },
    {
      label: 'Rejected Attempts',
      sublabel: 'Blocked pre-storage',
      value: stats.rejectedDocuments,
      icon: Ban,
      to: '/validation-results',
      iconStyle: 'bg-orange-500/20 text-orange-300 border-orange-400/30',
      hoverBorder: 'hover:border-orange-400/40',
    },
  ];

  const upcomingExpiries = [...documents]
    .filter((d) => d.daysRemaining >= 0)
    .sort((a, b) => a.daysRemaining - b.daysRemaining)
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Editorial Dark Hero Window matching template */}
      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-zinc-950/80 backdrop-blur-2xl shadow-2xl">
        {/* Window Top Bar */}
        <div className="px-6 py-3 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          </div>
          <span className="text-[11px] font-medium uppercase tracking-widest text-zinc-500">
            Command Center
          </span>
        </div>

        <div
          className="relative p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"
          style={{
            background:
              'radial-gradient(55% 75% at 85% 25%, rgba(217, 70, 239, 0.22), transparent 65%), radial-gradient(45% 65% at 75% 85%, rgba(59, 130, 246, 0.24), transparent 65%), radial-gradient(40% 50% at 15% 80%, rgba(249, 115, 22, 0.14), transparent 60%)',
          }}
        >
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-zinc-300">
              <Sparkles className="h-3.5 w-3.5 text-orange-400" />
              DocVault Quality &amp; Expiry Intelligence
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Welcome back, {user?.name?.split(' ')[0] || 'User'}
              <span className="text-orange-500">.</span>
            </h1>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Sharp scans, verified dates, and automated alerts across 30-day, 15-day, 7-day, and
              due-date expiry milestones.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold shadow-lg transition-all"
              >
                <UploadCloud className="h-4 w-4" />
                Upload New Document
              </Link>
              <Link
                to="/documents"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-white text-xs font-semibold transition-colors"
              >
                <FileText className="h-4 w-4" />
                Browse Vault
              </Link>
            </div>
          </div>

          {/* Floating Compliance Glass Card */}
          <div className="rounded-2xl border border-white/15 bg-black/50 backdrop-blur-xl p-5 min-w-[250px] space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-emerald-400" />
                Vault Compliance
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                Active
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold tracking-tight text-white">
                {complianceRate}%
              </span>
              <span className="text-xs text-zinc-400">non-expired</span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-400 via-fuchsia-400 to-indigo-400 transition-all duration-500"
                style={{ width: `${complianceRate}%` }}
              />
            </div>
            <p className="text-[11px] text-zinc-400">
              {unreadNotifications > 0
                ? `${unreadNotifications} unread expiry alert${unreadNotifications === 1 ? '' : 's'} pending`
                : 'All expiry notifications are up to date'}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-500/15 border border-rose-400/30 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* 5 Metric Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, idx) => (
            <div
              key={idx}
              className="h-32 rounded-2xl bg-zinc-950/60 border border-white/10 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                to={card.to}
                className={`group rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl p-5 transition-all hover:bg-zinc-900/90 ${card.hoverBorder}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`h-10 w-10 rounded-xl border flex items-center justify-center ${card.iconStyle}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-3xl font-extrabold text-white group-hover:scale-105 transition-transform">
                    {card.value}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">{card.label}</p>
                    <p className="text-xs text-zinc-400">{card.sublabel}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-zinc-600 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Portfolio Health Distribution */}
      <div className="rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-orange-400" />
              Document Portfolio Health
            </h2>
            <p className="text-xs text-zinc-400">
              Live status breakdown across all stored documents in DocVault
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Valid ({stats.validDocuments})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              Expiring Soon ({stats.expiringSoonDocuments})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              Expired ({stats.expiredDocuments})
            </span>
          </div>
        </div>

        <div className="h-3 w-full rounded-full bg-white/10 overflow-hidden flex">
          {totalMonitored === 0 ? (
            <div className="w-full bg-white/10" />
          ) : (
            <>
              <div
                className="bg-emerald-400 transition-all duration-500"
                style={{ width: `${validPct}%` }}
                title={`Valid: ${stats.validDocuments}`}
              />
              <div
                className="bg-amber-400 transition-all duration-500"
                style={{ width: `${expiringPct}%` }}
                title={`Expiring Soon: ${stats.expiringSoonDocuments}`}
              />
              <div
                className="bg-rose-400 transition-all duration-500"
                style={{ width: `${expiredPct}%` }}
                title={`Expired: ${stats.expiredDocuments}`}
              />
            </>
          )}
        </div>
      </div>

      {/* Bottom 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monitored Documents */}
        <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-indigo-400" />
              <h2 className="font-bold text-white">Monitored Documents &amp; Renewals</h2>
            </div>
            <Link
              to="/documents"
              className="text-xs font-semibold text-zinc-300 hover:text-white inline-flex items-center gap-1"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {documents.length === 0 ? (
            <div className="p-12 text-center my-auto">
              <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/10 text-orange-400 flex items-center justify-center mx-auto mb-3">
                <FileCheck2 className="h-7 w-7" />
              </div>
              <p className="text-sm font-semibold text-white">Your DocVault is ready</p>
              <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
                Upload your first passport, license, visa, or certificate to run blur &amp; OCR
                checks and enable automated expiry tracking.
              </p>
              <Link
                to="/upload"
                className="mt-4 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold"
              >
                <UploadCloud className="h-3.5 w-3.5" />
                Upload First Document
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {(upcomingExpiries.length > 0 ? upcomingExpiries : documents.slice(0, 6)).map(
                (doc) => (
                  <Link
                    key={doc.id}
                    to={`/documents/${doc.id}`}
                    className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-white/[0.04] transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 text-zinc-300 flex items-center justify-center shrink-0">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {doc.documentName}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 mt-0.5">
                          <span className="px-2 py-0.5 rounded-full bg-white/10 text-zinc-200 font-medium text-[11px]">
                            {doc.documentType}
                          </span>
                          <span>Expires {new Date(doc.expiryDate).toLocaleDateString()}</span>
                          <span>&bull;</span>
                          <span className="font-medium text-zinc-200">
                            {doc.daysRemaining >= 0
                              ? `${doc.daysRemaining}d left`
                              : `${Math.abs(doc.daysRemaining)}d overdue`}
                          </span>
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={doc.documentStatus} />
                  </Link>
                )
              )}
            </div>
          )}
        </div>

        {/* Expiry Alerts */}
        <div className="rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <h2 className="font-bold text-white flex items-center gap-2">
              <Bell className="h-4 w-4 text-orange-400" />
              Expiry Alerts
              {unreadNotifications > 0 && (
                <span className="rounded-full bg-orange-500/20 border border-orange-400/30 text-orange-300 px-2 py-0.5 text-[11px] font-bold">
                  {unreadNotifications} new
                </span>
              )}
            </h2>
            <Link
              to="/notifications"
              className="text-xs font-semibold text-zinc-300 hover:text-white"
            >
              View All
            </Link>
          </div>

          {notifications.length === 0 ? (
            <div className="p-10 text-center my-auto">
              <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 text-orange-400 flex items-center justify-center mx-auto mb-3">
                <Bell className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-white">No active expiry alerts</p>
              <p className="text-xs text-zinc-400 mt-1">
                Reminders trigger automatically at 30, 15, 7, and 0 days before expiry.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {notifications.map((n) => (
                <Link
                  key={n._id}
                  to={n.documentId?._id ? `/documents/${n.documentId._id}` : '/notifications'}
                  className={`block p-4 transition-colors hover:bg-white/[0.04] ${
                    n.isRead ? '' : 'bg-orange-500/[0.06]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300">
                      {n.milestone === 'expired'
                        ? 'Expired'
                        : n.milestone === '0d'
                          ? 'Due Today'
                          : `${n.milestone.replace('d', '')}-Day Alert`}
                    </span>
                    {!n.isRead && <span className="h-2 w-2 rounded-full bg-orange-400 mt-1" />}
                  </div>
                  <p className="text-xs font-medium text-zinc-200 mt-2">{n.message}</p>
                  <p className="text-[11px] text-zinc-500 mt-1">
                    {new Date(n.notificationDate).toLocaleDateString()} &bull;{' '}
                    {n.isRead ? 'Read' : 'Unread'}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, CheckCheck, Clock } from 'lucide-react';
import apiClient from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

export default function NotificationsPage() {
  const { setUnreadNotifications } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await apiClient.get('/notifications');
        setNotifications(res.data.notifications || []);
        setUnreadNotifications(res.data.unreadCount || 0);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load notifications.');
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, [setUnreadNotifications]);

  const markAsRead = async (id) => {
    try {
      await apiClient.put(`/notifications/${id}/read`);
      setNotifications((prev) => {
        const updated = prev.map((n) => (n._id === id ? { ...n, isRead: true } : n));
        setUnreadNotifications(updated.filter((n) => !n.isRead).length);
        return updated;
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update notification.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Expiry Notifications<span className="text-orange-500">.</span>
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Automated alerts generated 30 days, 15 days, 7 days before expiry, and on the expiry
          date.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-500/15 border border-rose-400/30 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-400">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center">
            <Bell className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
            <p className="text-sm font-semibold text-white">No expiry alerts yet</p>
            <p className="text-xs text-zinc-400 mt-1">
              You will be notified automatically when any stored document approaches expiry.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  n.isRead ? '' : 'bg-orange-500/[0.06]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Clock className="h-4 w-4 text-orange-400" />
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-300 bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
                      {n.milestone === 'expired'
                        ? 'Expired'
                        : n.milestone === '0d'
                          ? 'Due Today'
                          : `${n.milestone.replace('d', '')}-Day Alert`}
                    </span>
                    {n.documentId?.documentStatus && (
                      <StatusBadge status={n.documentId.documentStatus} />
                    )}
                  </div>
                  <p className="text-sm font-medium text-white">{n.message}</p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                    <span>Alerted: {new Date(n.notificationDate).toLocaleDateString()}</span>
                    {n.documentId?._id && (
                      <Link
                        to={`/documents/${n.documentId._id}`}
                        className="font-semibold text-orange-300 hover:underline"
                      >
                        View Document &rarr;
                      </Link>
                    )}
                  </div>
                </div>

                {n.isRead ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 shrink-0">
                    <CheckCheck className="h-4 w-4" />
                    Read
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => markAsRead(n._id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold transition-colors shrink-0"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Mark as Read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

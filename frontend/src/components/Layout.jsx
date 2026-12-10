import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  UploadCloud,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout, unreadNotifications } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/upload', label: 'Upload Document', icon: UploadCloud },
    { to: '/validation-results', label: 'Validation Results', icon: CheckCircle2 },
    { to: '/documents', label: 'My Documents', icon: FileText },
    {
      to: '/notifications',
      label: 'Expiry Notifications',
      icon: Bell,
      badge: unreadNotifications,
    },
    { to: '/profile', label: 'User Profile', icon: User },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#07070b] text-zinc-100 flex flex-col lg:flex-row relative">
      {/* Subtle Ambient Background Mesh */}
      <div className="fixed inset-0 mesh-glow pointer-events-none opacity-60" />

      {/* Mobile Header */}
      <header className="lg:hidden bg-zinc-950/90 backdrop-blur-xl border-b border-white/10 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <Link to="/dashboard" className="text-xl font-extrabold tracking-tight flex items-center">
          <span>docvault</span>
          <span className="text-orange-500">.</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="p-2 rounded-full text-zinc-300 hover:bg-white/10"
          aria-label="Toggle Menu"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-zinc-950/85 backdrop-blur-2xl border-r border-white/10 text-zinc-100 flex flex-col transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-6 py-6 border-b border-white/10">
          <Link to="/dashboard" className="text-2xl font-extrabold tracking-tight inline-flex items-center">
            <span className="text-white">docvault</span>
            <span className="text-orange-500">.</span>
          </Link>
          <p className="text-[11px] uppercase tracking-widest text-zinc-500 mt-1">
            Expiry Monitoring
          </p>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-4 py-2.5 rounded-full text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white text-zinc-950 font-semibold shadow-sm'
                      : 'text-zinc-400 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span className="ml-2 inline-flex items-center justify-center rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-orange-500 to-fuchsia-600 flex items-center justify-center text-xs font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-zinc-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-full text-xs font-semibold text-zinc-300 border border-white/10 bg-white/5 hover:bg-rose-500/20 hover:text-rose-200 hover:border-rose-400/30 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="relative z-10 flex-1 min-w-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

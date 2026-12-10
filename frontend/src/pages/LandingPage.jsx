import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  FileScan,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-[#07070b] text-white relative overflow-hidden">
      {/* Ambient Mesh Glow matching template */}
      <div className="absolute inset-0 mesh-glow pointer-events-none" />

      {/* Top Navigation */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <Link to="/" className="text-2xl font-extrabold tracking-tight flex items-center">
          <span>docvault</span>
          <span className="text-orange-500">.</span>
        </Link>

        <div className="hidden md:flex items-center gap-6 text-xs uppercase tracking-widest text-zinc-400">
          <span>Quality Gate</span>
          <span>OCR Extraction</span>
          <span>Expiry Monitor</span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="px-4 py-2 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold tracking-wide transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="px-5 py-2 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold tracking-wide transition-colors inline-flex items-center gap-1.5"
          >
            Get Started
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Main Showcase Hero */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-8 pb-20">
        <div className="rounded-3xl border border-white/10 bg-zinc-950/70 backdrop-blur-2xl shadow-[0_30px_120px_rgba(0,0,0,0.8)] overflow-hidden">
          {/* Browser Window Top Chrome */}
          <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
            </div>
            <span className="text-[11px] font-medium tracking-widest uppercase text-zinc-500">
              Secure Document Management &amp; Expiry Monitoring
            </span>
            <span className="px-3 py-1 rounded-full bg-white text-zinc-950 text-[10px] font-bold">
              Live Vault
            </span>
          </div>

          <div className="relative p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div
              className="absolute inset-0 pointer-events-none opacity-80"
              style={{
                background:
                  'radial-gradient(50% 60% at 72% 42%, rgba(217, 70, 239, 0.25), transparent 65%), radial-gradient(45% 55% at 85% 78%, rgba(37, 99, 235, 0.3), transparent 65%), radial-gradient(35% 45% at 55% 25%, rgba(249, 115, 22, 0.18), transparent 60%)',
              }}
            />

            {/* Left Editorial Headline */}
            <div className="relative lg:col-span-6 space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-zinc-300">
                <Sparkles className="h-3.5 w-3.5 text-orange-400" />
                Automated Pre-Storage Protection
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.03] text-white">
                Sharp scans.
                <br />
                Verified dates.
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-zinc-400">
                  Zero missed expiries.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-zinc-300 max-w-lg leading-relaxed">
                Upload passports, licenses, visas, and contracts with confidence. DocVault detects
                blur, rejects corrupted or expired files before storage, extracts dates via OCR,
                and tracks 30, 15, 7, and due-date alerts automatically.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/register"
                  className="px-6 py-3 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-sm font-bold inline-flex items-center gap-2 shadow-lg transition-all"
                >
                  Launch Your Vault
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="px-6 py-3 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
                >
                  Sign In
                </Link>
              </div>
            </div>

            {/* Right Floating Visual Cards */}
            <div className="relative lg:col-span-6 flex items-center justify-center min-h-[340px]">
              <div className="relative w-full max-w-md">
                {/* Main tilted card */}
                <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-amber-500/20 via-fuchsia-500/15 to-indigo-600/20 backdrop-blur-xl p-6 shadow-2xl transform rotate-2">
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-xs font-bold uppercase tracking-widest text-orange-300">
                      Passport_2027.pdf
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-[11px] font-semibold text-emerald-300">
                      Valid
                    </span>
                  </div>
                  <div className="space-y-3">
                    <div className="rounded-2xl bg-black/50 border border-white/10 p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileScan className="h-5 w-5 text-indigo-400" />
                        <div>
                          <p className="text-xs text-zinc-400">Laplacian Sharpness</p>
                          <p className="text-sm font-bold text-white">Score 412.8 &bull; Clear</p>
                        </div>
                      </div>
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div className="rounded-2xl bg-black/50 border border-white/10 p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <BellRing className="h-5 w-5 text-amber-400" />
                        <div>
                          <p className="text-xs text-zinc-400">OCR Expiry Monitor</p>
                          <p className="text-sm font-bold text-white">30 / 15 / 7 / 0 Day Alerts</p>
                        </div>
                      </div>
                      <Lock className="h-4 w-4 text-zinc-400" />
                    </div>
                  </div>
                </div>

                {/* Floating badge top-right */}
                <div className="hidden sm:flex items-center gap-2 rounded-2xl border border-white/15 bg-zinc-900/90 backdrop-blur-xl px-4 py-2.5 shadow-xl absolute -top-4 -right-3">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span className="text-xs font-semibold text-white">Pre-Storage Quality Gate</span>
                </div>

                {/* Floating card bottom-left */}
                <div className="hidden sm:block rounded-2xl border border-white/15 bg-zinc-900/90 backdrop-blur-xl px-4 py-3 shadow-xl absolute -bottom-5 -left-4">
                  <p className="text-[11px] text-zinc-400">Rejected Before Storage</p>
                  <p className="text-xs font-bold text-rose-300 mt-0.5">
                    Blurry &bull; Corrupted &bull; Expired
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 3 Preview Pillars */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: 'Make quality automatic.',
              desc: 'Laplacian variance blur scoring and magic-byte inspection block corrupted or unreadable files instantly.',
            },
            {
              title: 'Extract & verify dates.',
              desc: 'Tesseract OCR reads issue and expiry dates with interactive manual verification fallback.',
            },
            {
              title: 'Never miss a renewal.',
              desc: 'Automated daily checks surface 30-day, 15-day, 7-day, and due-date notifications.',
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-white/10 bg-zinc-950/60 backdrop-blur-xl p-6 hover:border-white/20 transition-colors"
            >
              <h3 className="text-lg font-bold tracking-tight text-white">{card.title}</h3>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

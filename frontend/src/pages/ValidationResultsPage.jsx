import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, FileText, ShieldCheck, ShieldX, UploadCloud } from 'lucide-react';
import apiClient from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function ValidationResultsPage() {
  const location = useLocation();
  const [latestResult] = useState(() => {
    if (location.state?.latestResult) return location.state.latestResult;
    try {
      const cached = sessionStorage.getItem('docvault_last_validation');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await apiClient.get('/documents/validation-logs');
        setLogs(res.data.logs || []);
      } catch {
        // Ignore if empty
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Document Validation Results<span className="text-orange-500">.</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Review blur scores, OCR extraction checks, and pre-storage rejection audits.
          </p>
        </div>
        <Link
          to="/upload"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold transition-colors"
        >
          <UploadCloud className="h-4 w-4" />
          Upload Another
        </Link>
      </div>

      {latestResult && (
        <div
          className={`rounded-3xl border p-6 backdrop-blur-xl ${
            latestResult.outcome === 'Accepted'
              ? 'bg-emerald-500/10 border-emerald-400/30'
              : 'bg-rose-500/10 border-rose-400/30'
          }`}
        >
          <div className="flex items-start gap-4">
            {latestResult.outcome === 'Accepted' ? (
              <ShieldCheck className="h-7 w-7 text-emerald-400 shrink-0" />
            ) : (
              <ShieldX className="h-7 w-7 text-rose-400 shrink-0" />
            )}
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-bold text-white">
                  {latestResult.outcome === 'Accepted'
                    ? 'Validation Passed & Document Stored'
                    : 'Upload Rejected by Validation Gate'}
                </h2>
                <StatusBadge status={latestResult.outcome} />
              </div>
              <p className="text-sm text-zinc-200">{latestResult.message}</p>

              {latestResult.document && (
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
                  <div className="bg-black/40 rounded-xl p-3 border border-white/10">
                    <p className="text-[11px] text-zinc-400">Document</p>
                    <p className="text-xs font-semibold text-white truncate">
                      {latestResult.document.documentName}
                    </p>
                  </div>
                  <div className="bg-black/40 rounded-xl p-3 border border-white/10">
                    <p className="text-[11px] text-zinc-400">Laplacian Blur Score</p>
                    <p className="text-xs font-semibold text-white">
                      {latestResult.document.blurScore}
                    </p>
                  </div>
                  <div className="bg-black/40 rounded-xl p-3 border border-white/10">
                    <p className="text-[11px] text-zinc-400">Expiry Date</p>
                    <p className="text-xs font-semibold text-white">
                      {new Date(latestResult.document.expiryDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="bg-black/40 rounded-xl p-3 border border-white/10">
                    <p className="text-[11px] text-zinc-400">Document Status</p>
                    <div className="mt-0.5">
                      <StatusBadge status={latestResult.document.documentStatus} />
                    </div>
                  </div>
                </div>
              )}

              {latestResult.document && (
                <div className="pt-2">
                  <Link
                    to={`/documents/${latestResult.document.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-300 hover:underline"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Inspect Document Details &rarr;
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-orange-400" />
          <h2 className="font-bold text-white">Validation Audit History</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-zinc-400">Loading validation logs...</div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-400">
            No validation attempts recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10 text-sm">
              <thead className="bg-white/[0.03] text-xs uppercase text-zinc-400">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">Document</th>
                  <th className="px-6 py-3 text-left font-semibold">Outcome</th>
                  <th className="px-6 py-3 text-left font-semibold">Blur Score</th>
                  <th className="px-6 py-3 text-left font-semibold">Details / Reason</th>
                  <th className="px-6 py-3 text-left font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-white/[0.03]">
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{log.documentName}</p>
                      <p className="text-xs text-zinc-400">{log.documentType}</p>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={log.validationStatus} />
                    </td>
                    <td className="px-6 py-4 text-zinc-300 font-mono text-xs">
                      {log.blurScore !== null && log.blurScore !== undefined ? log.blurScore : '—'}
                    </td>
                    <td className="px-6 py-4 text-zinc-300 max-w-md">{log.reason}</td>
                    <td className="px-6 py-4 text-xs text-zinc-400 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

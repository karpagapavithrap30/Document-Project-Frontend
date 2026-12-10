import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  Eye,
  FileText,
  Search,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import apiClient from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function MyDocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/documents', {
        params: {
          status: statusFilter,
          search: search.trim() || undefined,
        },
      });
      setDocuments(res.data.documents || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch documents.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDocuments();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchDocuments]);

  const handleDownload = async (doc) => {
    try {
      const res = await apiClient.get(`/documents/${doc.id}/download`, {
        responseType: 'blob',
      });
      const blobUrl = URL.createObjectURL(new Blob([res.data], { type: doc.mimeType }));
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = doc.originalFileName || doc.documentName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to download document.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this document?')) {
      return;
    }
    setDeletingId(id);
    try {
      await apiClient.delete(`/documents/${id}`);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete document.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            My Documents<span className="text-orange-500">.</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            All validated documents stored securely with private access.
          </p>
        </div>
        <Link
          to="/upload"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold shadow-sm"
        >
          <UploadCloud className="h-4 w-4" />
          Upload Document
        </Link>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-500/15 border border-rose-400/30 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-zinc-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by document name, type, or filename..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-white/15 bg-white/5 text-white placeholder-zinc-500 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/60"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-white/15 bg-zinc-900 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/60"
        >
          <option value="All">All Statuses</option>
          <option value="Valid">Valid</option>
          <option value="Expiring Soon">Expiring Soon</option>
          <option value="Expired">Expired</option>
        </select>
      </div>

      <div className="rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-400">Loading documents...</div>
        ) : documents.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
            <p className="text-sm font-semibold text-white">No matching documents found</p>
            <p className="text-xs text-zinc-400 mt-1">
              Upload a validated document or adjust your search filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10 text-sm">
              <thead className="bg-white/[0.03] text-xs uppercase text-zinc-400">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">Document</th>
                  <th className="px-6 py-3 text-left font-semibold">Type</th>
                  <th className="px-6 py-3 text-left font-semibold">Expiry Date</th>
                  <th className="px-6 py-3 text-left font-semibold">Status</th>
                  <th className="px-6 py-3 text-left font-semibold">Blur Score</th>
                  <th className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-white/[0.03]">
                    <td className="px-6 py-4">
                      <Link
                        to={`/documents/${doc.id}`}
                        className="font-semibold text-white hover:text-orange-300"
                      >
                        {doc.documentName}
                      </Link>
                      <p className="text-xs text-zinc-400">{doc.originalFileName}</p>
                    </td>
                    <td className="px-6 py-4 text-zinc-300">{doc.documentType}</td>
                    <td className="px-6 py-4 text-zinc-200">
                      <div>{new Date(doc.expiryDate).toLocaleDateString()}</div>
                      <div className="text-xs text-zinc-400">
                        {doc.daysRemaining >= 0
                          ? `${doc.daysRemaining} day(s) remaining`
                          : `${Math.abs(doc.daysRemaining)} day(s) overdue`}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={doc.documentStatus} />
                    </td>
                    <td className="px-6 py-4 text-zinc-300 font-mono text-xs">
                      {doc.blurScore}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/documents/${doc.id}`}
                          className="p-2 rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDownload(doc)}
                          className="p-2 rounded-lg text-zinc-400 hover:bg-emerald-500/15 hover:text-emerald-300"
                          title="Secure Download"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === doc.id}
                          onClick={() => handleDelete(doc.id)}
                          className="p-2 rounded-lg text-zinc-400 hover:bg-rose-500/15 hover:text-rose-300 disabled:opacity-50"
                          title="Delete Document"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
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

import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Download,
  FileCheck2,
  Lock,
  Trash2,
} from 'lucide-react';
import apiClient from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function DocumentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [doc, setDoc] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let activeObjectUrl = '';

    const loadDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await apiClient.get(`/documents/${id}`);
        const fetched = res.data.document;
        setDoc(fetched);

        const fileRes = await apiClient.get(`/documents/${id}/download?preview=true`, {
          responseType: 'blob',
        });
        activeObjectUrl = URL.createObjectURL(
          new Blob([fileRes.data], { type: fetched.mimeType })
        );
        setPreviewUrl(activeObjectUrl);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load document details or unauthorized access.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadDetails();

    return () => {
      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
      }
    };
  }, [id]);

  const handleDownload = async () => {
    if (!doc) return;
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

  const handleDelete = async () => {
    if (!window.confirm('Permanently delete this document from secure storage?')) return;
    setDeleting(true);
    try {
      await apiClient.delete(`/documents/${id}`);
      navigate('/documents');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete document.');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-sm text-zinc-400">
        Loading encrypted document details...
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="space-y-4">
        <Link
          to="/documents"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Documents
        </Link>
        <div className="rounded-2xl bg-rose-500/15 border border-rose-400/30 p-6 text-sm text-rose-200">
          {error || 'Document not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            to="/documents"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Documents
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              {doc.documentName}
            </h1>
            <StatusBadge status={doc.documentStatus} />
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            {doc.documentType} &bull; {doc.originalFileName} &bull;{' '}
            {(doc.fileSize / 1024).toFixed(1)} KB
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold shadow-sm"
          >
            <Download className="h-4 w-4" />
            Download
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-rose-400/30 bg-rose-500/15 hover:bg-rose-500/25 disabled:opacity-50 text-rose-200 text-xs font-bold"
          >
            <Trash2 className="h-4 w-4" />
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Lock className="h-4 w-4 text-emerald-400" />
            Validation &amp; Expiry Metadata
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
              <dt className="text-zinc-400">Validation Status</dt>
              <dd>
                <StatusBadge status={doc.validationStatus} />
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
              <dt className="text-zinc-400">Blur Score (Laplacian)</dt>
              <dd className="font-mono font-semibold text-white">{doc.blurScore}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
              <dt className="text-zinc-400 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> Issue Date
              </dt>
              <dd className="font-medium text-white">
                {doc.issueDate ? new Date(doc.issueDate).toLocaleDateString() : 'Not specified'}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
              <dt className="text-zinc-400 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> Expiry Date
              </dt>
              <dd className="font-semibold text-white">
                {new Date(doc.expiryDate).toLocaleDateString()}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
              <dt className="text-zinc-400">Time Remaining</dt>
              <dd className="font-semibold text-white">
                {doc.daysRemaining >= 0
                  ? `${doc.daysRemaining} day(s)`
                  : `Expired ${Math.abs(doc.daysRemaining)} day(s) ago`}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-400">Uploaded On</dt>
              <dd className="text-zinc-300">{new Date(doc.uploadDate).toLocaleString()}</dd>
            </div>
          </dl>

          {doc.extractedTextSnippet && (
            <div className="pt-2">
              <p className="text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
                <FileCheck2 className="h-3.5 w-3.5 text-orange-400" />
                Extracted OCR Text Snippet
              </p>
              <pre className="bg-black/50 border border-white/10 rounded-xl p-3 text-xs text-zinc-300 whitespace-pre-wrap max-h-48 overflow-y-auto font-mono">
                {doc.extractedTextSnippet}
              </pre>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white">Authenticated Document Preview</h2>
            <span className="text-[11px] font-medium px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
              Private Streamed Access
            </span>
          </div>

          <div className="flex-1 min-h-[420px] rounded-xl border border-white/10 bg-black/50 flex items-center justify-center overflow-hidden">
            {!previewUrl ? (
              <p className="text-sm text-zinc-400">Preview unavailable</p>
            ) : doc.mimeType === 'application/pdf' ? (
              <iframe src={previewUrl} title={doc.documentName} className="w-full h-[540px]" />
            ) : (
              <img
                src={previewUrl}
                alt={doc.documentName}
                className="max-h-[540px] w-auto object-contain"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

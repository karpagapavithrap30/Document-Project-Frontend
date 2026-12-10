import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  FileUp,
  Info,
  Loader2,
  ShieldAlert,
  UploadCloud,
} from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
const ALLOWED_EXT_RE = /\.(pdf|jpe?g|png)$/i;
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

const DOCUMENT_TYPES = [
  'Passport',
  'Driving License',
  'National ID',
  'Visa',
  'Insurance Policy',
  'Contract',
  'Certificate',
  'Other',
];

export default function UploadDocumentPage() {
  const navigate = useNavigate();
  const { refreshUnreadCount } = useAuth();

  const [file, setFile] = useState(null);
  const [documentName, setDocumentName] = useState('');
  const [documentType, setDocumentType] = useState('Passport');
  const [verifyDatesFirst, setVerifyDatesFirst] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [manualStep, setManualStep] = useState(null);
  const [manualIssueDate, setManualIssueDate] = useState('');
  const [manualExpiryDate, setManualExpiryDate] = useState('');

  const handleFileSelection = (selected) => {
    setError('');
    setManualStep(null);

    if (!selected) {
      setFile(null);
      return;
    }

    if (!ALLOWED_EXT_RE.test(selected.name) || !ALLOWED_TYPES.includes(selected.type)) {
      setFile(null);
      setError('Unsupported file format. Only PDF, JPG, JPEG, and PNG files are allowed.');
      return;
    }

    if (selected.size > MAX_SIZE_BYTES) {
      setFile(null);
      setError('File size exceeds the 5 MB maximum limit.');
      return;
    }

    setFile(selected);
    if (!documentName) {
      setDocumentName(selected.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const submitUpload = async ({ isManualConfirm = false } = {}) => {
    if (!file) {
      setError('Please select a valid PDF, JPG, JPEG, or PNG file.');
      return;
    }

    if (isManualConfirm && !manualExpiryDate) {
      setError('Please enter a valid expiry date to complete verification.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('documentName', documentName.trim() || file.name);
      formData.append('documentType', documentType);

      if (verifyDatesFirst && !isManualConfirm) {
        formData.append('verifyOnly', 'true');
      }

      if (isManualConfirm) {
        if (manualIssueDate) formData.append('manualIssueDate', manualIssueDate);
        if (manualExpiryDate) formData.append('manualExpiryDate', manualExpiryDate);
      }

      const res = await apiClient.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      await refreshUnreadCount();

      const resultPayload = {
        outcome: 'Accepted',
        message: res.data.message,
        document: res.data.document,
        timestamp: new Date().toISOString(),
      };
      sessionStorage.setItem('docvault_last_validation', JSON.stringify(resultPayload));

      navigate('/validation-results', { state: { latestResult: resultPayload } });
    } catch (err) {
      const data = err.response?.data;

      if (err.response?.status === 422 && data?.requiresManualVerification) {
        setManualStep(data);
        setManualIssueDate(data.detectedIssueDate || '');
        setManualExpiryDate(data.detectedExpiryDate || '');
        setSubmitting(false);
        return;
      }

      const errMsg = data?.message || 'Document validation failed.';
      setError(errMsg);

      const rejectedPayload = {
        outcome: 'Rejected',
        code: data?.code || 'VALIDATION_FAILED',
        message: errMsg,
        blurScore: data?.blurScore ?? null,
        blurThreshold: data?.blurThreshold ?? null,
        documentName: documentName.trim() || file?.name || 'Uploaded File',
        documentType,
        timestamp: new Date().toISOString(),
      };
      sessionStorage.setItem('docvault_last_validation', JSON.stringify(rejectedPayload));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Upload &amp; Validate Document<span className="text-orange-500">.</span>
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Every document undergoes magic-byte verification, corruption checks, Laplacian blur
          detection, OCR text extraction, and expiry validation before storage.
        </p>
      </div>

      <div className="rounded-2xl border border-indigo-400/20 bg-indigo-500/10 p-4 flex items-start gap-3">
        <Info className="h-5 w-5 text-indigo-300 shrink-0 mt-0.5" />
        <div className="text-xs text-indigo-100 space-y-1">
          <p className="font-semibold">Automated Pre-Storage Quality Gate</p>
          <p className="text-indigo-200/80">
            Allowed formats: <strong>PDF, JPG, JPEG, PNG</strong> (max <strong>5 MB</strong>).
            Blurry, corrupted, unreadable, or expired documents are rejected prior to storage.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-500/15 border border-rose-400/30 p-4 flex items-start gap-3 text-rose-200">
          <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5 text-rose-400" />
          <div className="flex-1 text-sm">
            <p className="font-semibold text-white">Validation Rejected</p>
            <p className="mt-0.5">{error}</p>
            <button
              type="button"
              onClick={() => navigate('/validation-results')}
              className="mt-2 text-xs font-semibold underline hover:text-white"
            >
              View Validation Results Log &rarr;
            </button>
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-white/15 bg-zinc-950/75 backdrop-blur-xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Document Name
            </label>
            <input
              type="text"
              value={documentName}
              onChange={(e) => setDocumentName(e.target.value)}
              placeholder="e.g., US Passport 2026"
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-white placeholder-zinc-500 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/60"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Document Type
            </label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-zinc-900 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/60"
            >
              {DOCUMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFileSelection(e.dataTransfer.files?.[0]);
          }}
          className="block border-2 border-dashed border-white/15 hover:border-orange-400/60 rounded-2xl p-8 text-center cursor-pointer transition-colors bg-white/[0.02]"
        >
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => handleFileSelection(e.target.files?.[0])}
            className="hidden"
          />
          <UploadCloud className="h-10 w-10 text-orange-400 mx-auto mb-3" />
          {file ? (
            <div className="space-y-1">
              <p className="text-sm font-semibold text-white flex items-center justify-center gap-2">
                <FileUp className="h-4 w-4 text-emerald-400" />
                {file.name}
              </p>
              <p className="text-xs text-zinc-400">
                {(file.size / (1024 * 1024)).toFixed(2)} MB &bull; Click or drop to replace
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-sm font-medium text-zinc-200">
                Click to select a file or drag and drop here
              </p>
              <p className="text-xs text-zinc-500">PDF, JPG, JPEG, or PNG &bull; Up to 5 MB</p>
            </div>
          )}
        </label>

        <label className="flex items-center gap-2.5 text-sm text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={verifyDatesFirst}
            onChange={(e) => setVerifyDatesFirst(e.target.checked)}
            className="rounded border-white/20 bg-white/5 text-orange-500 focus:ring-orange-500"
          />
          <span>Let me review and verify OCR-extracted dates before storing</span>
        </label>

        {manualStep && (
          <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-white">Manual Date Verification Required</h3>
                <p className="text-xs text-amber-200 mt-0.5">{manualStep.message}</p>
                <p className="text-xs text-zinc-300 mt-1">
                  Image Sharpness (Laplacian Variance):{' '}
                  <strong className="text-white">{manualStep.blurScore}</strong> (Minimum threshold:{' '}
                  {manualStep.blurThreshold})
                </p>
              </div>
            </div>

            {manualStep.extractedTextSnippet && (
              <div className="bg-black/50 rounded-xl border border-white/10 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  OCR Extracted Text Preview
                </p>
                <p className="text-xs text-zinc-200 whitespace-pre-wrap font-mono max-h-28 overflow-y-auto">
                  {manualStep.extractedTextSnippet}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Issue Date (Optional)
                </label>
                <div className="relative">
                  <Calendar className="h-4 w-4 text-zinc-500 absolute left-3 top-2.5" />
                  <input
                    type="date"
                    value={manualIssueDate}
                    onChange={(e) => setManualIssueDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-white/15 bg-zinc-900 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Expiry Date (Required) *
                </label>
                <div className="relative">
                  <Calendar className="h-4 w-4 text-zinc-500 absolute left-3 top-2.5" />
                  <input
                    type="date"
                    required
                    value={manualExpiryDate}
                    onChange={(e) => setManualExpiryDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-white/15 bg-zinc-900 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={() => submitUpload({ isManualConfirm: true })}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-white hover:bg-zinc-200 disabled:opacity-60 text-zinc-950 text-sm font-bold transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying &amp; Storing...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Dates &amp; Upload Securely
                </>
              )}
            </button>
          </div>
        )}

        {!manualStep && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={submitting || !file}
              onClick={() => submitUpload({ isManualConfirm: false })}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-zinc-200 disabled:opacity-40 text-zinc-950 text-sm font-bold shadow-lg transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Running Quality, Blur &amp; OCR Checks...
                </>
              ) : (
                <>
                  <UploadCloud className="h-4 w-4" />
                  Validate &amp; Upload Document
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

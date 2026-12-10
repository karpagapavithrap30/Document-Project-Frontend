export default function StatusBadge({ status }) {
  const styles = {
    Valid: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30',
    'Expiring Soon': 'bg-amber-500/15 text-amber-300 ring-amber-400/30',
    Expired: 'bg-rose-500/15 text-rose-300 ring-rose-400/30',
    Rejected: 'bg-red-500/15 text-red-300 ring-red-400/30',
    Passed: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30',
    Accepted: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30',
    'Manually Verified': 'bg-indigo-500/15 text-indigo-300 ring-indigo-400/30',
    'Manual Verification Required': 'bg-amber-500/15 text-amber-300 ring-amber-400/30',
  };

  const dotColors = {
    Valid: 'bg-emerald-400',
    'Expiring Soon': 'bg-amber-400',
    Expired: 'bg-rose-400',
    Rejected: 'bg-red-400',
    Passed: 'bg-emerald-400',
    Accepted: 'bg-emerald-400',
    'Manually Verified': 'bg-indigo-400',
    'Manual Verification Required': 'bg-amber-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        styles[status] || 'bg-zinc-800 text-zinc-300 ring-white/15'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColors[status] || 'bg-zinc-400'}`} />
      {status}
    </span>
  );
}

export default function StatusBadge({ status, size = 'sm' }) {
  const config = {
    pending:     { label: 'PENDING',     bg: 'bg-wms-elevated', color: 'text-wms-dim',   border: 'border-wms-border' },
    in_progress: { label: 'IN PROGRESS', bg: 'bg-wms-blue-dim', color: 'text-white',     border: 'border-transparent' },
    completed:   { label: 'DONE',        bg: 'bg-wms-green-dim',color: 'text-white',     border: 'border-transparent' },
    exception:   { label: 'EXCEPTION',   bg: 'bg-wms-red',      color: 'text-white',     border: 'border-transparent' },
    confirmed:   { label: 'CONFIRMED',   bg: 'bg-wms-green-dim',color: 'text-white',     border: 'border-transparent' },
    urgent:      { label: 'URGENT',      bg: 'bg-wms-amber',    color: 'text-wms-bg',    border: 'border-transparent' },
    normal:      { label: 'NORMAL',      bg: 'bg-wms-elevated', color: 'text-wms-dim',   border: 'border-wms-border' },
  };
  const c = config[status] || config.pending;
  const sz = size === 'xs' ? 'text-[9px] px-1.5 py-0.5' : 'text-[10px] px-2 py-0.5';
  return (
    <span className={`inline-flex items-center font-mono font-medium tracking-wider border rounded-sm ${c.bg} ${c.color} ${c.border} ${sz}`}>
      {c.label}
    </span>
  );
}
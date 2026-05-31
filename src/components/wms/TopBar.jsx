import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TopBar({ title, subtitle, onBack, onException, rightElement }) {
  const navigate = useNavigate();

  return (
    <div className="bg-wms-surface border-b border-wms-border px-4 py-3 flex items-center gap-3">
      {(onBack !== false) && (
        <button
          onClick={onBack || (() => navigate(-1))}
          className="text-wms-dim hover:text-wms-text p-1 -ml-1 transition-colors"
        >
          <ArrowLeft size={18} strokeWidth={1.5} />
        </button>
      )}
      <div className="flex-1 min-w-0">
        <div className="text-[13px] font-semibold text-wms-text truncate">{title}</div>
        {subtitle && <div className="text-[11px] text-wms-dim truncate">{subtitle}</div>}
      </div>
      {rightElement}
      {onException && (
        <button
          onClick={onException}
          className="text-wms-amber p-1 transition-colors"
        >
          <AlertTriangle size={18} strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}
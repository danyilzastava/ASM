import { X, AlertTriangle, HelpCircle, FileWarning } from 'lucide-react';
import { useState } from 'react';
import { base44 } from '@/api/base44Client';

const options = [
  { id: 'discrepancy', Icon: AlertTriangle, label: 'Report Discrepancy', color: 'text-wms-amber', desc: 'Quantity or item mismatch' },
  { id: 'damage',      Icon: FileWarning,   label: 'Report Damage',      color: 'text-wms-red',   desc: 'Damaged goods or packaging' },
  { id: 'other',       Icon: HelpCircle,    label: 'Request Help',       color: 'text-wms-blue',  desc: 'Supervisor assistance needed' },
];

export default function ExceptionOverlay({ onClose, taskId, operatorId, operatorName }) {
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!selected) return;
    await base44.entities.ActivityLog.create({
      operator_id: operatorId || 'unknown',
      operator_name: operatorName || 'Operator',
      action: `exception_${selected}`,
      task_id: taskId || '',
      details: notes,
      exception_type: selected === 'discrepancy' ? 'discrepancy' : selected === 'damage' ? 'damage' : 'other',
    });
    setSubmitted(true);
    setTimeout(onClose, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/60" onClick={onClose}>
      <div
        className="w-full bg-wms-surface border-t border-wms-border rounded-t-sm animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-wms-border">
          <span className="text-[13px] font-semibold text-wms-text uppercase tracking-wider">Quick Actions</span>
          <button onClick={onClose} className="text-wms-dim"><X size={18} /></button>
        </div>

        {submitted ? (
          <div className="px-4 py-8 text-center">
            <div className="text-wms-green text-sm font-medium">Logged successfully</div>
          </div>
        ) : (
          <div className="px-4 py-3 space-y-2">
            {options.map(({ id, Icon, label, color, desc }) => (
              <button
                key={id}
                onClick={() => setSelected(id)}
                className={`w-full flex items-center gap-3 p-3 rounded-sm border transition-colors text-left ${
                  selected === id ? 'border-wms-blue bg-wms-elevated' : 'border-wms-border bg-wms-bg'
                }`}
              >
                <Icon size={18} className={color} strokeWidth={1.5} />
                <div>
                  <div className="text-[13px] font-medium text-wms-text">{label}</div>
                  <div className="text-[11px] text-wms-dim">{desc}</div>
                </div>
              </button>
            ))}
            {selected && (
              <textarea
                placeholder="Add notes (optional)"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full bg-wms-bg border border-wms-border text-wms-text text-[13px] p-3 rounded-sm resize-none outline-none focus:border-wms-blue"
                rows={2}
              />
            )}
            <button
              onClick={handleSubmit}
              disabled={!selected}
              className="w-full py-3 bg-wms-blue text-white text-sm font-semibold rounded-sm disabled:opacity-40 mt-1"
            >
              Submit
            </button>
            <div className="pb-2" />
          </div>
        )}
      </div>
    </div>
  );
}
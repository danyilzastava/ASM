import { useState, useEffect } from 'react';
import { X, Truck, ChevronRight, Search } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const MOCK_DOCS = [
  { ref: 'DKR-26/0000009320', supplier: 'Royal Canin Poland Sp. z o.o.', total_qty: 1832, scanned_qty: 1381, status: 'in_progress' },
  { ref: 'DKR-26/0000009218', supplier: 'Hill\'s Pet Nutrition Sp. z o.o.', total_qty: 640, scanned_qty: 0, status: 'pending' },
  { ref: 'DKR-26/0000009105', supplier: 'Purina Polska Sp. z o.o.', total_qty: 980, scanned_qty: 980, status: 'completed' },
];

export default function DocumentListOverlay({ onClose, onSelect }) {
  const [search, setSearch] = useState('');
  const [tasks, setTasks] = useState(MOCK_DOCS);

  useEffect(() => {
    base44.entities.Task.filter({ type: 'receiving' }, '-created_date', 30)
      .then(data => {
        if (data.length > 0) {
          setTasks(data.map(t => ({
            ref: t.delivery_ref,
            supplier: t.supplier,
            total_qty: t.total_qty,
            scanned_qty: t.scanned_qty || 0,
            status: t.status,
            id: t.id,
          })).filter(t => t.ref));
        }
      })
      .catch(() => {});
  }, []);

  const filtered = tasks.filter(t =>
    !search || t.ref?.toLowerCase().includes(search.toLowerCase()) || t.supplier?.toLowerCase().includes(search.toLowerCase())
  );

  const statusColor = (s) => ({
    pending:     'text-wms-dim',
    in_progress: 'text-wms-blue',
    completed:   'text-wms-green',
  }[s] || 'text-wms-dim');

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/60" onClick={onClose}>
      <div className="bg-wms-surface border-t border-wms-border rounded-t-md animate-slide-up max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-wms-border shrink-0">
          <div className="flex items-center gap-2">
            <Truck size={13} className="text-wms-blue" />
            <span className="text-[11px] uppercase tracking-widest text-wms-dim font-medium">Lista dostawy</span>
          </div>
          <button onClick={onClose} className="text-wms-dim hover:text-wms-text p-1"><X size={16} /></button>
        </div>

        {/* Search */}
        <div className="px-4 py-2 border-b border-wms-border shrink-0">
          <div className="flex items-center gap-2 bg-wms-elevated border border-wms-border rounded-sm px-3 py-2">
            <Search size={13} className="text-wms-faint" />
            <input
              autoFocus
              className="bg-transparent flex-1 text-[13px] text-wms-text outline-none placeholder:text-wms-faint font-mono"
              placeholder="Search document..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* List */}
        <div className="overflow-y-auto flex-1 divide-y divide-wms-border">
          {filtered.map((doc, i) => (
            <button
              key={i}
              onClick={() => { onSelect(doc); onClose(); }}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-wms-elevated transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="font-mono text-[13px] font-semibold text-wms-text">{doc.ref}</div>
                <div className="text-[11px] text-wms-dim mt-0.5 truncate">{doc.supplier}</div>
                {doc.total_qty > 0 && (
                  <div className="text-[10px] mt-1">
                    <span className={statusColor(doc.status)}>{doc.scanned_qty}</span>
                    <span className="text-wms-faint"> / {doc.total_qty} pcs</span>
                  </div>
                )}
              </div>
              <ChevronRight size={14} className="text-wms-faint shrink-0" />
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="px-4 py-8 text-center text-[12px] text-wms-faint">No documents found</div>
          )}
        </div>
        <div className="pb-4 shrink-0" />
      </div>
    </div>
  );
}
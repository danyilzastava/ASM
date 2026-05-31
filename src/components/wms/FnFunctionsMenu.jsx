import { X, List, ScanLine, AlertCircle, PackageX, Zap, FileSearch } from 'lucide-react';

const FUNCTIONS = [
  { key: 'F1', label: 'List dostawy',            desc: 'Список поставки',                     Icon: List,        color: 'text-wms-blue'  },
  { key: 'F2', label: 'Brak EAN',                desc: 'Отсутствующий EAN',                   Icon: ScanLine,    color: 'text-wms-amber' },
  { key: 'F3', label: 'Send info about bad EAN', desc: 'Отправить информацию о неверном EAN', Icon: Zap,         color: 'text-wms-amber' },
  { key: 'F4', label: 'Report Discrepancy',      desc: 'Сообщить о расхождении количества',   Icon: AlertCircle, color: 'text-wms-red'   },
  { key: 'F5', label: 'Report Damage',           desc: 'Повреждение товара или упаковки',     Icon: PackageX,    color: 'text-wms-red'   },
  { key: 'F9', label: 'Wybierz dokument',        desc: 'Выбрать документ из списка',          Icon: FileSearch,  color: 'text-wms-blue'  },
];

export default function FnFunctionsMenu({ onClose, onSelect }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/60" onClick={onClose}>
      <div
        className="bg-wms-surface border-t border-wms-border rounded-t-md animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-wms-border">
          <span className="text-[11px] uppercase tracking-widest text-wms-dim font-medium">Functions</span>
          <button onClick={onClose} className="text-wms-dim hover:text-wms-text transition-colors p-1">
            <X size={16} />
          </button>
        </div>

        <div className="divide-y divide-wms-border">
          {FUNCTIONS.map(({ key, label, desc, Icon, color }) => (
            <button
              key={key}
              onClick={() => { onSelect?.(key, label); onClose(); }}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-wms-elevated transition-colors active:bg-wms-elevated"
            >
              <div className="w-8 shrink-0 text-center">
                <span className="font-mono text-[10px] text-wms-faint font-medium">{key}</span>
              </div>
              <Icon size={16} className={`shrink-0 ${color}`} />
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-medium text-wms-text leading-tight">{label}</div>
                <div className="text-[11px] text-wms-dim mt-0.5">{desc}</div>
              </div>
            </button>
          ))}
        </div>
        <div className="pb-4" />
      </div>
    </div>
  );
}
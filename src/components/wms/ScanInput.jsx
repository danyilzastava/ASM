import { useState, useRef, useEffect } from 'react';
import { ScanLine, Keyboard } from 'lucide-react';

export default function ScanInput({ placeholder = 'Scan barcode or enter manually', onConfirm, autoFocus = true, label }) {
  const [value, setValue] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [autoFocus]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && value.trim()) {
      onConfirm(value.trim());
      setValue('');
    }
  };

  const handleConfirm = () => {
    if (value.trim()) {
      onConfirm(value.trim());
      setValue('');
    }
  };

  return (
    <div className="bg-wms-bg border-t border-wms-border px-4 py-3">
      {label && (
        <div className="flex items-center gap-1.5 mb-2">
          <ScanLine size={12} className="text-wms-blue" />
          <span className="text-[11px] uppercase tracking-wider text-wms-blue font-medium">{label}</span>
        </div>
      )}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="scan-input pr-8"
          />
          <Keyboard size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-wms-faint" />
        </div>
        <button
          onClick={handleConfirm}
          disabled={!value.trim()}
          className="px-5 py-3 bg-wms-blue text-white text-sm font-semibold rounded-sm disabled:opacity-40 disabled:cursor-not-allowed active:bg-wms-blue-dim transition-colors min-w-[56px]"
        >
          OK
        </button>
      </div>
    </div>
  );
}
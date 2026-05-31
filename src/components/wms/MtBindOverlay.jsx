import { useState } from 'react';
import { X, Link2, CheckCircle2 } from 'lucide-react';

export default function MtBindOverlay({ pdCode, productCode, deliveryRef, quantity, destZone, onClose, onBind }) {
  const [mtCode, setMtCode] = useState('');
  const [done, setDone] = useState(false);

  const handleConfirm = () => {
    if (!mtCode.trim()) return;
    onBind?.(mtCode.trim());
    setDone(true);
    setTimeout(onClose, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/60">
      <div className="bg-wms-surface border-t border-wms-border rounded-t-md animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-wms-border">
          <div className="flex items-center gap-2">
            <Link2 size={14} className="text-wms-blue" />
            <span className="text-[11px] uppercase tracking-widest text-wms-dim font-medium">Bind PD → MT</span>
          </div>
          <button onClick={onClose} className="text-wms-dim hover:text-wms-text p-1">
            <X size={16} />
          </button>
        </div>

        <div className="px-4 py-4 space-y-4">
          {/* PD Info */}
          <div className="bg-wms-elevated border border-wms-border rounded-sm p-3 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase tracking-wider text-wms-faint">PD Code</span>
              <span className="font-mono text-[13px] font-semibold text-wms-blue">{pdCode}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase tracking-wider text-wms-faint">Product</span>
              <span className="font-mono text-[12px] text-wms-text">{productCode}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase tracking-wider text-wms-faint">Delivery</span>
              <span className="font-mono text-[11px] text-wms-dim">{deliveryRef}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase tracking-wider text-wms-faint">Qty</span>
              <span className="font-mono text-[12px] text-wms-text">{quantity}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase tracking-wider text-wms-faint">Dest</span>
              <span className="bg-wms-green text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-sm">{destZone}</span>
            </div>
          </div>

          {done ? (
            <div className="flex items-center justify-center gap-2 py-4 text-wms-green">
              <CheckCircle2 size={18} />
              <span className="text-[13px] font-medium">PD bound to MT successfully</span>
            </div>
          ) : (
            <>
              {/* MT scan input */}
              <div>
                <div className="text-[10px] uppercase tracking-wider text-wms-faint mb-2">Scan MT Code</div>
                <input
                  autoFocus
                  className="scan-input"
                  placeholder="MT-XXXXXXXX"
                  value={mtCode}
                  onChange={e => setMtCode(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleConfirm()}
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={onClose}
                  className="flex-1 py-3 border border-wms-border rounded-sm text-[13px] text-wms-dim hover:text-wms-text transition-colors"
                >
                  Skip
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={!mtCode.trim()}
                  className="flex-1 py-3 bg-wms-blue text-white rounded-sm text-[13px] font-medium disabled:opacity-40 transition-opacity"
                >
                  Bind MT
                </button>
              </div>
            </>
          )}
        </div>

        <div className="pb-4" />
      </div>
    </div>
  );
}
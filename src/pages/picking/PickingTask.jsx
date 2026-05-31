import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, Circle, MapPin } from 'lucide-react';
import TopBar from '@/components/wms/TopBar';
import ScanInput from '@/components/wms/ScanInput';
import ProgressBar from '@/components/wms/ProgressBar';
import ExceptionOverlay from '@/components/wms/ExceptionOverlay';
import BottomNav from '@/components/wms/BottomNav';

const MOCK_PICK_ITEMS = [
  { id: 'i1', product_code: 'VETROYKMP0003', name: 'Royal Canin Vet Gastro 420G', bin: 'H2-R04-B2', qty: 12, scanned: false },
  { id: 'i2', product_code: 'RCCAT0012',     name: 'RC Indoor Adult 2kg',         bin: 'A3-R01-B1', qty: 6,  scanned: false },
  { id: 'i3', product_code: 'RCDOG0045',     name: 'RC Medium Adult 4kg',         bin: 'B1-R02-B3', qty: 8,  scanned: false },
];

export default function PickingTask() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [user, setUser] = useState(null);
  const [items, setItems] = useState(MOCK_PICK_ITEMS);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showException, setShowException] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const me = await base44.auth.me();
      setUser(me);
      const t = await base44.entities.Task.filter({ id });
      if (t.length) {
        setTask(t[0]);
        if (t[0].status === 'pending') {
          await base44.entities.Task.update(t[0].id, { status: 'in_progress' });
        }
      }
      setLoading(false);
    };
    load();
  }, [id]);

  const handleScan = async (code) => {
    const current = items[currentIdx];
    if (!current) return;

    if (code === current.product_code || code.includes(current.product_code.slice(0, 6))) {
      const updated = items.map((item, i) => i === currentIdx ? { ...item, scanned: true } : item);
      setItems(updated);

      await base44.entities.PalletScan.create({
        task_id: id,
        pallet_code: code,
        product_code: current.product_code,
        quantity: current.qty,
        operator_id: user?.email || 'unknown',
        status: 'confirmed',
      });

      const nextIdx = currentIdx + 1;
      const scannedQty = updated.filter(i => i.scanned).length;
      await base44.entities.Task.update(id, {
        scanned_qty: scannedQty,
        status: scannedQty === items.length ? 'completed' : 'in_progress',
      });

      if (nextIdx < items.length) {
        setCurrentIdx(nextIdx);
      } else {
        setTimeout(() => navigate('/picking'), 1500);
      }
    }
  };

  const scannedCount = items.filter(i => i.scanned).length;
  const current = items[currentIdx];

  if (loading) return <div className="min-h-screen bg-wms-bg flex items-center justify-center text-wms-dim text-sm">Loading...</div>;

  return (
    <div className="min-h-screen bg-wms-bg flex flex-col pb-16">
      <TopBar title={task?.delivery_ref || 'Pick Order'} subtitle="Outbound picking" onException={() => setShowException(true)} />

      <div className="flex-1 overflow-y-auto">
        {/* Progress */}
        <div className="mx-4 mt-3 bg-wms-surface border border-wms-border rounded-sm p-3">
          <ProgressBar current={scannedCount} total={items.length} />
        </div>

        {/* Current item highlight */}
        {current && !current.scanned && (
          <div className="mx-4 mt-2 bg-wms-elevated border border-wms-blue rounded-sm p-3">
            <div className="text-[10px] uppercase tracking-wider text-wms-blue mb-2">Next Item to Pick</div>
            <div className="font-mono text-[15px] font-medium text-wms-text">{current.product_code}</div>
            <div className="text-[12px] text-wms-dim mt-0.5">{current.name}</div>
            <div className="flex items-center gap-3 mt-2 pt-2 border-t border-wms-border">
              <div className="flex items-center gap-1.5">
                <MapPin size={12} className="text-wms-amber" />
                <span className="font-mono text-[12px] font-medium text-wms-amber">{current.bin}</span>
              </div>
              <div className="ml-auto text-[12px] text-wms-dim">
                QTY: <span className="font-mono font-medium text-wms-text">{current.qty}</span>
              </div>
            </div>
          </div>
        )}

        {/* All items list */}
        <div className="mx-4 mt-2 space-y-1">
          <div className="text-[11px] uppercase tracking-wider text-wms-faint mb-2">Pick List</div>
          {items.map((item, idx) => (
            <div
              key={item.id}
              className={`flex items-center gap-3 rounded-sm px-3 py-2 border ${
                item.scanned
                  ? 'bg-wms-bg border-wms-border opacity-50'
                  : idx === currentIdx
                  ? 'bg-wms-elevated border-wms-blue'
                  : 'bg-wms-surface border-wms-border'
              }`}
            >
              {item.scanned ? (
                <CheckCircle2 size={14} className="text-wms-green shrink-0" />
              ) : (
                <Circle size={14} className="text-wms-faint shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="font-mono text-[12px] text-wms-text">{item.product_code}</div>
                <div className="text-[11px] text-wms-dim truncate">{item.name}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-[11px] text-wms-amber">{item.bin}</div>
                <div className="text-[10px] text-wms-faint">×{item.qty}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {scannedCount < items.length && (
        <ScanInput label="Scan Item Barcode" placeholder="Scan product code" onConfirm={handleScan} />
      )}

      <BottomNav />
      {showException && (
        <ExceptionOverlay onClose={() => setShowException(false)} taskId={id} operatorId={user?.email} operatorName={user?.full_name} />
      )}
    </div>
  );
}
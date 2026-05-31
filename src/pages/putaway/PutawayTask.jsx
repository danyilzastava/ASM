import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import TopBar from '@/components/wms/TopBar';
import ScanInput from '@/components/wms/ScanInput';
import ExceptionOverlay from '@/components/wms/ExceptionOverlay';
import BottomNav from '@/components/wms/BottomNav';

const STEPS = ['scan_pallet', 'confirm_location'];

export default function PutawayTask() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [user, setUser] = useState(null);
  const [step, setStep] = useState('scan_pallet');
  const [palletCode, setPalletCode] = useState('');
  const [showException, setShowException] = useState(false);
  const [done, setDone] = useState(false);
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

  const handlePalletScan = (code) => {
    setPalletCode(code);
    setStep('confirm_location');
  };

  const handleLocationScan = async (locationCode) => {
    await base44.entities.PalletScan.create({
      task_id: id,
      pallet_code: palletCode,
      product_code: 'PUTAWAY',
      quantity: task?.total_qty || 1,
      destination_zone: locationCode,
      operator_id: user?.email || 'unknown',
      status: 'confirmed',
    });
    await base44.entities.Task.update(id, { status: 'completed', scanned_qty: task?.total_qty || 1 });
    await base44.entities.ActivityLog.create({
      operator_id: user?.email || 'unknown',
      operator_name: user?.full_name || 'Operator',
      action: 'putaway_completed',
      task_id: id,
      task_type: 'putaway',
      details: `Pallet ${palletCode} placed at ${locationCode}`,
    });
    setDone(true);
    setTimeout(() => navigate('/putaway'), 2000);
  };

  if (loading) return <div className="min-h-screen bg-wms-bg flex items-center justify-center text-wms-dim text-sm">Loading...</div>;

  return (
    <div className="min-h-screen bg-wms-bg flex flex-col pb-16">
      <TopBar title="Putaway Task" subtitle={task?.delivery_ref || '—'} onException={() => setShowException(true)} />

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {/* Step indicators */}
        <div className="flex items-center gap-2">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                step === s ? 'bg-wms-blue text-white' :
                STEPS.indexOf(step) > i ? 'bg-wms-green text-white' : 'bg-wms-elevated text-wms-faint'
              }`}>{i + 1}</div>
              <span className={`text-[11px] uppercase tracking-wider ${step === s ? 'text-wms-text' : 'text-wms-faint'}`}>
                {s === 'scan_pallet' ? 'Scan Pallet' : 'Confirm Location'}
              </span>
              {i < STEPS.length - 1 && <ArrowRight size={12} className="text-wms-faint" />}
            </div>
          ))}
        </div>

        {/* Task details */}
        <div className="bg-wms-surface border border-wms-border rounded-sm p-3 space-y-2">
          <div className="flex justify-between">
            <span className="text-[11px] text-wms-dim uppercase tracking-wider">Suggested Location</span>
            <span className="font-mono text-[13px] font-medium text-wms-green">{task?.destination_location || 'Scan to determine'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[11px] text-wms-dim uppercase tracking-wider">Source</span>
            <span className="font-mono text-[12px] text-wms-text">{task?.source_location || '—'}</span>
          </div>
          {palletCode && (
            <div className="pt-2 border-t border-wms-border flex justify-between">
              <span className="text-[11px] text-wms-dim uppercase tracking-wider">Pallet</span>
              <span className="font-mono text-[12px] text-wms-blue">{palletCode}</span>
            </div>
          )}
        </div>

        {done && (
          <div className="flex items-center gap-2 justify-center py-6">
            <CheckCircle2 size={20} className="text-wms-green" />
            <span className="text-wms-green font-medium text-sm">Task Completed</span>
          </div>
        )}
      </div>

      {!done && (
        step === 'scan_pallet' ? (
          <ScanInput label="Scan Pallet Code" placeholder="Scan pallet ID" onConfirm={handlePalletScan} />
        ) : (
          <ScanInput label="Scan Location / Bin" placeholder="Scan bin label or enter location" onConfirm={handleLocationScan} />
        )
      )}

      <BottomNav />
      {showException && (
        <ExceptionOverlay onClose={() => setShowException(false)} taskId={id} operatorId={user?.email} operatorName={user?.full_name} />
      )}
    </div>
  );
}
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ArrowRight, CheckCircle2, MoveRight } from 'lucide-react';
import TopBar from '@/components/wms/TopBar';
import ScanInput from '@/components/wms/ScanInput';
import ExceptionOverlay from '@/components/wms/ExceptionOverlay';
import BottomNav from '@/components/wms/BottomNav';

export default function TransportTask() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [user, setUser] = useState(null);
  const [step, setStep] = useState('scan_source');
  const [sourceCode, setSourceCode] = useState('');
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

  const handleSourceScan = (code) => {
    setSourceCode(code);
    setStep('scan_destination');
  };

  const handleDestinationScan = async (destCode) => {
    await base44.entities.PalletScan.create({
      task_id: id,
      pallet_code: sourceCode,
      quantity: task?.total_qty || 1,
      destination_zone: destCode,
      operator_id: user?.email || 'unknown',
      status: 'confirmed',
    });
    await base44.entities.Task.update(id, { status: 'completed' });
    await base44.entities.ActivityLog.create({
      operator_id: user?.email || 'unknown',
      operator_name: user?.full_name || 'Operator',
      action: 'transport_completed',
      task_id: id,
      task_type: 'transport',
      details: `Moved ${sourceCode} → ${destCode}`,
    });
    setDone(true);
    setTimeout(() => navigate('/transport'), 2000);
  };

  if (loading) return <div className="min-h-screen bg-wms-bg flex items-center justify-center text-wms-dim text-sm">Loading...</div>;

  const steps = [
    { key: 'scan_source',      label: 'Scan Source' },
    { key: 'scan_destination', label: 'Scan Destination' },
  ];

  return (
    <div className="min-h-screen bg-wms-bg flex flex-col pb-16">
      <TopBar title="Transport Task" subtitle={task?.delivery_ref || '—'} onException={() => setShowException(true)} />

      <div className="flex-1 px-4 py-3 space-y-3">
        {/* Steps */}
        <div className="flex items-center gap-2">
          {steps.map((s, i) => (
            <div key={s.key} className="flex items-center gap-2">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                step === s.key ? 'bg-wms-blue text-white' :
                steps.indexOf(steps.find(x => x.key === step)) > i ? 'bg-wms-green text-white' : 'bg-wms-elevated text-wms-faint'
              }`}>{i + 1}</div>
              <span className={`text-[11px] uppercase tracking-wider ${step === s.key ? 'text-wms-text' : 'text-wms-faint'}`}>
                {s.label}
              </span>
              {i < steps.length - 1 && <ArrowRight size={12} className="text-wms-faint" />}
            </div>
          ))}
        </div>

        {/* Route info */}
        <div className="bg-wms-surface border border-wms-border rounded-sm p-3">
          <div className="text-[11px] uppercase tracking-wider text-wms-dim mb-2">Transfer Route</div>
          <div className="flex items-center gap-3">
            <div className="flex-1 text-center">
              <div className="text-[10px] text-wms-faint mb-1">FROM</div>
              <div className={`font-mono text-[13px] ${sourceCode ? 'text-wms-blue' : 'text-wms-faint'}`}>
                {sourceCode || task?.source_location || 'TBD'}
              </div>
            </div>
            <MoveRight size={18} className="text-wms-faint shrink-0" />
            <div className="flex-1 text-center">
              <div className="text-[10px] text-wms-faint mb-1">TO</div>
              <div className={`font-mono text-[13px] ${task?.destination_location ? 'text-wms-green' : 'text-wms-faint'}`}>
                {task?.destination_location || 'TBD'}
              </div>
            </div>
          </div>
        </div>

        {task?.notes && (
          <div className="bg-wms-elevated border border-wms-border rounded-sm px-3 py-2">
            <span className="text-[11px] text-wms-dim">{task.notes}</span>
          </div>
        )}

        {done && (
          <div className="flex items-center gap-2 justify-center py-6">
            <CheckCircle2 size={20} className="text-wms-green" />
            <span className="text-wms-green font-medium text-sm">Transfer Complete</span>
          </div>
        )}
      </div>

      {!done && (
        step === 'scan_source' ? (
          <ScanInput label="Scan Source Pallet / Location" placeholder="Scan source code" onConfirm={handleSourceScan} />
        ) : (
          <ScanInput label="Scan Destination Location" placeholder="Scan destination bin or zone" onConfirm={handleDestinationScan} />
        )
      )}

      <BottomNav />
      {showException && (
        <ExceptionOverlay onClose={() => setShowException(false)} taskId={id} operatorId={user?.email} operatorName={user?.full_name} />
      )}
    </div>
  );
}
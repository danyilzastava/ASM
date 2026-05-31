import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ChevronRight, Plus } from 'lucide-react';
import TopBar from '@/components/wms/TopBar';
import StatusBadge from '@/components/wms/StatusBadge';
import ProgressBar from '@/components/wms/ProgressBar';
import BottomNav from '@/components/wms/BottomNav';

export default function ReceivingList() {
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      const me = await base44.auth.me();
      setUser(me);
      const all = await base44.entities.Task.filter({ type: 'receiving' }, '-created_date', 30);
      setTasks(me?.role === 'admin' ? all : all.filter(t => t.assigned_to === me?.email));
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-wms-bg pb-20">
      <TopBar
        title="Receiving (GR)"
        subtitle={`${tasks.length} task${tasks.length !== 1 ? 's' : ''}`}
        onBack={() => navigate('/')}
        rightElement={
          user?.role === 'admin' ? (
            <button onClick={() => navigate('/receiving/new')} className="text-wms-blue">
              <Plus size={18} strokeWidth={1.5} />
            </button>
          ) : null
        }
      />
      <div className="px-4 pt-3 space-y-2">
        {loading ? (
          Array(3).fill(0).map((_, i) => <div key={i} className="h-20 bg-wms-surface rounded-sm animate-pulse" />)
        ) : tasks.length === 0 ? (
          <div className="text-center py-16 text-wms-faint text-[13px]">No receiving tasks</div>
        ) : (
          tasks.map(task => (
            <button
              key={task.id}
              onClick={() => navigate(`/receiving/${task.id}`)}
              className="w-full text-left bg-wms-surface border border-wms-border rounded-sm p-3 flex items-start gap-3 active:bg-wms-elevated"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[13px] font-medium text-wms-text">{task.delivery_ref || '—'}</span>
                  <StatusBadge status={task.status} size="xs" />
                </div>
                <div className="text-[11px] text-wms-dim mb-1.5">{task.supplier || 'Unknown supplier'}</div>
                {task.total_qty > 0 && (
                  <ProgressBar current={task.scanned_qty || 0} total={task.total_qty} />
                )}
              </div>
              <ChevronRight size={14} className="text-wms-faint mt-1 shrink-0" />
            </button>
          ))
        )}
      </div>
      <BottomNav />
    </div>
  );
}
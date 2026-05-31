import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ChevronRight, MoveRight } from 'lucide-react';
import TopBar from '@/components/wms/TopBar';
import StatusBadge from '@/components/wms/StatusBadge';
import BottomNav from '@/components/wms/BottomNav';

export default function TransportList() {
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      const me = await base44.auth.me();
      setUser(me);
      const all = await base44.entities.Task.filter({ type: 'transport' }, '-created_date', 30);
      setTasks(me?.role === 'admin' ? all : all.filter(t => t.assigned_to === me?.email));
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-wms-bg pb-20">
      <TopBar title="Transport / Transfer" subtitle={`${tasks.length} tasks`} onBack={() => navigate('/')} />
      <div className="px-4 pt-3 space-y-2">
        {loading ? (
          Array(3).fill(0).map((_, i) => <div key={i} className="h-16 bg-wms-surface rounded-sm animate-pulse" />)
        ) : tasks.length === 0 ? (
          <div className="text-center py-16 text-wms-faint text-[13px]">No transport tasks</div>
        ) : (
          tasks.map(task => (
            <button
              key={task.id}
              onClick={() => navigate(`/transport/${task.id}`)}
              className="w-full text-left bg-wms-surface border border-wms-border rounded-sm p-3 flex items-center gap-3 active:bg-wms-elevated"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono text-[12px] text-wms-text">{task.delivery_ref || task.id.slice(0, 10)}</span>
                  <StatusBadge status={task.status} size="xs" />
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="text-wms-dim font-mono">{task.source_location || 'SRC'}</span>
                  <MoveRight size={12} className="text-wms-faint" />
                  <span className="text-wms-green font-mono">{task.destination_location || 'DST'}</span>
                </div>
              </div>
              <ChevronRight size={14} className="text-wms-faint" />
            </button>
          ))
        )}
      </div>
      <BottomNav />
    </div>
  );
}
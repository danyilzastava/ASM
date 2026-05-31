import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ChevronRight } from 'lucide-react';
import TopBar from '@/components/wms/TopBar';
import StatusBadge from '@/components/wms/StatusBadge';
import BottomNav from '@/components/wms/BottomNav';

export default function PutawayList() {
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      const me = await base44.auth.me();
      setUser(me);
      const all = await base44.entities.Task.filter({ type: 'putaway' }, '-created_date', 30);
      setTasks(me?.role === 'admin' ? all : all.filter(t => t.assigned_to === me?.email));
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-wms-bg pb-20">
      <TopBar title="Putaway / Storage" subtitle={`${tasks.length} tasks`} onBack={() => navigate('/')} />
      <div className="px-4 pt-3 space-y-2">
        {loading ? (
          Array(3).fill(0).map((_, i) => <div key={i} className="h-16 bg-wms-surface rounded-sm animate-pulse" />)
        ) : tasks.length === 0 ? (
          <div className="text-center py-16 text-wms-faint text-[13px]">No putaway tasks</div>
        ) : (
          tasks.map(task => (
            <button
              key={task.id}
              onClick={() => navigate(`/putaway/${task.id}`)}
              className="w-full text-left bg-wms-surface border border-wms-border rounded-sm p-3 flex items-center gap-3 active:bg-wms-elevated"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[13px] text-wms-text">{task.delivery_ref || task.id.slice(0, 10)}</span>
                  <StatusBadge status={task.status} size="xs" />
                </div>
                <div className="flex gap-3 text-[11px] text-wms-dim">
                  <span>From: {task.source_location || '—'}</span>
                  <span className="text-wms-faint">→</span>
                  <span className="text-wms-green">{task.destination_location || 'TBD'}</span>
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
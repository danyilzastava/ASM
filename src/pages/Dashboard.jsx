import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ScanLine, LogOut, LayoutDashboard, ChevronRight, Clock } from 'lucide-react';
import TaskTypeIcon from '@/components/wms/TaskTypeIcon';
import StatusBadge from '@/components/wms/StatusBadge';
import ProgressBar from '@/components/wms/ProgressBar';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      const me = await base44.auth.me();
      setUser(me);
      const allTasks = await base44.entities.Task.list('-created_date', 50);
      if (me?.role !== 'admin') {
        setTasks(allTasks.filter(t => t.assigned_to === me.email));
      } else {
        setTasks(allTasks);
      }
      setLoading(false);
    };
    init();
  }, []);

  const filters = ['all', 'receiving', 'putaway', 'picking', 'transport'];
  const filtered = activeFilter === 'all' ? tasks : tasks.filter(t => t.type === activeFilter);

  const taskPath = { receiving: '/receiving', putaway: '/putaway', picking: '/picking', transport: '/transport' };

  const counts = {
    pending: tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    exception: tasks.filter(t => t.status === 'exception').length,
  };

  return (
    <div className="min-h-screen bg-wms-bg pb-4">
      {/* Header */}
      <div className="bg-wms-surface border-b border-wms-border px-4 pt-10 pb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <ScanLine size={16} className="text-wms-blue" strokeWidth={1.5} />
            <span className="text-[11px] uppercase tracking-[0.15em] text-wms-dim font-medium">WMS Scanner</span>
          </div>
          <div className="flex items-center gap-3">
            {user?.role === 'admin' && (
              <button onClick={() => navigate('/supervisor')} className="text-wms-dim hover:text-wms-text">
                <LayoutDashboard size={17} strokeWidth={1.5} />
              </button>
            )}
            <button onClick={() => base44.auth.logout()} className="text-wms-dim hover:text-wms-text">
              <LogOut size={17} strokeWidth={1.5} />
            </button>
          </div>
        </div>
        <div className="text-[15px] font-semibold text-wms-text mt-2">
          {user?.full_name || 'Operator'}
        </div>
        <div className="text-[11px] text-wms-dim">{user?.email}</div>
      </div>

      {/* Status counters */}
      <div className="grid grid-cols-4 border-b border-wms-border">
        {[
          { k: 'pending',     label: 'Pending',  color: 'text-wms-dim' },
          { k: 'in_progress', label: 'Active',   color: 'text-wms-blue' },
          { k: 'completed',   label: 'Done',     color: 'text-wms-green' },
          { k: 'exception',   label: 'Errors',   color: 'text-wms-red' },
        ].map(({ k, label, color }) => (
          <div key={k} className="flex flex-col items-center py-3 border-r border-wms-border last:border-r-0">
            <span className={`text-[20px] font-mono font-medium ${color}`}>{counts[k]}</span>
            <span className="text-[9px] uppercase tracking-wider text-wms-faint mt-0.5">{label}</span>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex overflow-x-auto px-4 py-2 gap-1 bg-wms-bg border-b border-wms-border">
        {filters.map(f => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`shrink-0 px-3 py-1.5 rounded-sm text-[11px] uppercase tracking-wider font-medium transition-colors ${
              activeFilter === f
                ? 'bg-wms-elevated text-wms-text border border-wms-blue'
                : 'text-wms-faint border border-transparent'
            }`}
          >
            {f === 'all' ? 'All' : f}
          </button>
        ))}
      </div>

      {/* Task list */}
      <div className="px-4 pt-3 space-y-2">
        {loading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="h-20 bg-wms-surface rounded-sm animate-pulse" />
          ))
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-wms-faint text-[13px]">No tasks assigned</div>
        ) : (
          filtered.map(task => (
            <button
              key={task.id}
              onClick={() => navigate(`${taskPath[task.type]}/${task.id}`)}
              className="w-full text-left bg-wms-surface border border-wms-border rounded-sm p-3 flex items-start gap-3 active:bg-wms-elevated transition-colors"
            >
              <div className="mt-0.5">
                <TaskTypeIcon type={task.type} size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-[12px] text-wms-text truncate">{task.delivery_ref || task.id.slice(0,12)}</span>
                  <StatusBadge status={task.status} size="xs" />
                </div>
                <div className="text-[11px] text-wms-dim truncate">{task.supplier || task.destination_location || '—'}</div>
                {task.total_qty > 0 && (
                  <div className="mt-1.5">
                    <ProgressBar current={task.scanned_qty || 0} total={task.total_qty} showLabel={false} />
                  </div>
                )}
                <div className="flex items-center gap-1 mt-1">
                  <Clock size={10} className="text-wms-faint" />
                  <span className="text-[10px] text-wms-faint">
                    {new Date(task.created_date).toLocaleDateString()}
                  </span>
                  {task.priority === 'urgent' && (
                    <span className="ml-auto text-[9px] uppercase tracking-wider text-wms-amber font-medium">URGENT</span>
                  )}
                </div>
              </div>
              <ChevronRight size={14} className="text-wms-faint mt-1 shrink-0" />
            </button>
          ))
        )}
      </div>
    </div>
  );
}
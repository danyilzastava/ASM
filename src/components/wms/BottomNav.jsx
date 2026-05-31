import { PackageCheck, Warehouse, ShoppingCart, Truck } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const tabs = [
  { id: 'receiving',  label: 'Receiving',  Icon: PackageCheck, path: '/receiving' },
  { id: 'putaway',    label: 'Putaway',    Icon: Warehouse,    path: '/putaway' },
  { id: 'picking',    label: 'Picking',    Icon: ShoppingCart, path: '/picking' },
  { id: 'transport',  label: 'Transport',  Icon: Truck,        path: '/transport' },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-wms-surface border-t border-wms-border z-40">
      <div className="grid grid-cols-4 max-w-md mx-auto">
        {tabs.map(({ id, label, Icon, path }) => {
          const active = location.pathname.startsWith(path);
          return (
            <button
              key={id}
              onClick={() => navigate(path)}
              className={`flex flex-col items-center gap-1 py-3 px-2 transition-colors ${
                active ? 'text-wms-blue' : 'text-wms-faint hover:text-wms-dim'
              }`}
            >
              <div className="relative">
                <Icon size={20} strokeWidth={active ? 2 : 1.5} />
                {active && (
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-wms-blue" />
                )}
              </div>
              <span className={`text-[10px] font-medium uppercase tracking-wider ${active ? 'text-wms-blue' : 'text-wms-faint'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
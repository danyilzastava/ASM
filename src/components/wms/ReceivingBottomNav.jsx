import { PackageCheck, Hash, Layers } from 'lucide-react';

const TABS = [
  { id: 'receiving',      label: 'RECEIVING',      Icon: PackageCheck },
  { id: 'serialization',  label: 'SERIALIZATION',  Icon: Hash },
  { id: 'pallet',         label: 'PALLET',         Icon: Layers },
];

export default function ReceivingBottomNav({ active = 'receiving', onChange }) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-wms-surface border-t border-wms-border z-40">
      <div className="grid grid-cols-3">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onChange?.(id)}
              className={`flex flex-col items-center gap-1 py-3 px-2 transition-colors ${isActive ? 'text-wms-blue' : 'text-wms-faint hover:text-wms-dim'}`}
            >
              <Icon size={20} strokeWidth={isActive ? 2 : 1.5} />
              <span className={`text-[9px] font-medium tracking-wider ${isActive ? 'text-wms-blue' : 'text-wms-faint'}`}>
                {label}
              </span>
              {isActive && <div className="absolute bottom-0 w-8 h-[2px] bg-wms-blue rounded-t-full" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
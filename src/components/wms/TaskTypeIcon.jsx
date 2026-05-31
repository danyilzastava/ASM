import { PackageCheck, Warehouse, ShoppingCart, Truck } from 'lucide-react';

const icons = {
  receiving:  { Icon: PackageCheck, color: 'text-wms-blue' },
  putaway:    { Icon: Warehouse,    color: 'text-wms-green' },
  picking:    { Icon: ShoppingCart, color: 'text-wms-amber' },
  transport:  { Icon: Truck,        color: 'text-wms-dim' },
};

export default function TaskTypeIcon({ type, size = 18 }) {
  const { Icon, color } = icons[type] || icons.receiving;
  return <Icon size={size} className={color} strokeWidth={1.5} />;
}
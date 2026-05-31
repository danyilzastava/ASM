export default function ProgressBar({ current, total, showLabel = true }) {
  const pct = total > 0 ? Math.min((current / total) * 100, 100) : 0;
  const color = pct === 100 ? 'bg-wms-green' : 'bg-wms-blue';
  return (
    <div className="space-y-1.5">
      {showLabel && (
        <div className="flex justify-between items-baseline">
          <span className="text-[11px] text-wms-dim uppercase tracking-wider font-medium">Progress</span>
          <span className="font-mono text-[13px] text-wms-text">
            {current} <span className="text-wms-faint">/</span> {total}
          </span>
        </div>
      )}
      <div className="h-[3px] bg-wms-elevated rounded-full overflow-hidden">
        <div
          className={`h-full ${color} transition-all duration-300`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
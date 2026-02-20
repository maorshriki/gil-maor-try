import { fmtK } from './analyticsHelpers';

interface Props {
  data: [string, number][];
}

export default function WeeklyBarChart({ data }: Props) {
  if (!data.length) return null;
  const max = Math.max(...data.map(([, v]) => v), 1);

  return (
    <div className="flex items-end gap-1.5 h-[88px]">
      {data.map(([label, value], idx) => {
        const pct = (value / max) * 100;
        return (
          <div key={label} className="flex-1 flex flex-col items-center gap-1.5">
            <span className="text-[9px] text-zinc-500 tabular-nums">{fmtK(value)}</span>
            <div className="w-full rounded-t-lg relative overflow-hidden" style={{ height: `${Math.max(pct * 0.62, 6)}px` }}>
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#00d4aa] to-[#00f5c8] opacity-90 rounded-t-lg analytics-bar-fill"
                style={{ animationDelay: `${idx * 80}ms` }}
              />
            </div>
            <span className="text-[9px] text-zinc-600">{label}</span>
          </div>
        );
      })}
    </div>
  );
}

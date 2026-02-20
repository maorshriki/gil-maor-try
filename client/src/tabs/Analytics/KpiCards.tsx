import type { ReactNode } from 'react';

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string;
  sub?: string;
  accent?: string;
  wide?: boolean;
  badge?: string;
}

export function StatCard({ icon, label, value, sub, accent = 'text-white', badge, wide }: StatCardProps) {
  return (
    <div className={`bg-[#0d1120] rounded-2xl border border-white/[0.07] p-4 analytics-card ${wide ? 'col-span-2' : ''}`}>
      <div className="flex items-start justify-between mb-2.5">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-white/[0.05]">
          {icon}
        </div>
        {badge && (
          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/20 text-emerald-400 uppercase tracking-wide">
            {badge}
          </span>
        )}
      </div>
      <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-0.5">{label}</p>
      <p className={`text-[20px] font-black leading-none tracking-tight ${accent}`}>{value}</p>
      {sub && <p className="text-[11px] text-zinc-600 mt-1">{sub}</p>}
    </div>
  );
}

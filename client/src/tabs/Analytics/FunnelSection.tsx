import { useState } from 'react';
import { FunnelIcon, ChevronRightIcon } from '../../components/ui/Icons';
import { useT } from '../../i18n';
import type { FunnelStage } from './analyticsHelpers';

interface Props {
  funnel: FunnelStage[];
  totalEvents: number;
  conversionRate: number;
}

function FunnelBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <div className="w-[80px] shrink-0">
        <p className="text-[11px] text-zinc-400 truncate">{label}</p>
      </div>
      <div className="flex-1 h-2 bg-white/[0.06] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700 analytics-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-[12px] font-bold tabular-nums" style={{ color, minWidth: 20, textAlign: 'right' }}>{count}</span>
    </div>
  );
}

export default function FunnelSection({ funnel, totalEvents, conversionRate }: Props) {
  const t = useT();
  const [open, setOpen] = useState(false);

  const funnelWithLabels = funnel.map((stage) => {
    const keyMap: Record<string, string> = {
      'New Leads':    'analytics.newLeads',
      'Consulting':   'analytics.consulting',
      'Negotiating':  'analytics.negotiating',
      'Deposit Paid': 'analytics.depositPaid',
      'Closed':       'analytics.closedTitle',
    };
    return { ...stage, localLabel: t(keyMap[stage.label] ?? stage.label) };
  });

  return (
    <div className="bg-[#0d1120] rounded-2xl border border-white/[0.07] px-4 pt-4 pb-4 mb-3">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between mb-3"
      >
        <div className="flex items-center gap-2">
          <FunnelIcon className="h-4 w-4 text-sky-400" />
          <p className="text-[12px] font-bold text-white">{t('analytics.dealFunnel')}</p>
        </div>
        <ChevronRightIcon className={`h-4 w-4 text-zinc-600 transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>

      {open ? (
        <div className="space-y-2.5 animate-fade-slide-up">
          {funnelWithLabels.map(({ localLabel, count, color }) => (
            <FunnelBar
              key={localLabel}
              label={localLabel}
              count={count}
              total={totalEvents}
              color={color}
            />
          ))}
          <div className="mt-2 pt-2 border-t border-white/[0.05] flex justify-between">
            <span className="text-[11px] text-zinc-500">{t('analytics.conversionRate')}</span>
            <span className="text-[11px] font-bold text-emerald-400">{conversionRate.toFixed(1)}%</span>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          {funnelWithLabels.map(({ localLabel, count, color }) => (
            <div key={localLabel} className="flex-1 text-center">
              <p className="text-[16px] font-black" style={{ color }}>{count}</p>
              <p className="text-[9px] text-zinc-600 leading-tight">{localLabel.split(' ')[0]}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { TrendUpIcon } from '../../components/ui/Icons';
import { useT } from '../../i18n';
import { fmtK } from './analyticsHelpers';

interface Props {
  pipelineValue: number;
  projectedRevenue: number;
  openCount: number;
  outstanding: number;
  roi: number;
  conversionRate: number;
}

export default function ForecastCard({ pipelineValue, projectedRevenue, openCount, outstanding, roi, conversionRate }: Props) {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-violet-500/25 bg-gradient-to-br from-violet-900/20 to-[#0d1120] px-5 pt-5 pb-4 mb-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[10px] font-bold text-violet-400 uppercase tracking-wider">{t('analytics.aiForecast')}</span>
        <span className="px-1.5 py-0.5 rounded-full bg-violet-500/20 border border-violet-400/20 text-[9px] font-bold text-violet-300">COPILOT</span>
      </div>
      <div className="flex items-end justify-between mb-2">
        <div>
          <p className="text-[11px] text-zinc-500 mb-0.5">{t('analytics.ifPipeline')}</p>
          <p className="text-[28px] font-black text-white leading-none">{fmtK(projectedRevenue)}</p>
        </div>
        <TrendUpIcon className="h-6 w-6 text-violet-400" />
      </div>
      <p className="text-[11px] text-zinc-500 leading-relaxed mb-3">
        {openCount} {t('analytics.activeLeads')} · {t('analytics.potential')} {fmtK(pipelineValue)} {t('analytics.inPipeline')}{' '}
        {t('analytics.closeRateTrend')} {conversionRate.toFixed(0)}%.
      </p>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="text-[11px] font-bold text-[#00d4aa] hover:text-[#00f5c8] transition-colors uppercase tracking-wide"
      >
        {open ? t('analytics.hide') : t('analytics.viewDetails')} →
      </button>
      {open && (
        <div className="mt-3 pt-3 border-t border-violet-500/20 space-y-2 animate-fade-slide-up">
          {[
            { labelKey: 'analytics.openPipeline',      value: fmtK(pipelineValue) },
            { labelKey: 'analytics.expectedClosures',  value: `${Math.round(openCount * 0.55)} ${t('analytics.deals')}` },
            { labelKey: 'analytics.depositsOutstanding', value: fmtK(outstanding) },
            { labelKey: 'analytics.projectedTotal',    value: fmtK(projectedRevenue) },
            { labelKey: 'analytics.estROI',            value: `${roi.toFixed(0)}%` },
          ].map(({ labelKey, value }) => (
            <div key={labelKey} className="flex items-center justify-between">
              <span className="text-[12px] text-zinc-500">{t(labelKey)}</span>
              <span className="text-[12px] font-semibold text-zinc-200">{value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

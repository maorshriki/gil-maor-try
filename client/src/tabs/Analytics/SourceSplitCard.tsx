import { SpeedIcon } from '../../components/ui/Icons';
import { useT } from '../../i18n';
import { fmt } from './analyticsHelpers';

interface Props {
  igRevenue: number;
  waRevenue: number;
  igLeads: number;
  waLeads: number;
}

function SourceBar({ ig, wa }: { ig: number; wa: number }) {
  const total = ig + wa || 1;
  const igPct = (ig / total) * 100;
  return (
    <div className="w-full h-2.5 rounded-full overflow-hidden flex relative">
      <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-l-full" style={{ width: `${igPct}%` }} />
      <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 flex-1 rounded-r-full" />
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[analytics-shimmer_3.4s_linear_infinite]" />
    </div>
  );
}

export default function SourceSplitCard({ igRevenue, waRevenue, igLeads, waLeads }: Props) {
  const t = useT();

  return (
    <div className="bg-[#0d1120] rounded-2xl border border-white/[0.07] px-4 pt-4 pb-4 mb-3">
      <div className="flex items-center gap-2 mb-3">
        <SpeedIcon className="h-4 w-4 text-orange-400" />
        <p className="text-[12px] font-bold text-white">{t('analytics.sourceSplit')}</p>
      </div>
      <SourceBar ig={igRevenue + igLeads} wa={waRevenue + waLeads} />
      <div className="flex justify-between mt-3">
        <div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500" />
            <span className="text-[11px] text-zinc-400 font-medium">{t('analytics.instagram')}</span>
          </div>
          <p className="text-[15px] font-black text-white">{fmt(igRevenue)}</p>
          <p className="text-[10px] text-zinc-600">{igLeads} {t('analytics.openLeads')}</p>
        </div>
        <div className="text-end">
          <div className="flex items-center gap-1.5 mb-0.5 justify-end">
            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400" />
            <span className="text-[11px] text-zinc-400 font-medium">{t('analytics.whatsapp')}</span>
          </div>
          <p className="text-[15px] font-black text-white">{fmt(waRevenue)}</p>
          <p className="text-[10px] text-zinc-600">{waLeads} {t('analytics.openLeads')}</p>
        </div>
      </div>
    </div>
  );
}

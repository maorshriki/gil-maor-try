import { useState, useEffect, useMemo } from 'react';
import type { EventCard } from '../../types';
import { fetchEvents } from '../../api/client';
import {
  TrendUpIcon, MoneyIcon, ReceiptIcon,
  AlertIcon, CartIcon, PercentIcon, CompassIcon,
} from '../../components/ui/Icons';
import { useLanguage, useT } from '../../i18n';
import { computeMetrics, fmt, fmtK } from './analyticsHelpers';
import WeeklyBarChart from './WeeklyBarChart';
import SourceSplitCard from './SourceSplitCard';
import FunnelSection from './FunnelSection';
import ForecastCard from './ForecastCard';
import { StatCard } from './KpiCards';
import PeriodPicker, { periodToRange, type Period } from '../../components/PeriodPicker';

function filterByPeriod(events: EventCard[], period: Period): EventCard[] {
  const range = periodToRange(period);
  if (!range) return events;
  const [from, to] = range;
  return events.filter((e) => {
    const d = new Date(e.createdAt);
    return d >= from && d <= to;
  });
}

export default function Analytics() {
  const { language } = useLanguage();
  const t = useT();
  const [events, setEvents] = useState<EventCard[] | null>(null);
  const [period, setPeriod] = useState<Period>({ preset: 'all' });

  useEffect(() => {
    fetchEvents().then(setEvents).catch(console.error);
  }, []);

  const filteredEvents = useMemo(
    () => events ? filterByPeriod(events, period) : null,
    [events, period],
  );

  const m = useMemo(
    () => filteredEvents && filteredEvents.length > 0 ? computeMetrics(filteredEvents) : null,
    [filteredEvents],
  );

  const monthLabel = m
    ? m.latestDate.toLocaleDateString(language === 'he' ? 'he-IL' : 'en-IL', { month: 'long', year: 'numeric' })
    : '';

  return (
    <div className="flex flex-col h-full bg-[#07090f]">

      {/* ── Header ─────────────────────────────────────────── */}
      <header className="px-5 pt-6 pb-2 shrink-0">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-[24px] font-black text-white tracking-tight leading-none">
              {t('analytics.title')}
            </h1>
            {m && (
              <p className="text-[12px] text-zinc-600 mt-1">{monthLabel}</p>
            )}
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="w-2 h-2 rounded-full bg-[#00d4aa] analytics-live-dot" />
            <span className="text-[10px] text-zinc-600 font-medium">live</span>
          </div>
        </div>
      </header>

      {/* ── Period picker ──────────────────────────────────── */}
      <div className="px-5 pt-3 pb-3 shrink-0">
        <PeriodPicker value={period} onChange={setPeriod} />
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-2">
        {!filteredEvents ? (
          <div className="space-y-3">
            {[180, 120, 200, 160].map((h, i) => (
              <div key={i} className="bg-[#0d1120] rounded-2xl border border-white/[0.07] animate-pulse" style={{ height: h }} />
            ))}
          </div>
        ) : !m ? (
          <div className="flex flex-col items-center justify-center h-48 gap-3">
            <p className="text-zinc-500 text-sm text-center">No data for this period</p>
          </div>
        ) : (
          <>
            {/* Hero: Revenue this month */}
            <div className="bg-[#0d1120] rounded-2xl border border-white/[0.07] px-5 pt-5 pb-4 mb-3 analytics-card">
              <p className="text-[11px] text-zinc-500 uppercase tracking-wider font-semibold mb-1">
                {t('analytics.revenueCollected')} · {monthLabel}
              </p>
              <div className="flex items-end gap-3 mb-1">
                <h2 className="text-[34px] font-black text-white leading-none tracking-tight">
                  {fmt(m.revenueCollected)}
                </h2>
                <div className="flex items-center gap-1 mb-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/20 analytics-float">
                  <TrendUpIcon className="h-3 w-3 text-emerald-400" />
                  <span className="text-[11px] font-bold text-emerald-400">
                    {m.conversionRate.toFixed(0)}% {t('analytics.convShort')}
                  </span>
                </div>
              </div>
              <p className="text-[12px] text-zinc-500">
                {m.closedCount} {t('analytics.closedDeals')} · {t('analytics.avg')} {fmt(m.avgDeal)} {t('analytics.perDeal')}
              </p>
            </div>

            {/* 3-card KPI row */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              <div className="bg-[#0d1120] rounded-2xl border border-white/[0.07] p-3.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/15 flex items-center justify-center mb-2.5">
                  <ReceiptIcon className="h-4 w-4 text-amber-400" />
                </div>
                <p className="text-[9px] text-zinc-500 uppercase tracking-wide mb-0.5">{t('analytics.deposits')}</p>
                <p className="text-[16px] font-black text-amber-400 leading-none">{fmtK(m.totalDeposits)}</p>
                <p className="text-[9px] text-zinc-600 mt-1">{t('analytics.paidIn')}</p>
              </div>
              <div className="bg-[#0d1120] rounded-2xl border border-white/[0.07] p-3.5">
                <div className="w-8 h-8 rounded-xl bg-red-500/15 flex items-center justify-center mb-2.5">
                  <AlertIcon className="h-4 w-4 text-red-400" />
                </div>
                <p className="text-[9px] text-zinc-500 uppercase tracking-wide mb-0.5">{t('analytics.owed')}</p>
                <p className="text-[16px] font-black text-red-400 leading-none">{fmtK(m.outstanding)}</p>
                <p className="text-[9px] text-zinc-600 mt-1">{t('analytics.outstanding')}</p>
              </div>
              <div className="bg-[#0d1120] rounded-2xl border border-white/[0.07] p-3.5">
                <div className="w-8 h-8 rounded-xl bg-[#00d4aa]/15 flex items-center justify-center mb-2.5">
                  <MoneyIcon className="h-4 w-4 text-[#00d4aa]" />
                </div>
                <p className="text-[9px] text-zinc-500 uppercase tracking-wide mb-0.5">{t('analytics.pipeline')}</p>
                <p className="text-[16px] font-black text-[#00d4aa] leading-none">{fmtK(m.pipelineValue)}</p>
                <p className="text-[9px] text-zinc-600 mt-1">{t('analytics.openDeals')}</p>
              </div>
            </div>

            {/* Weekly bar chart */}
            <div className="bg-[#0d1120] rounded-2xl border border-white/[0.07] px-4 pt-4 pb-3 mb-3">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[12px] font-bold text-white">{t('analytics.weeklyRevenue')}</p>
                <span className="text-[10px] text-zinc-500">{t('analytics.byClosingDate')}</span>
              </div>
              {m.weeklyRevenue.length > 0 ? (
                <WeeklyBarChart data={m.weeklyRevenue} />
              ) : (
                <p className="text-[12px] text-zinc-600 text-center py-4">{t('analytics.noClosedDeals')}</p>
              )}
            </div>

            {/* ROI + Avg deal */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              <StatCard
                icon={<PercentIcon className="h-4 w-4 text-violet-400" />}
                label={t('analytics.businessROI')}
                value={`${m.roi.toFixed(0)}%`}
                sub={t('analytics.roiSub')}
                accent="text-violet-400"
                badge="est."
              />
              <StatCard
                icon={<CartIcon className="h-4 w-4 text-[#00d4aa]" />}
                label={t('analytics.avgDeal')}
                value={fmt(m.avgDeal)}
                sub={`${m.closedCount} ${t('analytics.closedShort')}`}
                accent="text-white"
              />
            </div>

            {/* Source split */}
            <SourceSplitCard
              igRevenue={m.igRevenue}
              waRevenue={m.waRevenue}
              igLeads={m.igLeads}
              waLeads={m.waLeads}
            />

            {/* Deal funnel */}
            <FunnelSection
              funnel={m.funnel}
              totalEvents={filteredEvents.length}
              conversionRate={m.conversionRate}
            />

            {/* At-risk alert */}
            {m.atRisk > 0 && (
              <div className="bg-red-500/8 border border-red-500/20 rounded-2xl px-4 py-3 mb-3 flex items-center gap-3">
                <AlertIcon className="h-5 w-5 text-red-400 shrink-0" />
                <div>
                  <p className="text-[13px] font-bold text-red-300">{m.atRisk} {t('analytics.atRiskDeals')}</p>
                  <p className="text-[11px] text-red-400/70">{t('analytics.noResponsePot')} {fmtK(m.atRiskValue)}</p>
                </div>
              </div>
            )}

            {/* AI Forecast */}
            <ForecastCard
              pipelineValue={m.pipelineValue}
              projectedRevenue={m.projectedRevenue}
              openCount={m.openCount}
              outstanding={m.outstanding}
              roi={m.roi}
              conversionRate={m.conversionRate}
            />

            {/* Quick stats grid */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <StatCard
                icon={<CompassIcon className="h-4 w-4 text-sky-400" />}
                label={t('analytics.activeLeadsTitle')}
                value={String(m.openCount)}
                sub={`${m.atRisk} ${t('analytics.atRisk')}`}
                accent="text-sky-400"
              />
              <StatCard
                icon={<ReceiptIcon className="h-4 w-4 text-emerald-400" />}
                label={t('analytics.closedTitle')}
                value={String(m.closedCount)}
                sub={`₪${(m.revenueCollected / 1000).toFixed(1)}K ${t('analytics.collected')}`}
                accent="text-emerald-400"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

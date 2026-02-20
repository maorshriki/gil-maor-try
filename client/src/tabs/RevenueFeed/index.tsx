import { useState, useEffect, useMemo } from 'react';
import type { EventCard } from '../../types';
import { fetchEvents, patchEventAction } from '../../api/client';
import { useT } from '../../i18n';
import { matchChip, type ChipId } from './feedHelpers';
import FilterChips from './FilterChips';
import FeedCard from './FeedCard';
import CompactCard from './CompactCard';
import ConversationModal from './ConversationModal';
import PeriodPicker, { periodToRange, type Period } from '../../components/PeriodPicker';

type ViewMode = 'list' | 'compact';

function filterByPeriod(events: EventCard[], period: Period): EventCard[] {
  const range = periodToRange(period);
  if (!range) return events;
  const [from, to] = range;
  return events.filter((e) => {
    const d = new Date(e.createdAt);
    return d >= from && d <= to;
  });
}

/* ── view-mode icons ────────────────────────────────────────── */
function ListIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`h-4 w-4 ${active ? 'text-[#00d4aa]' : 'text-zinc-500'}`}>
      <rect x="2"  y="4"  width="16" height="2.5" rx="1.25" fill="currentColor" />
      <rect x="2"  y="9"  width="16" height="2.5" rx="1.25" fill="currentColor" />
      <rect x="2"  y="14" width="16" height="2.5" rx="1.25" fill="currentColor" />
    </svg>
  );
}
function GridIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`h-4 w-4 ${active ? 'text-[#00d4aa]' : 'text-zinc-500'}`}>
      <rect x="2"    y="2"    width="7.5" height="7.5" rx="1.5" fill="currentColor" />
      <rect x="10.5" y="2"    width="7.5" height="7.5" rx="1.5" fill="currentColor" />
      <rect x="2"    y="10.5" width="7.5" height="7.5" rx="1.5" fill="currentColor" />
      <rect x="10.5" y="10.5" width="7.5" height="7.5" rx="1.5" fill="currentColor" />
    </svg>
  );
}

/* ─── main component ─────────────────────────────────────────── */
export default function RevenueFeed() {
  const t = useT();
  const [events, setEvents]           = useState<EventCard[] | null>(null);
  const [activeChip, setActiveChip]   = useState<ChipId>('all');
  const [period, setPeriod]           = useState<Period>({ preset: 'all' });
  const [activeConv, setActiveConv]   = useState<EventCard | null>(null);
  const [actionFlash, setActionFlash] = useState<string | null>(null);
  const [viewMode, setViewMode]       = useState<ViewMode>('list');

  useEffect(() => {
    fetchEvents().then(setEvents).catch(console.error);
  }, []);

  const allEvents = events ?? [];

  const byPeriod = useMemo(
    () => filterByPeriod(allEvents, period),
    [allEvents, period],
  );

  const filtered = useMemo(
    () => byPeriod.filter((e) => matchChip(e, activeChip)),
    [byPeriod, activeChip],
  );

  const flash = (msg: string) => {
    setActionFlash(msg);
    setTimeout(() => setActionFlash(null), 2200);
  };

  const handleMarkClosed = async (id: string) => {
    try {
      const updated = await patchEventAction(id, 'mark_closed');
      setEvents((prev) => prev ? prev.map((e) => e.id === id ? updated : e) : prev);
      flash(t('feed.flash.closed'));
    } catch { flash(t('feed.flash.failed')); }
  };

  const handleMarkFollowUp = async (id: string) => {
    try {
      const updated = await patchEventAction(id, 'mark_follow_up');
      setEvents((prev) => prev ? prev.map((e) => e.id === id ? updated : e) : prev);
      flash(t('feed.flash.followUp'));
    } catch { flash(t('feed.flash.failed')); }
  };

  return (
    <div className="relative flex flex-col h-full bg-[#07090f]">

      {/* ── Header ─────────────────────────────────────────── */}
      <header className="px-5 pt-6 pb-2 flex items-start justify-between shrink-0">
        <div>
          <h1 className="text-[24px] font-black text-white tracking-tight leading-none">
            {t('feed.title')}
          </h1>
          {events !== null && (
            <p className="text-[12px] text-zinc-600 mt-1 tabular-nums">
              {filtered.length} {t('feed.events')}
            </p>
          )}
        </div>

        <div className="flex items-center gap-0.5 bg-[#0d1120] border border-white/[0.08] rounded-xl p-1 mt-1">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
              viewMode === 'list' ? 'bg-white/10' : 'hover:bg-white/[0.04]'
            }`}
          >
            <ListIcon active={viewMode === 'list'} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('compact')}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
              viewMode === 'compact' ? 'bg-white/10' : 'hover:bg-white/[0.04]'
            }`}
          >
            <GridIcon active={viewMode === 'compact'} />
          </button>
        </div>
      </header>

      {/* ── Period picker (same as Analytics) ─────────────── */}
      <div className="px-5 pt-2 pb-0 shrink-0">
        <PeriodPicker value={period} onChange={(p) => { setPeriod(p); setActiveChip('all'); }} />
      </div>

      {/* ── Type / status chips ────────────────────────────── */}
      <div className="px-5 pt-2 pb-3 shrink-0">
        <FilterChips all={byPeriod} active={activeChip} onChange={setActiveChip} />
      </div>

      {/* ── Flash notification ────────────────────────────── */}
      {actionFlash && (
        <div className="mx-5 mb-2 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/20 text-emerald-300 text-[12px] font-medium shrink-0">
          {actionFlash}
        </div>
      )}

      {/* ── Content ─────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-4">
        {events === null ? (
          viewMode === 'list' ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-[#0d1120] rounded-2xl border border-white/[0.07] h-[300px] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-2">
              {[...Array(15)].map((_, i) => (
                <div key={i} className="bg-[#0d1120] rounded-2xl border border-white/[0.07] h-[88px] animate-pulse" />
              ))}
            </div>
          )
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 gap-2">
            <p className="text-zinc-500 text-sm">{t('common.nothing')}</p>
            <button
              type="button"
              onClick={() => { setActiveChip('all'); setPeriod({ preset: 'all' }); }}
              className="text-[#00d4aa] text-[12px] font-semibold hover:text-[#00f5c8] transition-colors"
            >
              {t('common.showAll')}
            </button>
          </div>
        ) : viewMode === 'list' ? (
          filtered.map((event) => (
            <FeedCard
              key={event.id}
              event={event}
              onOpen={setActiveConv}
              onMarkClosed={handleMarkClosed}
              onMarkFollowUp={handleMarkFollowUp}
            />
          ))
        ) : (
          <div className="grid grid-cols-5 gap-2">
            {filtered.map((event) => (
              <CompactCard
                key={event.id}
                event={event}
                onOpen={setActiveConv}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Conversation modal ─────────────────────────────── */}
      {activeConv && (
        <ConversationModal
          event={activeConv}
          onClose={() => setActiveConv(null)}
          onMarkClosed={handleMarkClosed}
          onMarkFollowUp={handleMarkFollowUp}
        />
      )}
    </div>
  );
}

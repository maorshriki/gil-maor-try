import { useMemo } from 'react';
import type { EventCard } from '../../types';
import { useLanguage, useT } from '../../i18n';

export type MonthKey = 'all' | string; // 'all' or 'YYYY-MM'

interface Props {
  events: EventCard[];
  active: MonthKey;
  onChange: (m: MonthKey) => void;
}

export default function MonthFilter({ events, active, onChange }: Props) {
  const t = useT();
  const { language } = useLanguage();

  const months = useMemo(() => {
    const seen = new Set<string>();
    events.forEach((e) => {
      const d = new Date(e.createdAt);
      if (!isNaN(d.getTime())) seen.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    });
    return Array.from(seen).sort().reverse(); // most-recent first
  }, [events]);

  if (months.length <= 1) return null;

  const formatMonth = (key: string) => {
    const [y, m] = key.split('-').map(Number);
    const d = new Date(y, m - 1, 1);
    return d.toLocaleDateString(language === 'he' ? 'he-IL' : 'en-US', { month: 'short', year: '2-digit' });
  };

  return (
    <div className="flex gap-1.5 overflow-x-auto pb-0.5 shrink-0" style={{ scrollbarWidth: 'none' }}>
      <Chip label={t('period.all')} active={active === 'all'} onClick={() => onChange('all')} />
      {months.map((mk) => (
        <Chip key={mk} label={formatMonth(mk)} active={active === mk} onClick={() => onChange(mk)} />
      ))}
    </div>
  );
}

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold transition-all duration-200 border ${
        active
          ? 'bg-white/10 border-white/25 text-white'
          : 'bg-transparent border-white/[0.07] text-zinc-500 hover:text-zinc-300 hover:border-white/15'
      }`}
    >
      {label}
    </button>
  );
}

export function filterByMonth(events: EventCard[], month: MonthKey): EventCard[] {
  if (month === 'all') return events;
  const [y, m] = month.split('-').map(Number);
  return events.filter((e) => {
    const d = new Date(e.createdAt);
    return d.getFullYear() === y && d.getMonth() + 1 === m;
  });
}

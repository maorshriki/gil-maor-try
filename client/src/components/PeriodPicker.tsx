import { useState } from 'react';
import { useT } from '../i18n';

export type PeriodPreset = '7d' | '30d' | 'all' | 'custom';

export interface DateRange {
  from: string; // ISO date string YYYY-MM-DD
  to: string;
}

export interface Period {
  preset: PeriodPreset;
  custom?: DateRange;
}

interface Props {
  value: Period;
  onChange: (p: Period) => void;
}

const PRESETS: { id: PeriodPreset; labelKey: string }[] = [
  { id: '7d',  labelKey: 'period.week' },
  { id: '30d', labelKey: 'period.month' },
  { id: 'all', labelKey: 'period.all' },
  { id: 'custom', labelKey: 'period.custom' },
];

export default function PeriodPicker({ value, onChange }: Props) {
  const t = useT();
  const [draft, setDraft] = useState<DateRange>(
    value.custom ?? { from: '', to: '' },
  );

  const selectPreset = (id: PeriodPreset) => {
    if (id === 'custom') {
      onChange({ preset: 'custom', custom: draft.from && draft.to ? draft : undefined });
    } else {
      onChange({ preset: id });
    }
  };

  const applyCustom = () => {
    if (draft.from && draft.to) onChange({ preset: 'custom', custom: draft });
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Preset pills row */}
      <div className="flex gap-1.5 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
        {PRESETS.map(({ id, labelKey }) => {
          const active = value.preset === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => selectPreset(id)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-all duration-200 border ${
                active
                  ? 'bg-[#00d4aa] border-[#00d4aa] text-[#07090f] shadow-[0_0_10px_rgba(0,212,170,0.25)]'
                  : 'bg-transparent border-white/[0.09] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
              }`}
            >
              {t(labelKey)}
            </button>
          );
        })}
      </div>

      {/* Custom date-range expander */}
      {value.preset === 'custom' && (
        <div className="flex items-center gap-2 bg-[#0d1120] border border-white/[0.09] rounded-2xl px-3 py-2.5 animate-fade-slide-up">
          <div className="flex-1 flex flex-col gap-0.5">
            <label className="text-[9px] text-zinc-600 uppercase tracking-widest font-semibold">{t('period.from')}</label>
            <input
              type="date"
              value={draft.from}
              onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value }))}
              className="bg-transparent text-[12px] text-zinc-200 outline-none w-full [color-scheme:dark]"
            />
          </div>

          <div className="w-px h-7 bg-white/[0.07]" />

          <div className="flex-1 flex flex-col gap-0.5">
            <label className="text-[9px] text-zinc-600 uppercase tracking-widest font-semibold">{t('period.to')}</label>
            <input
              type="date"
              value={draft.to}
              min={draft.from}
              onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value }))}
              className="bg-transparent text-[12px] text-zinc-200 outline-none w-full [color-scheme:dark]"
            />
          </div>

          <button
            type="button"
            onClick={applyCustom}
            disabled={!draft.from || !draft.to}
            className="shrink-0 px-3 py-1.5 rounded-xl bg-[#00d4aa] text-[#07090f] text-[11px] font-bold disabled:opacity-30 transition-all hover:bg-[#00f5c8] active:scale-95"
          >
            {t('period.apply')}
          </button>
        </div>
      )}
    </div>
  );
}

/** Return a [from, to] Date range for a given Period, or null (= no filter) */
export function periodToRange(p: Period): [Date, Date] | null {
  const now = new Date();
  const startOfDay = (d: Date) => { d.setHours(0, 0, 0, 0); return d; };
  const endOfDay   = (d: Date) => { d.setHours(23, 59, 59, 999); return d; };

  switch (p.preset) {
    case '7d': {
      const from = startOfDay(new Date(now));
      from.setDate(from.getDate() - 6);
      return [from, endOfDay(new Date(now))];
    }
    case '30d': {
      const from = startOfDay(new Date(now));
      from.setDate(from.getDate() - 29);
      return [from, endOfDay(new Date(now))];
    }
    case 'all':
      return null;
    case 'custom':
      if (p.custom?.from && p.custom?.to) {
        return [
          startOfDay(new Date(p.custom.from)),
          endOfDay(new Date(p.custom.to)),
        ];
      }
      return null;
  }
}

import type { EventCard } from '../../types';
import { InstagramIcon, WhatsAppIcon } from '../../components/ui/Icons';
import { useT } from '../../i18n';
import { CHIP_DEFS, matchChip, type ChipId } from './feedHelpers';

interface Props {
  all: EventCard[];
  active: ChipId;
  onChange: (c: ChipId) => void;
}

export default function FilterChips({ all, active, onChange }: Props) {
  const t = useT();

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 shrink-0 scroll-smooth" style={{ scrollbarWidth: 'none' }}>
      {CHIP_DEFS.map(({ id, labelKey, dot, icon }) => {
        const label = t(labelKey);
        const count = id === 'all' ? all.length : all.filter((e) => matchChip(e, id)).length;
        if (count === 0 && id !== 'all') return null;
        const isActive = active === id;

        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`shrink-0 flex items-center gap-1.5 pl-3 pr-2.5 py-1.5 rounded-full text-[12px] font-semibold transition-all duration-200 border ${
              isActive
                ? 'bg-[#00d4aa] border-[#00d4aa] text-[#07090f] shadow-[0_0_10px_rgba(0,212,170,0.3)]'
                : 'bg-[#0d1120] border-white/[0.09] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
            }`}
          >
            {dot && (
              <span className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-[#07090f]/40' : dot}`} />
            )}
            {icon === 'instagram' && (
              <InstagramIcon className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-[#07090f]' : ''}`} />
            )}
            {icon === 'whatsapp' && (
              <WhatsAppIcon className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-[#07090f]' : ''}`} />
            )}
            {label}
            <span className={`ml-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full transition-colors ${
              isActive ? 'bg-[#07090f]/20 text-[#07090f]' : 'bg-white/[0.07] text-zinc-500'
            }`}>
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

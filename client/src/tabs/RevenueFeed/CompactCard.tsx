import type { EventCard } from '../../types';
import { InstagramIcon, WhatsAppIcon } from '../../components/ui/Icons';
import { useLanguage, useT } from '../../i18n';
import { getStatusConfig, getInitials, avatarColor, displayName } from './feedHelpers';

interface Props {
  event: EventCard;
  onOpen: (event: EventCard) => void;
}

export default function CompactCard({ event, onOpen }: Props) {
  const t = useT();
  const { language } = useLanguage();
  const status = getStatusConfig(event, t);
  const isInstagram = event.source === 'Instagram';
  const color = avatarColor(event.clientName);
  const name = displayName(event).replace(/^@/, '').split('.')[0];

  const d = new Date(event.createdAt);
  const dateLabel = !isNaN(d.getTime())
    ? d.toLocaleDateString(language === 'he' ? 'he-IL' : 'en-US', { day: 'numeric', month: 'short' })
    : '';

  return (
    <button
      type="button"
      onClick={() => onOpen(event)}
      className="flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-[#0d1120] border border-white/[0.07] active:scale-95 transition-transform duration-150 hover:border-white/20 w-full"
    >
      {/* Avatar + badges */}
      <div className="relative mt-1">
        <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${color} flex items-center justify-center text-white text-[13px] font-bold`}>
          {getInitials(event.clientName)}
        </div>

        {/* Status dot — top-right */}
        <span className={`absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#0d1120] ${status.dot}`} />

        {/* Platform badge — bottom-right */}
        <span className={`absolute -bottom-0.5 -right-0.5 w-[15px] h-[15px] rounded-full flex items-center justify-center ${
          isInstagram ? 'bg-gradient-to-br from-purple-500 to-pink-500' : 'bg-emerald-500'
        }`}>
          {isInstagram
            ? <InstagramIcon className="h-[7px] w-[7px] text-white" />
            : <WhatsAppIcon className="h-[7px] w-[7px] text-white" />}
        </span>
      </div>

      {/* Name */}
      <p className="text-[9px] text-zinc-400 font-medium w-full text-center truncate leading-tight px-0.5">
        {name}
      </p>

      {/* Amount or status */}
      {status.amount != null ? (
        <p className={`text-[11px] font-black leading-none ${status.labelColor}`}>
          ₪{status.amount >= 1000 ? (status.amount / 1000).toFixed(1) + 'K' : status.amount}
        </p>
      ) : (
        <p className={`text-[9px] font-bold leading-none ${status.labelColor}`}>{status.label}</p>
      )}

      {/* Date */}
      {dateLabel && (
        <p className="text-[8px] text-zinc-700 leading-none">{dateLabel}</p>
      )}
    </button>
  );
}

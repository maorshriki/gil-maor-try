import type { EventCard } from '../../types';
import { InstagramIcon, WhatsAppIcon, SparkleIcon, CheckIcon, BellIcon, XIcon } from '../../components/ui/Icons';
import { useT } from '../../i18n';
import { getStatusConfig, getInitials, avatarColor, displayName } from './feedHelpers';

interface Props {
  event: EventCard;
  onClose: () => void;
  onMarkClosed: (id: string) => void;
  onMarkFollowUp: (id: string) => void;
}

export default function ConversationModal({ event, onClose, onMarkClosed, onMarkFollowUp }: Props) {
  const t = useT();
  const isInstagram = event.source === 'Instagram';
  const color = avatarColor(event.clientName);
  const status = getStatusConfig(event, t);

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-[#07090f] animate-fade-slide-up">
      {/* Header */}
      <div className="shrink-0 px-4 pt-4 pb-3 border-b border-white/[0.07] flex items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center hover:bg-white/[0.1] transition-colors shrink-0"
        >
          <XIcon className="h-4 w-4 text-zinc-400" />
        </button>

        <div className="relative shrink-0">
          <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${color} flex items-center justify-center text-white text-[12px] font-bold`}>
            {getInitials(event.clientName)}
          </div>
          <span className={`absolute -bottom-0.5 -right-0.5 w-[16px] h-[16px] rounded-full flex items-center justify-center ${isInstagram ? 'bg-gradient-to-br from-purple-500 to-pink-500' : 'bg-emerald-500'}`}>
            {isInstagram
              ? <InstagramIcon className="h-[8px] w-[8px] text-white" />
              : <WhatsAppIcon className="h-[8px] w-[8px] text-white" />}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-white text-[15px] truncate">{displayName(event)}</p>
          <p className="text-[11px] text-zinc-500">
            {isInstagram ? t('feed.igDirect') : t('feed.waBusiness')}
          </p>
        </div>

        <div className="text-end shrink-0">
          <div className="flex items-center gap-1 justify-end mb-0.5">
            <span className={`w-[6px] h-[6px] rounded-full ${status.dot}`} />
            <span className={`text-[9px] font-bold tracking-wider ${status.labelColor}`}>{status.label}</span>
          </div>
          {status.amount != null && (
            <p className="text-white font-bold text-[14px] leading-none">₪{status.amount.toLocaleString()}</p>
          )}
        </div>
      </div>

      {/* AI Summary */}
      <div className="shrink-0 mx-4 mt-3 mb-1 px-4 py-3 rounded-2xl bg-[#00d4aa]/[0.07] border border-[#00d4aa]/20">
        <div className="flex items-center gap-1.5 mb-1">
          <SparkleIcon className="h-3 w-3 text-[#00d4aa]" />
          <span className="text-[10px] font-bold text-[#00d4aa] uppercase tracking-wider">{t('feed.aiSummary')}</span>
        </div>
        <p className="text-[12px] text-zinc-300 leading-relaxed">{event.aiSummary}</p>
      </div>

      {/* Messages — dir="ltr" keeps agent=left, user=right regardless of RTL */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-3 space-y-2" dir="ltr">
        {event.messages.map((msg) => {
          const isAgent = msg.from === 'agent';
          return (
            <div key={msg.id} className={`flex flex-col ${isAgent ? 'items-start' : 'items-end'}`}>
              <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 ${
                isAgent
                  ? 'bg-[#141828] text-zinc-200 rounded-tl-md'
                  : 'bg-gradient-to-br from-[#00c99e] to-[#00a87a] text-white rounded-tr-md'
              }`}>
                {msg.mediaUrl
                  ? <p className="text-[12px] leading-relaxed italic opacity-80">{t('common.attachment')}</p>
                  : <p dir="auto" className="text-[13px] leading-relaxed">{msg.text}</p>
                }
              </div>
              <div className={`flex items-center gap-1.5 mt-0.5 px-1 ${isAgent ? '' : 'flex-row-reverse'}`}>
                <span className="text-[9px] text-zinc-600">{msg.timestamp}</span>
                <span className="text-[9px] text-zinc-700">{isAgent ? t('common.you') : event.clientName.split(' ')[0]}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="shrink-0 px-4 pt-3 pb-4 border-t border-white/[0.07] space-y-3">
        <div className="rounded-xl bg-[#0d1120] border border-white/[0.06] px-3 py-2.5">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold mb-1">{t('feed.suggestedAction')}</p>
          <p className="text-[12px] text-zinc-300 leading-relaxed">{event.extracted.suggestedNextAction}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => { onMarkFollowUp(event.id); onClose(); }}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-400/20 text-amber-300 text-[12px] font-semibold hover:bg-amber-500/20 transition-colors"
          >
            <BellIcon className="h-3.5 w-3.5" /> {t('feed.followUp')}
          </button>
          <button
            type="button"
            onClick={() => { onMarkClosed(event.id); onClose(); }}
            disabled={event.extracted.status === 'Closed'}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 text-[12px] font-semibold hover:bg-emerald-500/20 transition-colors disabled:opacity-30"
          >
            <CheckIcon className="h-3.5 w-3.5" />
            {event.extracted.status === 'Closed' ? t('feed.closed') : t('feed.markClosed')}
          </button>
        </div>
      </div>
    </div>
  );
}

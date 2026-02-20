import { useState } from 'react';
import type { EventCard } from '../../types';
import { InstagramIcon, WhatsAppIcon, CheckIcon, BellIcon } from '../../components/ui/Icons';
import { useLanguage, useT } from '../../i18n';
import { getStatusConfig, getRisk, getIntent, getInitials, avatarColor, displayName } from './feedHelpers';

function fmtDate(iso: string, language: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString(language === 'he' ? 'he-IL' : 'en-US', { day: 'numeric', month: 'short' });
}

interface Props {
  event: EventCard;
  onOpen: (event: EventCard) => void;
  onMarkClosed: (id: string) => void;
  onMarkFollowUp: (id: string) => void;
}

export default function FeedCard({ event, onOpen, onMarkClosed, onMarkFollowUp }: Props) {
  const t = useT();
  const { language } = useLanguage();
  const [actionsOpen, setActionsOpen] = useState(false);
  const dateLabel = fmtDate(event.createdAt, language);

  const status = getStatusConfig(event, t);
  const risk = getRisk(event, t);
  const intent = getIntent(event, t);
  const isInstagram = event.source === 'Instagram';
  const lastMessages = event.messages.slice(-2);

  return (
    <article className="bg-[#0d1120] rounded-2xl border border-white/[0.07] mb-3 overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-4 pt-4 pb-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${avatarColor(event.clientName)} flex items-center justify-center text-white text-[13px] font-bold`}>
              {getInitials(event.clientName)}
            </div>
            <span className={`absolute -bottom-0.5 -right-0.5 w-[18px] h-[18px] rounded-full flex items-center justify-center ${isInstagram ? 'bg-gradient-to-br from-purple-500 to-pink-500' : 'bg-emerald-500'}`}>
              {isInstagram
                ? <InstagramIcon className="h-[9px] w-[9px] text-white" />
                : <WhatsAppIcon className="h-[9px] w-[9px] text-white" />}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-white text-[15px] leading-tight truncate">{displayName(event)}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <p className="text-[11px] text-zinc-500">{isInstagram ? t('feed.igDirect') : t('feed.waBusiness')}</p>
              {dateLabel && (
                <span className="text-[10px] text-zinc-600">· {dateLabel}</span>
              )}
            </div>
          </div>
        </div>
        <div className="text-end shrink-0">
          <div className="flex items-center gap-1.5 justify-end mb-1">
            <span className={`w-[7px] h-[7px] rounded-full ${status.dot}`} />
            <span className={`text-[10px] font-bold tracking-wider ${status.labelColor}`}>{status.label}</span>
          </div>
          {status.amount != null && (
            <p className="text-white font-bold text-[18px] leading-none tabular-nums">
              ₪{status.amount.toLocaleString()}
            </p>
          )}
        </div>
      </div>

      {/* AI Summary */}
      <div className="px-4 pt-3 pb-0">
        <p className="text-[13px] text-zinc-300 leading-[1.6]">
          {event.aiSummary}
          {event.extracted.eventType === 'Deposit Received' && (
            <> <span className="font-semibold text-white">{t('feed.followUpNote')}</span></>
          )}
        </p>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 px-4 pt-2.5 pb-0">
        <span className={`px-2.5 py-[5px] rounded-full text-[11px] font-medium border bg-transparent ${intent.cls}`}>{intent.label}</span>
        <span className={`px-2.5 py-[5px] rounded-full text-[11px] font-medium border bg-transparent ${risk.cls}`}>{risk.label}</span>
      </div>

      {/* Chat bubbles preview — dir="ltr" to keep agent=left, user=right */}
      <div className="px-4 pt-3 pb-0 space-y-2" dir="ltr">
        {lastMessages.map((msg) => {
          const isAgent = msg.from === 'agent';
          return (
            <div key={msg.id} className={`flex ${isAgent ? 'justify-start' : 'justify-end'}`}>
              {msg.mediaUrl ? (
                <div className="max-w-[84%] rounded-[14px] px-3 py-2 text-[12px] italic bg-[#00d4aa]/10 border border-[#00d4aa]/20 text-[#00d4aa]">
                  {t('common.attachment')}
                </div>
              ) : (
                <div dir="auto" className={`max-w-[84%] rounded-[14px] px-3 py-2 text-[12px] leading-[1.5] ${
                  isAgent ? 'bg-[#1a2035] text-zinc-200' : 'bg-gradient-to-r from-[#00c99e] to-[#00b488] text-white'
                }`}>
                  {msg.text}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-4 pt-3 pb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onOpen(event)}
          className="text-[13px] font-semibold text-[#00d4aa] hover:text-[#00f5c8] transition-colors active:opacity-70"
        >
          {t('feed.viewConversation')} →
        </button>
        <button
          type="button"
          onClick={() => setActionsOpen(!actionsOpen)}
          className="text-zinc-600 hover:text-zinc-400 transition-colors text-lg leading-none pb-0.5"
        >
          ···
        </button>
      </div>

      {/* Quick actions */}
      {actionsOpen && (
        <div className="border-t border-white/[0.06] px-4 py-3 flex gap-2">
          <button
            type="button"
            onClick={() => { onMarkFollowUp(event.id); setActionsOpen(false); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-400/20 text-amber-300 text-[11px] font-medium hover:bg-amber-500/20 transition-colors"
          >
            <BellIcon className="h-3 w-3" /> {t('feed.followUp')}
          </button>
          <button
            type="button"
            onClick={() => { onMarkClosed(event.id); setActionsOpen(false); }}
            disabled={event.extracted.status === 'Closed'}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 text-[11px] font-medium hover:bg-emerald-500/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <CheckIcon className="h-3 w-3" />
            {event.extracted.status === 'Closed' ? t('feed.closed') : t('feed.markClosed')}
          </button>
        </div>
      )}
    </article>
  );
}

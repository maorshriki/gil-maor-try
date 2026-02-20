import type { EventCard } from '../../types';

export type ChipId = 'all' | 'instagram' | 'whatsapp' | 'pending' | 'closed' | 'at-risk' | 'follow-up';

export const AVATAR_COLORS = [
  'from-purple-500 to-pink-500', 'from-cyan-500 to-blue-500',
  'from-emerald-500 to-teal-500', 'from-orange-500 to-rose-500',
  'from-violet-500 to-purple-500', 'from-amber-500 to-orange-500',
  'from-blue-500 to-indigo-500', 'from-rose-500 to-pink-500',
];

export function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

export function avatarColor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

export function displayName(event: EventCard) {
  return event.source === 'Instagram'
    ? `@${event.clientName.toLowerCase().replace(/\s+/g, '.')}`
    : event.clientName;
}

export interface StatusConfig {
  dot: string;
  label: string;
  labelColor: string;
  amount?: number;
}

export function getStatusConfig(event: EventCard, t: (k: string) => string): StatusConfig {
  const { status, eventType, depositAmount, dealAmount } = event.extracted;
  if (status === 'Closed' && eventType !== 'Deposit Received')
    return { dot: 'bg-emerald-400', label: t('feed.status.closedDeal'), labelColor: 'text-emerald-400', amount: dealAmount ?? depositAmount };
  if (eventType === 'Deposit Received')
    return { dot: 'bg-orange-400', label: t('feed.status.depositIn'), labelColor: 'text-orange-400', amount: depositAmount ?? dealAmount };
  if (status === 'Pending')
    return { dot: 'bg-amber-400', label: t('feed.status.pending'), labelColor: 'text-amber-400', amount: dealAmount };
  if (eventType === 'No Response Risk')
    return { dot: 'bg-red-400', label: t('feed.status.atRisk'), labelColor: 'text-red-400', amount: dealAmount };
  return { dot: 'bg-[#00d4aa]', label: t('feed.status.newLead'), labelColor: 'text-[#00d4aa]', amount: dealAmount };
}

export function getRisk(event: EventCard, t: (k: string) => string) {
  if (event.extracted.eventType === 'No Response Risk')
    return { label: t('feed.risk.high'), cls: 'border-red-400/35 text-red-300' };
  if (event.extracted.status === 'Closed')
    return { label: t('feed.risk.low'), cls: 'border-[#00d4aa]/35 text-[#00d4aa]' };
  if (event.extracted.eventType === 'Deposit Received')
    return { label: t('feed.risk.medium'), cls: 'border-amber-400/35 text-amber-300' };
  return { label: t('feed.risk.low'), cls: 'border-[#00d4aa]/35 text-[#00d4aa]' };
}

export function getIntent(event: EventCard, t: (k: string) => string) {
  const cyan = 'border-[#00d4aa]/35 text-[#00d4aa]';
  if (event.extracted.status === 'Closed')
    return { label: t('feed.intent.readyToBuy'), cls: cyan };
  if (event.extracted.eventType === 'Deposit Received')
    return { label: t('feed.intent.awaitingFinal'), cls: cyan };
  if (event.extracted.eventType === 'Negotiation')
    return { label: t('feed.intent.negotiating'), cls: 'border-violet-400/35 text-violet-300' };
  if (event.extracted.eventType === 'No Response Risk')
    return { label: t('feed.intent.coolingOff'), cls: 'border-red-400/35 text-red-300' };
  if (event.extracted.eventType === 'New Lead')
    return { label: t('feed.intent.exploring'), cls: 'border-zinc-400/35 text-zinc-400' };
  return { label: t('feed.intent.interested'), cls: cyan };
}

export interface ChipDef {
  id: ChipId;
  labelKey: string;
  dot?: string;
  icon?: string; // 'instagram' | 'whatsapp'
}

export const CHIP_DEFS: ChipDef[] = [
  { id: 'all',       labelKey: 'feed.chip.all' },
  { id: 'instagram', labelKey: 'feed.chip.instagram', icon: 'instagram' },
  { id: 'whatsapp',  labelKey: 'feed.chip.whatsapp',  icon: 'whatsapp' },
  { id: 'pending',   labelKey: 'feed.chip.pending',   dot: 'bg-amber-400' },
  { id: 'closed',    labelKey: 'feed.chip.closed',    dot: 'bg-emerald-400' },
  { id: 'at-risk',   labelKey: 'feed.chip.atRisk',    dot: 'bg-red-400' },
  { id: 'follow-up', labelKey: 'feed.chip.followUp',  dot: 'bg-blue-400' },
];

export function matchChip(e: EventCard, chip: ChipId): boolean {
  switch (chip) {
    case 'all':       return true;
    case 'instagram': return e.source === 'Instagram';
    case 'whatsapp':  return e.source === 'WhatsApp';
    case 'pending':   return e.extracted.status === 'Pending';
    case 'closed':    return e.extracted.status === 'Closed';
    case 'at-risk':   return e.extracted.eventType === 'No Response Risk';
    case 'follow-up': return e.extracted.eventType === 'Follow-up Needed';
  }
}

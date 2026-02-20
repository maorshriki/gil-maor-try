import type { EventCard } from '../../types';

export function fmt(n: number, decimals = 0) {
  return '₪' + n.toLocaleString('he-IL', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function fmtK(n: number) {
  if (n >= 1000) return '₪' + (n / 1000).toFixed(1) + 'K';
  return fmt(n);
}

function isoWeekLabel(date: Date): string {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay());
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

export interface FunnelStage {
  label: string;
  count: number;
  color: string;
}

export interface Metrics {
  revenueCollected: number;
  totalDeposits: number;
  outstanding: number;
  pipelineValue: number;
  avgDeal: number;
  conversionRate: number;
  roi: number;
  igRevenue: number;
  waRevenue: number;
  igLeads: number;
  waLeads: number;
  weeklyRevenue: [string, number][];
  funnel: FunnelStage[];
  thisMonthRevenue: number;
  latestDate: Date;
  projectedRevenue: number;
  closedCount: number;
  openCount: number;
  atRisk: number;
  atRiskValue: number;
}

export function computeMetrics(events: EventCard[]): Metrics {
  const closed = events.filter((e) => e.extracted.status === 'Closed');
  const open = events.filter((e) => e.extracted.status !== 'Closed');
  const deposits = events.filter((e) => e.extracted.depositAmount != null);
  const depositReceived = events.filter((e) => e.extracted.eventType === 'Deposit Received');
  const atRiskEvents = events.filter((e) => e.extracted.eventType === 'No Response Risk');

  const revenueCollected = closed.reduce((s, e) => s + (e.extracted.dealAmount ?? 0), 0);
  const totalDeposits = deposits.reduce((s, e) => s + (e.extracted.depositAmount ?? 0), 0);
  const outstanding = depositReceived.reduce(
    (s, e) => s + ((e.extracted.dealAmount ?? 0) - (e.extracted.depositAmount ?? 0)),
    0,
  );
  const pipelineValue = open.reduce((s, e) => s + (e.extracted.dealAmount ?? 0), 0);
  const avgDeal = closed.length > 0 ? revenueCollected / closed.length : 0;
  const conversionRate = events.length > 0 ? (closed.length / events.length) * 100 : 0;

  const estimatedCosts = revenueCollected * 0.25;
  const roi = estimatedCosts > 0 ? ((revenueCollected - estimatedCosts) / estimatedCosts) * 100 : 0;

  const igRevenue = closed.filter((e) => e.source === 'Instagram').reduce((s, e) => s + (e.extracted.dealAmount ?? 0), 0);
  const waRevenue = closed.filter((e) => e.source === 'WhatsApp').reduce((s, e) => s + (e.extracted.dealAmount ?? 0), 0);
  const igLeads = open.filter((e) => e.source === 'Instagram').length;
  const waLeads = open.filter((e) => e.source === 'WhatsApp').length;

  const weeklyMap = new Map<string, number>();
  closed.forEach((e) => {
    const key = isoWeekLabel(new Date(e.closingDate ?? e.createdAt));
    weeklyMap.set(key, (weeklyMap.get(key) ?? 0) + (e.extracted.dealAmount ?? 0));
  });
  depositReceived.forEach((e) => {
    const key = isoWeekLabel(new Date(e.extracted.createdAt));
    weeklyMap.set(key, (weeklyMap.get(key) ?? 0) + (e.extracted.depositAmount ?? 0));
  });
  const weeklyRevenue = Array.from(weeklyMap.entries())
    .sort(([a], [b]) => {
      const parse = (l: string) => { const [d, m] = l.split('/').map(Number); return m * 100 + d; };
      return parse(a) - parse(b);
    })
    .slice(-6) as [string, number][];

  const funnel: FunnelStage[] = [
    { label: 'New Leads',    count: events.filter((e) => e.extracted.eventType === 'New Lead').length,                                                               color: '#00d4aa' },
    { label: 'Consulting',   count: events.filter((e) => e.extracted.eventType === 'Consultation' || e.extracted.eventType === 'Follow-up Needed').length,           color: '#38bdf8' },
    { label: 'Negotiating',  count: events.filter((e) => e.extracted.eventType === 'Negotiation').length,                                                            color: '#a78bfa' },
    { label: 'Deposit Paid', count: depositReceived.length,                                                                                                           color: '#fb923c' },
    { label: 'Closed',       count: closed.filter((e) => e.extracted.eventType !== 'Deposit Received').length,                                                        color: '#4ade80' },
  ];

  const allDates = events.map((e) => new Date(e.createdAt).getTime());
  const latestDate = new Date(Math.max(...allDates));
  const thisMonth = latestDate.getMonth();
  const thisYear = latestDate.getFullYear();
  const thisMonthRevenue = closed
    .filter((e) => {
      const d = new Date(e.closingDate ?? e.createdAt);
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
    })
    .reduce((s, e) => s + (e.extracted.dealAmount ?? 0), 0);

  const projectedRevenue = pipelineValue * 0.55 + revenueCollected;
  const atRiskValue = atRiskEvents.reduce((s, e) => s + (e.extracted.dealAmount ?? 0), 0);

  return {
    revenueCollected, totalDeposits, outstanding, pipelineValue,
    avgDeal, conversionRate, roi, igRevenue, waRevenue, igLeads, waLeads,
    weeklyRevenue, funnel, thisMonthRevenue, latestDate, projectedRevenue,
    closedCount: closed.length, openCount: open.length,
    atRisk: atRiskEvents.length, atRiskValue,
  };
}

/**
 * Rule-based query handler: parses natural language and returns computed answers from events.
 */
import type { EventCard } from './types.js';
import type { QueryResponse } from './types.js';

export function handleQuery(query: string, events: EventCard[]): QueryResponse {
  const text = query.trim().toLowerCase();

  // Helper: use current month, or latest month in dataset for demo-friendly answers
  const systemMonth = new Date().toISOString().slice(0, 7);
  const monthsInData = [...new Set(events.map((e) => e.createdAt.slice(0, 7)))].sort();
  const demoMonth = monthsInData.length > 0 ? monthsInData[monthsInData.length - 1]! : systemMonth;

  // Revenue this month (sum dealAmount for Closed in current/latest month)
  if (
    /earn|revenue|income|made|total.*month|how much.*(this month|month)/.test(text) &&
    !/deposit/.test(text)
  ) {
    const closed = events.filter(
      (e) => e.extracted.status === 'Closed' && e.closingDate && e.closingDate.startsWith(demoMonth)
    );
    const total = closed.reduce((sum, e) => sum + (e.extracted.dealAmount ?? 0), 0);
    return {
      answer: `This month you earned **₪${total.toLocaleString()}** from ${closed.length} closed deal(s).`,
      metrics: { revenueThisMonth: total, closedCount: closed.length },
    };
  }

  // Deposits this month
  if (/deposit|deposits|מקדמה/.test(text) && /month|החודש|this month/.test(text)) {
    const thisMonth = events.filter(
      (e) => e.createdAt.startsWith(demoMonth) && (e.extracted.depositAmount ?? 0) > 0
    );
    const total = thisMonth.reduce((sum, e) => sum + (e.extracted.depositAmount ?? 0), 0);
    return {
      answer: `This month you received **₪${total.toLocaleString()}** in deposits from ${thisMonth.length} client(s).`,
      metrics: { depositsThisMonth: total, count: thisMonth.length },
    };
  }

  // Follow-up needed
  if (/follow-up|follow up|need.*follow|פ follow/.test(text) || /which.*need.*follow|conversations.*follow/.test(text)) {
    const followUp = events.filter((e) => e.extracted.eventType === 'Follow-up Needed' || e.extracted.eventType === 'No Response Risk');
    const names = followUp.map((e) => e.clientName).join(', ') || 'None';
    return {
      answer: `${followUp.length} conversation(s) need follow-up: ${names}.`,
      metrics: { followUpCount: followUp.length, clients: followUp.map((e) => e.clientName) },
    };
  }

  // Deals closed by source (Instagram / WhatsApp)
  if (/closed.*instagram|instagram.*closed|deals.*instagram|how many.*instagram/.test(text)) {
    const fromIg = events.filter((e) => e.extracted.source === 'Instagram' && e.extracted.status === 'Closed');
    return {
      answer: `**${fromIg.length}** deal(s) closed from Instagram.`,
      metrics: { closedFromInstagram: fromIg.length },
    };
  }
  if (/closed.*whatsapp|whatsapp.*closed|deals.*whatsapp|how many.*whatsapp/.test(text)) {
    const fromWa = events.filter((e) => e.extracted.source === 'WhatsApp' && e.extracted.status === 'Closed');
    return {
      answer: `**${fromWa.length}** deal(s) closed from WhatsApp.`,
      metrics: { closedFromWhatsApp: fromWa.length },
    };
  }

  // Open deals count
  if (/open deal|open conversation|pending|פתוח/.test(text) || /how many.*open/.test(text)) {
    const open = events.filter((e) => e.extracted.status === 'Open' || e.extracted.status === 'Pending');
    return {
      answer: `You have **${open.length}** open/pending conversation(s).`,
      metrics: { openCount: open.length },
    };
  }

  // Generic smart answer based on dataset
  const closedTotal = events.filter((e) => e.extracted.status === 'Closed').length;
  const revenueAll = events
    .filter((e) => e.extracted.status === 'Closed')
    .reduce((sum, e) => sum + (e.extracted.dealAmount ?? 0), 0);
  const bySource = { WhatsApp: events.filter((e) => e.extracted.source === 'WhatsApp').length, Instagram: events.filter((e) => e.extracted.source === 'Instagram').length };

  return {
    answer: `Based on your inbox: you have **${events.length}** conversation threads, **${closedTotal}** closed deals, and **₪${revenueAll.toLocaleString()}** total revenue tracked. Sources: ${bySource.WhatsApp} WhatsApp, ${bySource.Instagram} Instagram. Try asking: "How much did I earn this month?", "Which conversations need follow-up?", or "How many deals closed from Instagram?"`,
    metrics: { totalEvents: events.length, closedTotal, revenueAll, bySource },
  };
}

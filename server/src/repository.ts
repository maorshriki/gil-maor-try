import type { EventCard, QueryResponse } from './types.js';
import { events as seedEvents } from './mockData.js';
import { EventModel, MessageModel, QueryLogModel } from './db.js';

function mapEventRow(row: EventModel, messages: MessageModel[]): EventCard {
  const source = row.getDataValue('source') as EventCard['source'];
  const status = row.getDataValue('status') as EventCard['extracted']['status'];
  const eventType = row.getDataValue('eventType') as EventCard['extracted']['eventType'];

  return {
    id: row.getDataValue('id') as string,
    source,
    clientName: row.getDataValue('clientName') as string,
    messages: messages
      .sort((a, b) => a.getDataValue('sortOrder') - b.getDataValue('sortOrder'))
      .map((message) => ({
        id: message.getDataValue('messageId') as string,
        from: message.getDataValue('from') as 'client' | 'agent',
        text: message.getDataValue('text') as string,
        timestamp: message.getDataValue('timestamp') as string,
        mediaUrl: (message.getDataValue('mediaUrl') as string | null) ?? undefined,
      })),
    aiSummary: row.getDataValue('aiSummary') as string,
    extracted: {
      clientName: row.getDataValue('clientName') as string,
      source,
      eventType,
      status,
      dealAmount: (row.getDataValue('dealAmount') as number | null) ?? undefined,
      depositAmount: (row.getDataValue('depositAmount') as number | null) ?? undefined,
      suggestedNextAction: row.getDataValue('suggestedNextAction') as string,
      createdAt: row.getDataValue('createdAt') as string,
      closingDate: (row.getDataValue('closingDate') as string | null) ?? undefined,
    },
    createdAt: row.getDataValue('createdAt') as string,
    closingDate: (row.getDataValue('closingDate') as string | null) ?? undefined,
  };
}

export async function seedDatabaseIfEmpty(): Promise<void> {
  const count = await EventModel.count();
  if (count > 0) return;

  for (const event of seedEvents) {
    await EventModel.create({
      id: event.id,
      source: event.source,
      clientName: event.clientName,
      aiSummary: event.aiSummary,
      eventType: event.extracted.eventType,
      status: event.extracted.status,
      dealAmount: event.extracted.dealAmount ?? null,
      depositAmount: event.extracted.depositAmount ?? null,
      suggestedNextAction: event.extracted.suggestedNextAction,
      createdAt: event.createdAt,
      closingDate: event.closingDate ?? null,
    });

    await MessageModel.bulkCreate(
      event.messages.map((message, index) => ({
        id: `${event.id}-${message.id}`,
        eventId: event.id,
        messageId: message.id,
        from: message.from,
        text: message.text,
        timestamp: message.timestamp,
        mediaUrl: message.mediaUrl ?? null,
        sortOrder: index,
      }))
    );
  }
}

export async function getAllEventsFromDb(): Promise<EventCard[]> {
  const rows = await EventModel.findAll({
    include: [{ model: MessageModel, as: 'messages' }],
    order: [['createdAt', 'DESC']],
  });

  return rows.map((row) => {
    const withMessages = row as EventModel & { messages?: MessageModel[] };
    return mapEventRow(row, withMessages.messages ?? []);
  });
}

export async function applyEventAction(
  eventId: string,
  action: 'mark_closed' | 'mark_follow_up'
): Promise<EventCard | null> {
  const event = await EventModel.findByPk(eventId);
  if (!event) return null;

  if (action === 'mark_closed') {
    await event.update({
      status: 'Closed',
      eventType: 'Deal Closed',
      suggestedNextAction: 'Deal closed. Send thank-you and referral request.',
    });
  } else {
    const currentStatus = event.getDataValue('status') as 'Open' | 'Pending' | 'Closed';
    await event.update({
      status: currentStatus === 'Closed' ? 'Pending' : currentStatus,
      eventType: 'Follow-up Needed',
      suggestedNextAction: 'Follow up within 24 hours with a clear close question.',
    });
  }

  const messages = await MessageModel.findAll({
    where: { eventId },
    order: [['sortOrder', 'ASC']],
  });

  return mapEventRow(event, messages);
}

export async function storeQueryLog(query: string, response: QueryResponse): Promise<void> {
  await QueryLogModel.create({
    query,
    answer: response.answer,
    metrics: response.metrics ?? null,
  });
}

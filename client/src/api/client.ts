import type { EventCard, QueryResult } from '../types';

const API = '/api';

export async function fetchEvents(): Promise<EventCard[]> {
  const res = await fetch(`${API}/events`);
  if (!res.ok) throw new Error('Failed to load events');
  return res.json();
}

export async function postQuery(query: string): Promise<QueryResult> {
  const res = await fetch(`${API}/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error('Query failed');
  return res.json();
}

export async function patchEventAction(
  eventId: string,
  action: 'mark_closed' | 'mark_follow_up'
): Promise<EventCard> {
  const res = await fetch(`${API}/events/${eventId}/action`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action }),
  });
  if (!res.ok) throw new Error('Failed to update event');
  return res.json();
}

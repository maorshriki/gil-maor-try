/**
 * Shared types for EventCard / API
 */
export type Source = 'WhatsApp' | 'Instagram';

export type EventType =
  | 'New Lead'
  | 'Consultation'
  | 'Negotiation'
  | 'Deposit Received'
  | 'Deal Closed'
  | 'Follow-up Needed'
  | 'No Response Risk';

export type Status = 'Open' | 'Pending' | 'Closed';

export interface Message {
  id: string;
  from: 'client' | 'agent';
  text: string;
  timestamp: string; // ISO or display-friendly
  mediaUrl?: string;
}

export interface ExtractedData {
  clientName: string;
  source: Source;
  eventType: EventType;
  status: Status;
  dealAmount?: number;
  depositAmount?: number;
  suggestedNextAction: string;
  createdAt: string;
  closingDate?: string;
}

export interface EventCard {
  id: string;
  source: Source;
  clientName: string;
  messages: Message[];
  aiSummary: string;
  extracted: ExtractedData;
  createdAt: string;
  closingDate?: string;
}

export interface QueryRequestBody {
  query: string;
}

export interface QueryResponse {
  answer: string;
  metrics?: Record<string, unknown>;
}

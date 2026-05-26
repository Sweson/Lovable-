export type SlideKind = 'content' | 'poll' | 'wordcloud' | 'opentext' | 'ranking';
export type WorkshopStatus = 'draft' | 'ready' | 'archived';
export type WorkshopContext = 'physical' | 'digital' | 'hybrid';
export type SessionStatus = 'live' | 'ended';

export const SLIDE_KINDS: SlideKind[] = ['content', 'poll', 'wordcloud', 'opentext', 'ranking'];

export const SLIDE_KIND_LABELS: Record<SlideKind, string> = {
  content: 'Innehåll',
  poll: 'Poll',
  wordcloud: 'Ordmoln',
  opentext: 'Fritext',
  ranking: 'Rangordning',
};

export interface Brand {
  logoUrl?: string;
  primaryColor?: string;
  fontFamily?: string;
}

export interface PlanMoment {
  title: string;
  duration_min: number;
  purpose: string;
  pattern_id?: string | null;
  module_kind: SlideKind;
  facilitator_note?: string;
  participant_prompt?: string;
}

export interface WorkshopPlan {
  moments: PlanMoment[];
  rationale: string;
}

export interface Workshop {
  id: string;
  owner_id: string;
  title: string;
  purpose: string | null;
  participants_count: number | null;
  duration_min: number | null;
  context: WorkshopContext | null;
  plan: WorkshopPlan | null;
  status: WorkshopStatus;
  brand: Brand | null;
  created_at: string;
  updated_at: string;
}

export interface SlideConfig {
  options?: string[];
  max_choices?: number;
  allow_multiple?: boolean;
  background_url?: string;
}

export interface Slide {
  id: string;
  workshop_id: string;
  position: number;
  kind: SlideKind;
  title: string | null;
  body: string | null;
  config: SlideConfig | null;
  created_at: string;
}

export interface Session {
  id: string;
  workshop_id: string;
  code: string;
  current_slide_id: string | null;
  status: SessionStatus;
  started_at: string;
  ended_at: string | null;
  summary: string | null;
}

export interface Participant {
  id: string;
  session_id: string;
  anon_user_id: string | null;
  joined_at: string;
}

export type ResponsePayload =
  | { type: 'poll'; choice: string[] }
  | { type: 'wordcloud'; text: string }
  | { type: 'opentext'; text: string }
  | { type: 'ranking'; order: string[] };

export interface ResponseRow {
  id: string;
  session_id: string;
  slide_id: string;
  participant_id: string;
  payload: ResponsePayload;
  created_at: string;
}

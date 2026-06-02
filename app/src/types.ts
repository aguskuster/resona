export type Lang = 'es' | 'en';

export type MeetingStatus =
  | 'pending'
  | 'transcribing'
  | 'extracting'
  | 'done'
  | 'error';

export type Sentiment = 'pos' | 'neu' | 'warn';

export interface Bilingual<T> {
  es: T;
  en: T;
}

export interface MeetingClient {
  name: string;
  company: string;
  role: string;
  email: string;
  phone: string;
}

export interface NextStep {
  t: string;
  done: boolean;
}

export type TranscriptLine = [string, string];

export interface ProcessingLogEntry {
  step: string;
  at: string;
  ms_from_start: number;
  detail?: Record<string, unknown>;
}

export interface Meeting {
  id: string;
  sentiment: Sentiment;
  loaded: string;
  meetingDate: string | null;
  duration: string;
  durSecs: number;
  client: MeetingClient;
  tags: Bilingual<string[]>;
  title: Bilingual<string>;
  summary: Bilingual<string>;
  keyPoints: Bilingual<string[]>;
  nextSteps: Bilingual<NextStep[]>;
  transcript: Bilingual<TranscriptLine[]>;
  isNew?: boolean;
  audioOriginal?: string;
  status?: MeetingStatus;
  statusStep?: number;     // 0..4
  errorMsg?: string | null;
  processingLog?: ProcessingLogEntry[];
}

export interface UserProfile {
  role: string;
  about: string;
}

export interface User {
  name: string;
  email: string;
  avatar?: string;
  profile: UserProfile;
}

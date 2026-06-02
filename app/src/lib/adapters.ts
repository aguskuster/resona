import type { Meeting, MeetingStatus, Sentiment, NextStep, TranscriptLine, ProcessingLogEntry } from '../types';
import type { Database, Json } from './database.types';

type MeetingRow = Database['public']['Tables']['meetings']['Row'];
type MeetingInsert = Database['public']['Tables']['meetings']['Insert'];
type MeetingUpdate = Database['public']['Tables']['meetings']['Update'];

// ---------------------------------------------------------------------------
// Helpers — safe casts from Json to typed arrays
// ---------------------------------------------------------------------------

function toStringArray(v: Json | null | undefined): string[] {
  if (!Array.isArray(v)) return [];
  return (v as unknown[]).filter((x): x is string => typeof x === 'string');
}

function toNextSteps(v: Json | null | undefined): NextStep[] {
  if (!Array.isArray(v)) return [];
  return (v as unknown[]).filter(
    (x): x is NextStep =>
      x !== null &&
      typeof x === 'object' &&
      typeof (x as Record<string, unknown>).t === 'string' &&
      typeof (x as Record<string, unknown>).done === 'boolean',
  );
}

function toTranscript(v: Json | null | undefined): TranscriptLine[] {
  if (!Array.isArray(v)) return [];
  return (v as unknown[]).filter(
    (x): x is TranscriptLine =>
      Array.isArray(x) &&
      x.length === 2 &&
      typeof x[0] === 'string' &&
      typeof x[1] === 'string',
  );
}

// ---------------------------------------------------------------------------
// rowToMeeting
// ---------------------------------------------------------------------------

export function rowToMeeting(row: MeetingRow): Meeting {
  return {
    id: row.id,
    sentiment: (row.sentiment as Sentiment) ?? 'neu',
    loaded: row.loaded,
    meetingDate: row.meeting_date ?? null,
    duration: row.duration ?? '00:00:00',
    durSecs: row.duration_secs ?? 0,
    client: {
      name: row.client_name ?? '',
      company: row.client_company ?? '',
      role: row.client_role ?? '',
      email: row.client_email ?? '',
      phone: row.client_phone ?? '',
    },
    tags: {
      es: toStringArray(row.tags_es),
      en: toStringArray(row.tags_en),
    },
    title: {
      es: row.title_es ?? '',
      en: row.title_en ?? '',
    },
    summary: {
      es: row.summary_es ?? '',
      en: row.summary_en ?? '',
    },
    keyPoints: {
      es: toStringArray(row.key_points_es),
      en: toStringArray(row.key_points_en),
    },
    nextSteps: {
      es: toNextSteps(row.next_steps_es),
      en: toNextSteps(row.next_steps_en),
    },
    transcript: {
      es: toTranscript(row.transcript_es),
      en: toTranscript(row.transcript_en),
    },
    isNew: row.is_new,
    audioOriginal: row.audio_path ?? undefined,
    status: (row.status as MeetingStatus) ?? 'done',  // legacy seed meetings without status default to done
    statusStep: row.status_step ?? 4,
    errorMsg: row.error_msg ?? null,
    processingLog: Array.isArray(row.processing_log) ? row.processing_log as unknown as ProcessingLogEntry[] : [],
  };
}

// ---------------------------------------------------------------------------
// meetingToRow
// ---------------------------------------------------------------------------

export function meetingToRow(m: Meeting, ownerUid: string): MeetingInsert {
  return {
    id: m.id,
    owner: ownerUid,
    status: m.status ?? 'pending',
    status_step: m.statusStep ?? 0,
    error_msg: m.errorMsg ?? null,
    audio_path: m.audioOriginal ?? null,
    duration_secs: m.durSecs,
    duration: m.duration,
    title_es: m.title.es,
    title_en: m.title.en,
    summary_es: m.summary.es,
    summary_en: m.summary.en,
    key_points_es: m.keyPoints.es as unknown as Json,
    key_points_en: m.keyPoints.en as unknown as Json,
    next_steps_es: m.nextSteps.es as unknown as Json,
    next_steps_en: m.nextSteps.en as unknown as Json,
    tags_es: m.tags.es as unknown as Json,
    tags_en: m.tags.en as unknown as Json,
    transcript_es: m.transcript.es as unknown as Json,
    transcript_en: m.transcript.en as unknown as Json,
    sentiment: m.sentiment,
    meeting_date: m.meetingDate ?? null,
    client_name: m.client.name,
    client_company: m.client.company,
    client_role: m.client.role,
    client_email: m.client.email,
    client_phone: m.client.phone,
    loaded: m.loaded,
    is_new: m.isNew ?? false,
    processing_log: [] as unknown as Json,
  };
}

// ---------------------------------------------------------------------------
// meetingChangesToRow
// ---------------------------------------------------------------------------

export function meetingChangesToRow(changes: Partial<Meeting>): MeetingUpdate {
  const row: MeetingUpdate = {};

  if ('title' in changes && changes.title !== undefined) {
    row.title_es = changes.title.es;
    row.title_en = changes.title.en;
  }
  if ('summary' in changes && changes.summary !== undefined) {
    row.summary_es = changes.summary.es;
    row.summary_en = changes.summary.en;
  }
  if ('keyPoints' in changes && changes.keyPoints !== undefined) {
    row.key_points_es = changes.keyPoints.es as unknown as Json;
    row.key_points_en = changes.keyPoints.en as unknown as Json;
  }
  if ('nextSteps' in changes && changes.nextSteps !== undefined) {
    row.next_steps_es = changes.nextSteps.es as unknown as Json;
    row.next_steps_en = changes.nextSteps.en as unknown as Json;
  }
  if ('tags' in changes && changes.tags !== undefined) {
    row.tags_es = changes.tags.es as unknown as Json;
    row.tags_en = changes.tags.en as unknown as Json;
  }
  if ('transcript' in changes && changes.transcript !== undefined) {
    row.transcript_es = changes.transcript.es as unknown as Json;
    row.transcript_en = changes.transcript.en as unknown as Json;
  }
  if ('client' in changes && changes.client !== undefined) {
    row.client_name = changes.client.name;
    row.client_company = changes.client.company;
    row.client_role = changes.client.role;
    row.client_email = changes.client.email;
    row.client_phone = changes.client.phone;
  }
  if ('sentiment' in changes && changes.sentiment !== undefined) {
    row.sentiment = changes.sentiment;
  }
  if ('durSecs' in changes && changes.durSecs !== undefined) {
    row.duration_secs = changes.durSecs;
  }
  if ('duration' in changes && changes.duration !== undefined) {
    row.duration = changes.duration;
  }
  if ('meetingDate' in changes) {
    row.meeting_date = changes.meetingDate ?? null;
  }
  if ('isNew' in changes && changes.isNew !== undefined) {
    row.is_new = changes.isNew;
  }
  if ('loaded' in changes && changes.loaded !== undefined) {
    row.loaded = changes.loaded;
  }
  if ('audioOriginal' in changes) {
    row.audio_path = changes.audioOriginal ?? null;
  }
  if ('status' in changes && changes.status !== undefined) {
    row.status = changes.status;
  }
  if ('statusStep' in changes && changes.statusStep !== undefined) {
    row.status_step = changes.statusStep;
  }
  if ('errorMsg' in changes) {
    row.error_msg = changes.errorMsg ?? null;
  }
  if ('processingLog' in changes && changes.processingLog !== undefined) {
    row.processing_log = changes.processingLog as unknown as Json;
  }

  return row;
}

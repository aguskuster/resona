import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';

export interface LogEntry {
  step: string;
  at: string;            // ISO timestamp
  ms_from_start: number; // milliseconds since pipeline began
  detail?: Record<string, unknown>;
}

export class ProcessingLog {
  private entries: LogEntry[] = [];
  private startedAt: number;

  constructor() {
    this.startedAt = Date.now();
  }

  /** Append an entry and persist the whole log to the row. */
  async append(
    supa: SupabaseClient,
    meetingId: string,
    step: string,
    detail?: Record<string, unknown>,
  ): Promise<void> {
    const now = Date.now();
    this.entries.push({
      step,
      at: new Date(now).toISOString(),
      ms_from_start: now - this.startedAt,
      ...(detail ? { detail } : {}),
    });
    const { error } = await supa
      .from('meetings')
      .update({ processing_log: this.entries })
      .eq('id', meetingId);
    if (error) console.error('[log] persist failed', error);
  }

  /** Set the initial log (overwriting whatever was there — useful on retry). */
  async reset(supa: SupabaseClient, meetingId: string): Promise<void> {
    this.entries = [];
    this.startedAt = Date.now();
    await supa.from('meetings').update({ processing_log: [] }).eq('id', meetingId);
  }
}

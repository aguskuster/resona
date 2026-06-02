import { describe, it, expect } from 'vitest';
import { rowToMeeting, meetingToRow, meetingChangesToRow } from './adapters';
import { RESONA_SEED } from '../seed';

describe('rowToMeeting', () => {
  it('reconstructs a Meeting from a flat row', () => {
    const m = RESONA_SEED[0];
    const row = meetingToRow(m, 'fake-owner-uid');
    // round-trip: row → Meeting → compare with original
    // Cast to any: meetingToRow returns MeetingInsert (optional fields) but
    // rowToMeeting expects MeetingRow (required fields). Runtime shape is correct.
    const reconstructed = rowToMeeting({
      ...row,
      id: m.id,
      owner: 'fake-owner-uid',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
      error_msg: null,
      status: 'done',
      status_step: 4,
      audio_path: null,
      context: null,
    } as any);
    expect(reconstructed.title).toEqual(m.title);
    expect(reconstructed.summary).toEqual(m.summary);
    expect(reconstructed.client).toEqual(m.client);
    expect(reconstructed.tags).toEqual(m.tags);
    expect(reconstructed.nextSteps).toEqual(m.nextSteps);
    expect(reconstructed.transcript).toEqual(m.transcript);
    expect(reconstructed.sentiment).toBe(m.sentiment);
    expect(reconstructed.durSecs).toBe(m.durSecs);
    expect(reconstructed.status).toBe('done');  // seed meetings default to done in rowToMeeting
    expect(reconstructed.statusStep).toBe(4);
    expect(Array.isArray(reconstructed.processingLog)).toBe(true);
  });

  it('defaults nullable text fields to empty string', () => {
    const row = {
      id: 'x',
      owner: 'uid',
      status: 'pending' as const,
      status_step: 0,
      error_msg: null,
      audio_path: null,
      duration_secs: null,
      duration: null,
      title_es: null,
      title_en: null,
      summary_es: null,
      summary_en: null,
      key_points_es: null,
      key_points_en: null,
      next_steps_es: null,
      next_steps_en: null,
      tags_es: null,
      tags_en: null,
      transcript_es: null,
      transcript_en: null,
      sentiment: null,
      meeting_date: null,
      client_name: null,
      client_company: null,
      client_role: null,
      client_email: null,
      client_phone: null,
      context: null,
      loaded: '2026-01-01',
      is_new: false,
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    };
    const m = rowToMeeting(row as any);
    expect(m.title.es).toBe('');
    expect(m.title.en).toBe('');
    expect(m.summary.es).toBe('');
    expect(m.summary.en).toBe('');
    expect(m.client.name).toBe('');
    expect(m.client.company).toBe('');
  });

  it('defaults nullable jsonb fields to empty arrays', () => {
    const row = {
      id: 'x',
      owner: 'uid',
      status: 'pending' as const,
      status_step: 0,
      error_msg: null,
      audio_path: null,
      duration_secs: null,
      duration: null,
      title_es: null,
      title_en: null,
      summary_es: null,
      summary_en: null,
      key_points_es: null,
      key_points_en: null,
      next_steps_es: null,
      next_steps_en: null,
      tags_es: null,
      tags_en: null,
      transcript_es: null,
      transcript_en: null,
      sentiment: null,
      meeting_date: null,
      client_name: null,
      client_company: null,
      client_role: null,
      client_email: null,
      client_phone: null,
      context: null,
      loaded: '2026-01-01',
      is_new: false,
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    };
    const m = rowToMeeting(row as any);
    expect(m.keyPoints.es).toEqual([]);
    expect(m.keyPoints.en).toEqual([]);
    expect(m.nextSteps.es).toEqual([]);
    expect(m.nextSteps.en).toEqual([]);
    expect(m.tags.es).toEqual([]);
    expect(m.tags.en).toEqual([]);
    expect(m.transcript.es).toEqual([]);
    expect(m.transcript.en).toEqual([]);
  });

  it('defaults sentiment to "neu" when null', () => {
    const row = {
      id: 'x',
      owner: 'uid',
      status: 'pending' as const,
      status_step: 0,
      error_msg: null,
      audio_path: null,
      duration_secs: null,
      duration: null,
      title_es: null,
      title_en: null,
      summary_es: null,
      summary_en: null,
      key_points_es: null,
      key_points_en: null,
      next_steps_es: null,
      next_steps_en: null,
      tags_es: null,
      tags_en: null,
      transcript_es: null,
      transcript_en: null,
      sentiment: null,
      meeting_date: null,
      client_name: null,
      client_company: null,
      client_role: null,
      client_email: null,
      client_phone: null,
      context: null,
      loaded: '2026-01-01',
      is_new: false,
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    };
    const m = rowToMeeting(row as any);
    expect(m.sentiment).toBe('neu');
  });
});

describe('rowToMeeting — status fields', () => {
  it('preserves processing status fields from row', () => {
    const m = rowToMeeting({
      id: 'x',
      owner: 'uid',
      status: 'transcribing' as const,
      status_step: 2,
      error_msg: null,
      audio_path: null,
      duration_secs: null,
      duration: null,
      title_es: null,
      title_en: null,
      summary_es: null,
      summary_en: null,
      key_points_es: null,
      key_points_en: null,
      next_steps_es: null,
      next_steps_en: null,
      tags_es: null,
      tags_en: null,
      transcript_es: null,
      transcript_en: null,
      sentiment: null,
      meeting_date: null,
      client_name: null,
      client_company: null,
      client_role: null,
      client_email: null,
      client_phone: null,
      context: null,
      loaded: '2026-01-01',
      is_new: false,
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    } as any);
    expect(m.status).toBe('transcribing');
    expect(m.statusStep).toBe(2);
  });
});

describe('meetingChangesToRow', () => {
  it('flattens client subobject when client changes', () => {
    const out = meetingChangesToRow({
      client: { name: 'X', company: 'Y', role: '', email: '', phone: '' },
    });
    expect(out.client_name).toBe('X');
    expect(out.client_company).toBe('Y');
    expect(out.client_role).toBe('');
    expect(out.client_email).toBe('');
    expect(out.client_phone).toBe('');
  });

  it('expands bilingual fields when changed', () => {
    const out = meetingChangesToRow({ title: { es: 'Hola', en: 'Hello' } });
    expect(out.title_es).toBe('Hola');
    expect(out.title_en).toBe('Hello');
  });

  it('omits unchanged keys', () => {
    const out = meetingChangesToRow({ sentiment: 'warn' });
    expect(Object.keys(out)).toEqual(['sentiment']);
  });

  it('expands summary bilingual fields', () => {
    const out = meetingChangesToRow({ summary: { es: 'Resumen', en: 'Summary' } });
    expect(out.summary_es).toBe('Resumen');
    expect(out.summary_en).toBe('Summary');
    expect(Object.keys(out)).toEqual(['summary_es', 'summary_en']);
  });

  it('expands keyPoints bilingual fields', () => {
    const out = meetingChangesToRow({ keyPoints: { es: ['a'], en: ['b'] } });
    expect(out.key_points_es).toEqual(['a']);
    expect(out.key_points_en).toEqual(['b']);
  });

  it('maps durSecs to duration_secs', () => {
    const out = meetingChangesToRow({ durSecs: 123 });
    expect(out.duration_secs).toBe(123);
    expect(Object.keys(out)).toEqual(['duration_secs']);
  });
});

import { supabase } from './supabase';
import { meetingToRow } from './adapters';
import { RESONA_SEED } from '../seed';

/**
 * Insert the demo meetings for a freshly-registered user. Strips the
 * client-side IDs so Postgres generates fresh UUIDs (avoiding collisions
 * across users). Logs but does NOT throw on failure — seeding is
 * best-effort: if it fails, the user still gets into the app with an
 * empty dashboard, which is recoverable.
 */
export async function seedDemoMeetings(ownerUid: string): Promise<void> {
  const rows = RESONA_SEED.map((m) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _id, ...rest } = meetingToRow(m, ownerUid);
    return rest;
  });
  const { error } = await supabase.from('meetings').insert(rows);
  if (error) {
    console.error('[seedDemo] failed to seed demo meetings', error);
  }
}

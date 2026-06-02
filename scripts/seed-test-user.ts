/**
 * One-off setup for the dev test account.
 * Run: npx vite-node scripts/seed-test-user.ts
 *
 * Uses raw fetch (avoids the supabase-js realtime client which needs ws on Node 20).
 * Idempotent: safe to re-run. Skips meeting insert if any already exist.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { RESONA_SEED } from '../app/src/seed';
import { meetingToRow } from '../app/src/lib/adapters';

const __dirname = dirname(fileURLToPath(import.meta.url));
const envFile = readFileSync(join(__dirname, '../app/.env.local'), 'utf-8');
const env: Record<string, string> = {};
for (const line of envFile.split('\n')) {
  const m = line.match(/^([A-Z_]+)=(.+)$/);
  if (m) env[m[1]] = m[2].trim();
}

const URL = env.VITE_SUPABASE_URL;
const SR = env.SUPABASE_SERVICE_ROLE_KEY;
const TEST_EMAIL = 'test@resona.dev';

const headers = {
  apikey: SR,
  Authorization: `Bearer ${SR}`,
  'Content-Type': 'application/json',
};

async function api(path: string, init: RequestInit = {}) {
  const res = await fetch(URL + path, {
    ...init,
    headers: { ...headers, ...(init.headers || {}) },
  });
  if (!res.ok) {
    throw new Error(`${path} → ${res.status} ${await res.text()}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

async function main() {
  // 1. Find test user via admin API
  const users = await api('/auth/v1/admin/users?per_page=200');
  const user = users.users.find((u: { email: string }) => u.email === TEST_EMAIL);
  if (!user) {
    console.error(`Test user ${TEST_EMAIL} not found.`);
    process.exit(1);
  }
  console.log(`Test user uid: ${user.id}`);

  // 2. Upsert profile
  await api('/rest/v1/profiles?on_conflict=id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({
      id: user.id,
      name: 'Test User',
      role: 'Cuenta de prueba',
      about: 'Cuenta para probar Resona durante desarrollo.',
      lang: 'es',
    }),
  });
  console.log('Profile upserted ✓');

  // 3. Seed meetings if none yet
  const existing = await api(
    `/rest/v1/meetings?select=id&owner=eq.${user.id}&limit=1`,
  );
  if (Array.isArray(existing) && existing.length > 0) {
    console.log(`User already has meetings — skipping seed.`);
    return;
  }
  const rows = RESONA_SEED.map((m) => {
    const row = meetingToRow(m, user.id);
    delete (row as { id?: string }).id;
    return row;
  });
  await api('/rest/v1/meetings', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify(rows),
  });
  console.log(`Inserted ${rows.length} meetings ✓`);
}

main().catch((e) => {
  console.error('FAILED:', e);
  process.exit(1);
});

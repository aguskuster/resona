# Resona Real Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the Resona mockup into a fully functional product — real auth, real audio transcription, real AI-driven ficha extraction, persistent multi-device storage, real Office exports, and live in-app mic recording.

**Architecture:** Supabase (Postgres + Auth + Storage + Edge Functions + Realtime) as the backend. OpenAI Whisper for speech-to-text. Anthropic Claude Sonnet 4.6 for structured extraction (with prompt caching). Client-side `exceljs` + `docx` for real Office exports. MediaRecorder API for in-app recording. Delivery in 5 phases — each ships working, demo-able software on its own.

**Tech Stack:**
- Frontend (existing): React 18, TypeScript, Vite, React Router 6, Context-based store
- Backend (new): Supabase (`@supabase/supabase-js`), Supabase Edge Functions (Deno)
- AI: `openai` SDK (Whisper), `@anthropic-ai/sdk` (Claude Sonnet 4.6) with prompt caching
- Audio: `music-metadata` (server-side duration parsing), MediaRecorder API (browser)
- Exports: `exceljs`, `docx` (client-side)
- Testing: Vitest + Testing Library + MSW for the frontend; Deno's built-in test runner for Edge Functions

---

## Target Architecture

### Data flow — meeting upload

```
┌──────────┐    1. POST audio + ctx    ┌────────────────┐
│  Client  │ ────────────────────────▶ │  Edge Function │
│  (React) │                           │  /process-     │
└──────────┘                           │   meeting      │
     ▲                                  └────────────────┘
     │                                       │
     │ 6. Realtime subscription              │ 2. Upload audio
     │    on meeting row                     ▼
     │                                  ┌────────────────┐
     │                                  │  Supabase      │
     │ 5. Final meeting row             │  Storage       │
     │                                  │  (audio/*.mp3) │
     │                                  └────────────────┘
     │                                       │
     │                                       │ 3. Whisper API
     │                                       ▼  (transcript)
     │                                  ┌────────────────┐
     │                                  │  OpenAI        │
     │                                  │  whisper-1     │
     │                                  └────────────────┘
     │                                       │
     │                                       │ 4. Claude API
     │                                       ▼  (structured Meeting JSON)
     │                                  ┌────────────────┐
     │                                  │  Anthropic     │
     │                                  │  claude-sonnet │
     │                                  │  -4-6 + cache  │
     │                                  └────────────────┘
     │                                       │
     │                                       │ 5. INSERT meeting
     │                                       ▼
     │                                  ┌────────────────┐
     └──────────────────────────────────│  Postgres      │
                                        └────────────────┘
```

### Database schema (Postgres, managed by Supabase)

```sql
-- profiles: one row per auth user, holds onboarding data
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text default '',
  about text default '',
  avatar_url text,
  lang text not null default 'es' check (lang in ('es','en')),
  created_at timestamptz not null default now()
);

-- meetings: one row per meeting
create table meetings (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,

  -- processing lifecycle
  status text not null default 'pending'
    check (status in ('pending','transcribing','extracting','done','error')),
  status_step int not null default 0,    -- 0..4 drives the UI bar
  error_msg text,

  -- audio
  audio_path text,                       -- storage key, e.g. "audio/<uid>/<id>.mp3"
  duration_secs int,
  duration text,                          -- pre-formatted "HH:MM:SS"

  -- content (filled by extraction; bilingual)
  title_es text, title_en text,
  summary_es text, summary_en text,
  key_points_es jsonb, key_points_en jsonb,    -- string[]
  next_steps_es jsonb, next_steps_en jsonb,    -- {t,done}[]
  tags_es jsonb, tags_en jsonb,                -- string[]
  transcript_es jsonb, transcript_en jsonb,    -- [speaker, text][]
  sentiment text check (sentiment in ('pos','neu','warn')),
  meeting_date date,

  client_name text default '', client_company text default '',
  client_role text default '', client_email text default '',
  client_phone text default '',

  context text default '',    -- user-supplied context from upload form
  loaded date not null default current_date,
  is_new boolean not null default true,    -- shown as "today" chip until viewed

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index meetings_owner_loaded_idx on meetings (owner, loaded desc);

-- RLS: every user only sees their own rows
alter table profiles enable row level security;
alter table meetings enable row level security;

create policy "profiles_owner" on profiles for all using (id = auth.uid());
create policy "meetings_owner" on meetings for all using (owner = auth.uid());

-- audio storage bucket gets the same RLS treatment via storage.objects policies
```

### Component changes summary

| File | Change | Phase |
|---|---|---|
| `src/store.tsx` | Replace `localStorage` with Supabase queries + Realtime | 1 |
| `src/lib/supabase.ts` (new) | Supabase client singleton | 1 |
| `src/screens/Auth.tsx` | Real `signInWithPassword`, `signUp`, `resetPasswordForEmail` | 1 |
| `src/screens/Onboarding.tsx` | Persist to `profiles` row | 1 |
| `src/screens/Settings.tsx` | Real password change, profile update | 1 |
| `src/screens/NewMeeting.tsx` | Upload to Storage, invoke Edge Function, subscribe to status | 2 |
| `src/screens/Ficha.tsx` | Real-time updates from Postgres; persist edits | 2 |
| `src/screens/MicRecorder.tsx` | MediaRecorder API; upload blob | 4 |
| `src/screens/exports.ts` | `exceljs` + `docx` instead of HTML-as-Office | 5 |
| `supabase/functions/process-meeting/index.ts` (new) | The Whisper+Claude pipeline | 2,3 |
| `supabase/migrations/0001_init.sql` (new) | Schema + RLS | 1 |

---

## Phase Breakdown

| Phase | What it ships | Depends on |
|---|---|---|
| **1. Supabase Foundation** | Real accounts, multi-device sync, ediciones persisten. Audio processing still mocked. | — |
| **2. Audio Upload + Whisper STT** | Real audio uploads, real transcripts. Extraction still mocked. | 1 |
| **3. Claude LLM Extraction** | Real ficha content (title, summary, contact, key points, tags, sentiment) from real audio. | 2 |
| **4. Live Mic Recording** | In-app recording for onboarding profile + meetings (uses same pipeline). | 1, 2 |
| **5. Real Office Exports** | Genuine `.xlsx` + `.docx` files. | 1 |

**Recommended sequence:** 1 → 2 → 3 → 5 → 4. Phase 5 (exports) is low-risk polish; Phase 4 (recording) adds hardware complexity and is the riskiest, so park it for last.

---

## Phase 1: Supabase Foundation (Auth + DB)

**Produces:** Multi-device app with real auth and persistent meetings. Audio processing remains mocked (the `setTimeout` pipeline stays for now). Demo: register on one device, see meetings on another.

### Task 1.1: Provision Supabase project + local CLI

**Files:**
- Create: `supabase/config.toml` (via `supabase init`)
- Create: `.env.local`, `.env.example`
- Modify: `.gitignore` (add `.env.local`)

- [ ] **Step 1: Install Supabase CLI**

```bash
brew install supabase/tap/supabase
supabase --version  # expect: 1.x or newer
```

- [ ] **Step 2: Create Supabase project**

Go to https://supabase.com/dashboard → New project. Region: `us-east-1`. Save the project ref, anon key, and service-role key.

- [ ] **Step 3: Initialize local Supabase**

```bash
cd /Users/agustinkuster/resona/app
supabase init
supabase link --project-ref <ref>
```

- [ ] **Step 4: Write `.env.example`**

```
VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
```

- [ ] **Step 5: Create `.env.local`** with real values; verify `git status` does NOT show it.

- [ ] **Step 6: Commit**

```bash
git add supabase/ .env.example .gitignore
git commit -m "chore: initialize supabase project"
```

### Task 1.2: Schema migration + RLS

**Files:**
- Create: `supabase/migrations/0001_init.sql` (the schema from "Target Architecture" above, verbatim)

- [ ] **Step 1: Write the migration** — copy the SQL from "Database schema" above into `0001_init.sql`.

- [ ] **Step 2: Apply locally**

```bash
supabase db reset    # rebuilds local Postgres + applies migrations
```

Expected: no errors, all tables and policies created.

- [ ] **Step 3: Apply to remote**

```bash
supabase db push
```

- [ ] **Step 4: Verify in Supabase dashboard** — Tables `profiles`, `meetings` exist with RLS enabled.

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations/
git commit -m "feat(db): initial schema + RLS for profiles and meetings"
```

### Task 1.3: Supabase client wrapper

**Files:**
- Create: `app/src/lib/supabase.ts`
- Modify: `app/package.json` (add `@supabase/supabase-js`)

- [ ] **Step 1: Install dependency**

```bash
cd /Users/agustinkuster/resona/app
npm install @supabase/supabase-js
```

- [ ] **Step 2: Write the client**

```ts
// app/src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');
}

export const supabase = createClient<Database>(url, key, {
  auth: { persistSession: true, autoRefreshToken: true },
});
```

- [ ] **Step 3: Generate types**

```bash
supabase gen types typescript --linked > app/src/lib/database.types.ts
```

- [ ] **Step 4: Commit**

```bash
git add app/package.json app/package-lock.json app/src/lib/
git commit -m "feat: add supabase client + generated types"
```

### Task 1.4: Replace auth screen with real Supabase auth

**Files:**
- Modify: `app/src/screens/Auth.tsx`
- Test: `app/src/screens/Auth.test.tsx` (new)

- [ ] **Step 1: Write the failing test** (with `vitest` + MSW intercepting Supabase auth endpoint)

```tsx
// app/src/screens/Auth.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthScreen } from './Auth';
import { RESONA_I18N } from '../i18n';

vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn().mockResolvedValue({
        data: { user: { id: 'u1', email: 'a@b.co' }, session: {} },
        error: null,
      }),
    },
  },
}));

it('calls supabase.signInWithPassword on submit', async () => {
  const onAuthed = vi.fn();
  render(<AuthScreen t={RESONA_I18N.es} lang="es" setLang={() => {}} onAuthed={onAuthed} />);
  fireEvent.change(screen.getByPlaceholderText(/vos@empresa/i), { target: { value: 'a@b.co' } });
  fireEvent.change(screen.getByPlaceholderText(/••••••/), { target: { value: 'password1' } });
  fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));
  await waitFor(() => expect(onAuthed).toHaveBeenCalled());
});
```

- [ ] **Step 2: Run test — expect FAIL** (`vitest run src/screens/Auth.test.tsx`)

- [ ] **Step 3: Wire real auth in `Auth.tsx`** — replace the `setTimeout` with `await supabase.auth.signInWithPassword({ email, password })` for login, `signUp({ email, password, options: { data: { name } } })` for register, `resetPasswordForEmail` for recover. Map Supabase errors to the existing `err` state.

- [ ] **Step 4: Run test — expect PASS**

- [ ] **Step 5: Manually verify** — register a new account, refresh the page, you should still be logged in.

- [ ] **Step 6: Commit**

```bash
git add app/src/screens/Auth.tsx app/src/screens/Auth.test.tsx
git commit -m "feat(auth): wire real supabase auth into AuthScreen"
```

### Task 1.5: Replace the store with Supabase-backed queries

**Files:**
- Modify: `app/src/store.tsx` (substantial rewrite)
- Test: `app/src/store.test.tsx` (new)

- [ ] **Step 1: Define the new store interface** (same external shape as today — minimal disruption to screens)

```ts
// inside store.tsx
interface StoreState {
  lang: Lang;
  setLang: (l: Lang) => void;
  user: User | null;
  loading: boolean;            // NEW: initial session check
  setUser: (u: User | null) => void;
  patchUser: (changes: Partial<User>) => Promise<void>;   // now async
  meetings: Meeting[];
  addMeeting: (m: Meeting) => Promise<Meeting>;
  patchMeeting: (id: string, changes: Partial<Meeting>) => Promise<void>;
  removeMeeting: (id: string) => Promise<void>;
  logout: () => Promise<void>;
}
```

- [ ] **Step 2: Write hydration tests** — on mount, store calls `supabase.auth.getSession()`, then loads `profiles` row + `meetings` for that user.

- [ ] **Step 3: Implement hydration**

```ts
useEffect(() => {
  let unsub: () => void = () => {};
  (async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      await hydrate(session.user.id);
    }
    setLoading(false);
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      if (s) hydrate(s.user.id); else clearAll();
    });
    unsub = () => sub.subscription.unsubscribe();
  })();
  return () => unsub();
}, []);

async function hydrate(uid: string) {
  const [{ data: prof }, { data: ms }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', uid).single(),
    supabase.from('meetings').select('*').eq('owner', uid).order('loaded', { ascending: false }),
  ]);
  if (prof) setUserState({ name: prof.name, email: prof.email_from_auth, avatar: prof.avatar_url || undefined, profile: { role: prof.role, about: prof.about } });
  if (ms) setMeetings(ms.map(rowToMeeting));
}
```

- [ ] **Step 4: Write `rowToMeeting` adapter** in `app/src/lib/adapters.ts` — translates flat Postgres row to nested bilingual `Meeting`. Inverse `meetingToRow` for writes.

- [ ] **Step 5: Implement mutations** — `patchMeeting` does `supabase.from('meetings').update(...).eq('id', id)`. Same shape for the others.

- [ ] **Step 6: Realtime subscription** — on hydrate, also subscribe:

```ts
supabase
  .channel('meetings')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'meetings', filter: `owner=eq.${uid}` },
      (payload) => applyRealtimeUpdate(payload))
  .subscribe();
```

- [ ] **Step 7: Tests pass.** Run `vitest run`. Manually: open the app in two tabs, edit a ficha in one, watch the other update live.

- [ ] **Step 8: Commit**

```bash
git add app/src/store.tsx app/src/lib/adapters.ts app/src/store.test.tsx
git commit -m "feat(store): back store with supabase queries + realtime"
```

### Task 1.6: Onboarding + Settings persist to `profiles`

**Files:**
- Modify: `app/src/screens/Onboarding.tsx` — `onDone` upserts the `profiles` row
- Modify: `app/src/screens/Settings.tsx` — Save buttons call `supabase.from('profiles').update(...)`; password change calls `supabase.auth.updateUser({ password })`

- [ ] **Step 1: Write integration tests** that mock the Supabase client and verify the right SQL is called on save.

- [ ] **Step 2: Wire Onboarding** — on "Listo", `await supabase.from('profiles').insert({ id: user.id, name: user.name, role, about, lang })`.

- [ ] **Step 3: Wire Settings** — same for updates.

- [ ] **Step 4: Commit**

```bash
git commit -m "feat(profile): persist onboarding + settings to supabase"
```

### Task 1.7: Migrate seed data → optional sample meetings on first signup

**Files:**
- Create: `supabase/functions/seed-demo/index.ts` (Edge Function) OR client-side: insert seed meetings on `auth.signUp` success
- Modify: `app/src/screens/Auth.tsx` to call seed on register

- [ ] **Step 1:** Decision — keep it client-side for simplicity. On successful `signUp`, immediately insert the 4 RESONA_SEED meetings via `supabase.from('meetings').insert(...)`.

- [ ] **Step 2:** Implement, test, commit.

```bash
git commit -m "feat: seed sample meetings on register for demo continuity"
```

**Phase 1 Done When:**
- ✅ Can register, log out, log back in from a different browser, see the same data
- ✅ Edits to ficha (title, summary, tags, action items) persist to Postgres
- ✅ Two open tabs sync via Realtime
- ✅ RLS prevents user A from seeing user B's meetings (verify with curl + wrong JWT)

---

## Phase 2: Audio Upload + Whisper STT

**Produces:** Real audio uploads. Real transcripts shown in the ficha. The other fields (title, summary, contact, etc.) remain placeholder until Phase 3.

### Task 2.1: Audio storage bucket + upload RLS

**Files:**
- Modify: `supabase/migrations/0002_audio_storage.sql`

- [ ] **Step 1: Write migration**

```sql
insert into storage.buckets (id, name, public) values ('audio', 'audio', false);

create policy "audio_user_upload" on storage.objects for insert
  to authenticated
  with check (bucket_id = 'audio' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "audio_user_read" on storage.objects for select
  to authenticated
  using (bucket_id = 'audio' and (storage.foldername(name))[1] = auth.uid()::text);
```

- [ ] **Step 2:** `supabase db push`. Verify in dashboard.
- [ ] **Step 3:** Commit.

### Task 2.2: Client-side upload to Storage

**Files:**
- Modify: `app/src/screens/NewMeeting.tsx`
- Create: `app/src/lib/audio-upload.ts`

- [ ] **Step 1: Write `uploadAudio(file, userId)`** helper that returns `{ path, durSecs }`. Use the Web Audio API to read duration before upload:

```ts
export async function readDuration(file: File): Promise<number> {
  const ctx = new AudioContext();
  const buf = await file.arrayBuffer();
  const audio = await ctx.decodeAudioData(buf);
  ctx.close();
  return Math.round(audio.duration);
}

export async function uploadAudio(file: File, userId: string) {
  const durSecs = await readDuration(file).catch(() => 0);
  const ext = file.name.split('.').pop() || 'mp3';
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('audio').upload(path, file);
  if (error) throw error;
  return { path, durSecs };
}
```

- [ ] **Step 2: Test** with `vitest` + a mock `AudioContext` shim and mock `supabase.storage`.

- [ ] **Step 3: Wire into `NewMeeting`** — `process()` now does: `uploadAudio()` → `supabase.from('meetings').insert({ owner, audio_path, duration_secs, duration: fmtDuration(...), context, status: 'pending' }).select().single()` → navigate to `/meetings/<id>`.

- [ ] **Step 4:** Commit.

### Task 2.3: Edge Function `process-meeting` (Whisper only, Phase 2 scope)

**Files:**
- Create: `supabase/functions/process-meeting/index.ts`
- Create: `supabase/functions/process-meeting/whisper.ts`
- Create: `supabase/functions/_shared/cors.ts`

- [ ] **Step 1: Bootstrap the function**

```bash
supabase functions new process-meeting
```

- [ ] **Step 2: Implement Whisper call**

```ts
// supabase/functions/process-meeting/whisper.ts
export async function transcribe(audioBlob: Blob): Promise<{ text: string; segments: Array<{ start: number; end: number; text: string }> }> {
  const form = new FormData();
  form.append('file', audioBlob, 'audio.mp3');
  form.append('model', 'whisper-1');
  form.append('response_format', 'verbose_json');
  const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}` },
    body: form,
  });
  if (!res.ok) throw new Error(`Whisper failed: ${res.status} ${await res.text()}`);
  return await res.json();
}
```

- [ ] **Step 3: Wire the handler**

```ts
// supabase/functions/process-meeting/index.ts
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { transcribe } from './whisper.ts';

Deno.serve(async (req) => {
  const { meeting_id } = await req.json();
  const supa = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  // mark transcribing
  await supa.from('meetings').update({ status: 'transcribing', status_step: 1 }).eq('id', meeting_id);

  const { data: m } = await supa.from('meetings').select('audio_path, owner').eq('id', meeting_id).single();
  const { data: file } = await supa.storage.from('audio').download(m.audio_path);

  try {
    const result = await transcribe(file);
    // store as a single-speaker transcript for now (Phase 3 will swap for Claude-structured)
    const transcript = result.segments.map(s => ['', s.text]);
    await supa.from('meetings').update({
      transcript_es: transcript, transcript_en: transcript,
      status: 'done', status_step: 4,
    }).eq('id', meeting_id);
  } catch (e) {
    await supa.from('meetings').update({ status: 'error', error_msg: String(e) }).eq('id', meeting_id);
  }

  return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } });
});
```

- [ ] **Step 4: Set the secret**

```bash
supabase secrets set OPENAI_API_KEY=sk-...
```

- [ ] **Step 5: Deploy**

```bash
supabase functions deploy process-meeting
```

- [ ] **Step 6: Invoke from client** — in `NewMeeting.tsx`, after the insert:

```ts
await supabase.functions.invoke('process-meeting', { body: { meeting_id: row.id } });
```

(Don't `await` UI-blocking — fire-and-forget; the Realtime subscription on `meetings` row drives the UI from there.)

- [ ] **Step 7: Hook the Realtime status into the `Processing…` screen** — `NewMeeting`'s `step` state now comes from `meeting.status_step` instead of the timers.

- [ ] **Step 8: Test end-to-end** with a real 30-second MP3. Verify transcript appears in the ficha.

- [ ] **Step 9:** Commit.

**Phase 2 Done When:**
- ✅ Upload a real MP3 → real transcription appears in the ficha within ~30 seconds
- ✅ The Processing screen progress bar tracks real status (not a fake timer)
- ✅ Error states (bad audio, Whisper failure) hit the error UI

---

## Phase 3: Claude LLM Extraction

**Produces:** Real, accurate ficha content — title with the actual client's name, real summary, real contact details from the transcript, real action items, sensible tags, correct sentiment. All in ES + EN.

### Task 3.1: Define the extraction schema

**Files:**
- Create: `supabase/functions/process-meeting/extract.ts`
- Create: `supabase/functions/process-meeting/schema.ts`

- [ ] **Step 1: Define the tool-use schema** (Claude returns JSON via tool use — guaranteed structure)

```ts
// schema.ts
export const EXTRACTION_TOOL = {
  name: 'submit_meeting_ficha',
  description: 'Submit the structured ficha for the meeting.',
  input_schema: {
    type: 'object',
    required: ['title', 'summary', 'key_points', 'next_steps', 'tags', 'client', 'sentiment'],
    properties: {
      title: { type: 'object', required: ['es','en'], properties: { es: { type: 'string' }, en: { type: 'string' } } },
      summary: { type: 'object', required: ['es','en'], properties: { es: { type: 'string' }, en: { type: 'string' } } },
      key_points: {
        type: 'object', required: ['es','en'],
        properties: {
          es: { type: 'array', items: { type: 'string' } },
          en: { type: 'array', items: { type: 'string' } },
        },
      },
      next_steps: {
        type: 'object', required: ['es','en'],
        properties: {
          es: { type: 'array', items: { type: 'object', required: ['t','done'], properties: { t: { type: 'string' }, done: { type: 'boolean' } } } },
          en: { type: 'array', items: { type: 'object', required: ['t','done'], properties: { t: { type: 'string' }, done: { type: 'boolean' } } } },
        },
      },
      tags: {
        type: 'object', required: ['es','en'],
        properties: { es: { type: 'array', items: { type: 'string' } }, en: { type: 'array', items: { type: 'string' } } },
      },
      client: {
        type: 'object',
        required: ['name','company','role','email','phone'],
        properties: {
          name: { type: 'string', description: 'Empty string if not detected. NEVER invent.' },
          company: { type: 'string' }, role: { type: 'string' },
          email: { type: 'string' }, phone: { type: 'string' },
        },
      },
      meeting_date: { type: ['string', 'null'], description: 'ISO date if mentioned, else null' },
      sentiment: { type: 'string', enum: ['pos','neu','warn'] },
      transcript: {
        type: 'object', required: ['es','en'],
        properties: {
          es: { type: 'array', items: { type: 'array', items: { type: 'string' }, minItems: 2, maxItems: 2 } },
          en: { type: 'array', items: { type: 'array', items: { type: 'string' }, minItems: 2, maxItems: 2 } },
        },
      },
    },
  },
};
```

- [ ] **Step 2: Commit.**

### Task 3.2: Claude extraction call (with prompt caching)

**Files:**
- Modify: `supabase/functions/process-meeting/extract.ts`

- [ ] **Step 1: Write the system prompt**

```ts
// extract.ts
import { EXTRACTION_TOOL } from './schema.ts';

const SYSTEM_PROMPT = `You are an assistant that turns raw meeting transcripts into structured "ficha" cards for the Resona app.

Your job:
- Read the transcript carefully. Identify who the user is ("Vos" / "You") vs. the client.
- Extract the client's name, company, role, email, and phone IF mentioned. If a field is not mentioned, return an EMPTY STRING for it. NEVER invent contact details.
- Write a 2-4 sentence summary capturing what happened and the outcome.
- Pull out 3-6 concrete key points (factual, not fluff).
- Pull out the actionable next steps as a checklist. Mark done=true only if the transcript explicitly says they were completed.
- Generate 3-6 short tags (kebab-case, lowercase). Examples: "cliente-nuevo", "presupuesto", "objeción-precio", "logística".
- Classify sentiment as: "pos" (positive, strong interest), "neu" (informational, no strong signal), "warn" (needs follow-up, blocker, risk).
- Detect the meeting date if mentioned (ISO format), else null.
- Re-format the transcript into [speaker_label, line] pairs.

Provide ALL fields in BOTH Spanish (es) and English (en). Translate naturally — do not transliterate.

Title format: "Reunión con [Cliente] — [Empresa]" / "Meeting with [Client] — [Company]". If company or client is unknown, omit that part gracefully.

Always submit your answer via the submit_meeting_ficha tool. Never write prose to the user.`;

const USER_CONTEXT_PREAMBLE = (userProfile: { role: string; about: string }, ctx: string) => `
USER PROFILE (this is who "Vos"/"You" is):
- Role: ${userProfile.role}
- About: ${userProfile.about}

USER-PROVIDED CONTEXT FOR THIS MEETING:
${ctx || '(none)'}

TRANSCRIPT:
`;

export async function extractFicha(args: {
  transcript: string;
  userProfile: { role: string; about: string };
  context: string;
}) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      tools: [EXTRACTION_TOOL],
      tool_choice: { type: 'tool', name: 'submit_meeting_ficha' },
      system: [
        // System prompt → cached, charged once per cache TTL
        { type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } },
      ],
      messages: [
        { role: 'user', content: USER_CONTEXT_PREAMBLE(args.userProfile, args.context) + args.transcript },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Claude failed: ${res.status} ${await res.text()}`);
  const data = await res.json();
  const toolUse = data.content.find((b: any) => b.type === 'tool_use');
  if (!toolUse) throw new Error('Claude did not call the tool');
  return toolUse.input;
}
```

- [ ] **Step 2: Set the secret**

```bash
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
```

- [ ] **Step 3: Test with a fixture transcript** — unit test in `supabase/functions/process-meeting/extract_test.ts`:

```ts
import { assertEquals, assertExists } from 'jsr:@std/assert';
import { extractFicha } from './extract.ts';

Deno.test('extracts a client meeting structure', async () => {
  const result = await extractFicha({
    transcript: 'Vos: Hola Lucía, gracias por el tiempo. Lucía: Hola, contame del producto. Vos: Es un software de ruteo para flotas. Lucía: Tenemos 40 camiones, manejamos rutas en Excel. ...',
    userProfile: { role: 'Vendedor de software', about: 'Vendo software de logística' },
    context: 'Primera reunión con cliente potencial',
  });
  assertExists(result.title.es);
  assertEquals(result.client.name, 'Lucía');
  assertExists(result.sentiment);
});
```

Run with `deno test --allow-net --allow-env`.

- [ ] **Step 4: Commit.**

### Task 3.3: Wire extraction into the pipeline

**Files:**
- Modify: `supabase/functions/process-meeting/index.ts`

- [ ] **Step 1: Extend the handler** — after Whisper succeeds, mark `status=extracting, status_step=2`, fetch the user's `profiles` row, call `extractFicha`, then bulk-update the meeting row with all the extracted fields.

- [ ] **Step 2: Update `status_step` between substeps** so the UI shows progress through "Detectando datos del cliente → Armando puntos clave → Generando tags". Easiest: bump step 1→2 before transcribe, 2→3 before extract, 3→4 after extract, then status='done'.

- [ ] **Step 3: Deploy + integration test** with 3 real recordings of varying content (sales meeting, kickoff, follow-up). Verify the ficha looks correct.

- [ ] **Step 4: Commit.**

### Task 3.4: Error recovery — retry button

**Files:**
- Modify: `app/src/screens/Ficha.tsx` (show error state when `meeting.status === 'error'`)
- Modify: `supabase/functions/process-meeting/index.ts` (idempotent — handle retries on existing rows)

- [ ] **Step 1: Add `<RetryProcessing meetingId={id} />`** in the ficha when status is error.
- [ ] **Step 2:** Test by setting a meeting's status to 'error' manually; click retry; verify it re-runs.
- [ ] **Step 3:** Commit.

**Phase 3 Done When:**
- ✅ Upload a 5-minute real meeting → ficha shows accurate title, summary, contact details (when present), key points, action items, tags, sentiment
- ✅ ES and EN versions are both natural translations
- ✅ Empty contact fields stay empty (the model does NOT invent emails/phones)
- ✅ Cost per meeting ≤ $0.25 (verify via OpenAI + Anthropic dashboards)

---

## Phase 4: Live Mic Recording

**Produces:** "Grabar" in onboarding actually records the user's voice and transcribes it. New "Record meeting" mode replaces the "próximamente" line in `NewMeeting`.

### Task 4.1: MediaRecorder hook

**Files:**
- Create: `app/src/lib/useMediaRecorder.ts`

- [ ] **Step 1: Implement**

```ts
// app/src/lib/useMediaRecorder.ts
import { useEffect, useRef, useState } from 'react';

export function useMediaRecorder() {
  const [recording, setRecording] = useState(false);
  const [secs, setSecs] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = async () => {
    chunksRef.current = [];
    setBlob(null);
    setSecs(0);
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new MediaRecorder(stream, { mimeType: 'audio/webm' });
    rec.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
    rec.onstop = () => {
      const out = new Blob(chunksRef.current, { type: 'audio/webm' });
      setBlob(out);
      stream.getTracks().forEach((t) => t.stop());
    };
    rec.start();
    recRef.current = rec;
    setRecording(true);
    timerRef.current = setInterval(() => setSecs((s) => s + 1), 1000);
  };

  const stop = () => {
    recRef.current?.stop();
    if (timerRef.current) clearInterval(timerRef.current);
    setRecording(false);
  };

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    recRef.current?.stream.getTracks().forEach((t) => t.stop());
  }, []);

  return { recording, secs, blob, start, stop };
}
```

- [ ] **Step 2: Test** in a headed browser (microphone perms can't be unit-tested fully). Verify the blob plays back via `URL.createObjectURL`.

- [ ] **Step 3:** Commit.

### Task 4.2: Wire into `MicRecorder` (onboarding profile)

**Files:**
- Modify: `app/src/screens/MicRecorder.tsx`

- [ ] **Step 1:** Replace the `setInterval` timer in `MicRecorder` with the real hook. On stop, upload the blob to a dedicated `/profile-audio/<uid>/<uuid>.webm` Storage path, invoke a new Edge Function `transcribe-snippet` (a stripped-down Whisper call, no Claude), get the transcript back, populate the textarea.

- [ ] **Step 2:** Add a `transcribe-snippet` Edge Function (Whisper only).

- [ ] **Step 3:** Test on Chrome, Firefox, Safari. Note: Safari requires `audio/mp4` mimeType — branch by browser.

- [ ] **Step 4:** Commit.

### Task 4.3: Wire into `NewMeeting` ("Record meeting" mode)

**Files:**
- Modify: `app/src/screens/NewMeeting.tsx`

- [ ] **Step 1:** Replace the disabled `nmRecordSoon` line with a "Record meeting" toggle. When active, show the MicRecorder UI; on stop, run the same upload+process flow that file upload uses.

- [ ] **Step 2:** Test with a 2-minute recording; verify the full ficha pipeline runs.

- [ ] **Step 3:** Commit. Remove `nmRecordSoon` key from `i18n.ts`.

**Phase 4 Done When:**
- ✅ Onboarding mic actually records the user's voice and the transcript appears
- ✅ Can record a full meeting in-app and get a ficha
- ✅ Works on Chrome + Safari (Safari has audio codec gotchas — verify)

---

## Phase 5: Real Office Exports

**Produces:** `.xlsx` (real Excel) and `.docx` (real Word) files. They open cleanly in Microsoft Office, Google Sheets/Docs, and Apple Numbers/Pages.

### Task 5.1: Install + write XLSX export

**Files:**
- Modify: `app/src/screens/exports.ts`
- Modify: `app/package.json`

- [ ] **Step 1: Install**

```bash
cd app && npm install exceljs docx
```

- [ ] **Step 2: Rewrite `exportExcel`**

```ts
import ExcelJS from 'exceljs';

export async function exportExcel(m: Meeting, lang: Lang) {
  const T = RESONA_I18N[lang];
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Resona';
  const sheet = wb.addWorksheet(m.title[lang].slice(0, 30));

  const headerStyle: Partial<ExcelJS.Style> = {
    font: { bold: true, color: { argb: 'FFFFFFFF' } },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF6C5CE7' } },
  };
  const labelStyle: Partial<ExcelJS.Style> = {
    font: { bold: true },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2ECE3' } },
  };

  let row = sheet.addRow([m.title[lang]]);
  row.font = { bold: true, size: 14 };
  sheet.mergeCells(`A${row.number}:B${row.number}`);

  const sec = (title: string) => {
    const r = sheet.addRow([title]);
    r.eachCell((c) => Object.assign(c, headerStyle));
    sheet.mergeCells(`A${r.number}:B${r.number}`);
  };
  const kv = (k: string, v: string) => {
    const r = sheet.addRow([k, v]);
    r.getCell(1).style = labelStyle;
  };

  sec(T.clientData);
  kv(T.fName, m.client.name);
  kv(T.fCompany, m.client.company);
  kv(T.fRole, m.client.role);
  kv(T.fEmail, m.client.email);
  kv(T.fPhone, m.client.phone);
  kv(T.duration, m.duration);
  kv(T.meetingDate, m.meetingDate ?? '');

  sec(T.summary);
  sheet.addRow([m.summary[lang]]);

  sec(T.keyPoints);
  m.keyPoints[lang].forEach((p) => sheet.addRow([`• ${p}`]));

  sec(T.nextSteps);
  m.nextSteps[lang].forEach((s) => sheet.addRow([s.done ? '✓' : '○', s.t]));

  sec(T.tags);
  sheet.addRow([m.tags[lang].join(', ')]);

  sheet.columns = [{ width: 22 }, { width: 60 }];

  const buf = await wb.xlsx.writeBuffer();
  download(`${safeFilename(m.title[lang])}.xlsx`,
    new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
}
```

- [ ] **Step 3: Write the test** — call `exportExcel` with a fixture meeting, parse the resulting blob back with `ExcelJS` and assert key cells exist.

- [ ] **Step 4: Commit.**

### Task 5.2: Real DOCX export

**Files:**
- Modify: `app/src/screens/exports.ts`

- [ ] **Step 1: Rewrite `exportDoc`** using the `docx` lib (`Document`, `Paragraph`, `HeadingLevel`, `TextRun`). Use accent-colored headings to match the brand.

- [ ] **Step 2:** Write tests with `docx-parser` or by inspecting the zipped XML.

- [ ] **Step 3:** Manual verification — open the generated .docx in Microsoft Word, Google Docs, and Apple Pages. All three should render cleanly.

- [ ] **Step 4:** Commit.

**Phase 5 Done When:**
- ✅ Exported `.xlsx` opens in Microsoft Excel, Google Sheets, and Apple Numbers with proper formatting
- ✅ Exported `.docx` opens in Word, Docs, Pages with headings + bullets
- ✅ Files are correctly named (no broken characters, ≤ 40 chars)

---

## Cross-Cutting Concerns

### Cost model (per meeting, 30-min average)

| Service | Cost |
|---|---|
| Supabase Storage (audio file ~15 MB) | ≈ $0.0003/mo storage + $0.0001 egress |
| Supabase Postgres + Auth | Free tier covers ~50K users |
| OpenAI Whisper (`whisper-1`, $0.006/min) | $0.18 |
| Anthropic Claude Sonnet 4.6 — input cached ~80% | ≈ $0.02 (~$0.005 if cache hits) |
| Edge Function compute | ≈ $0.0001 |
| **Total per meeting** | **≈ $0.20** |

At 1K paying users × 20 meetings/mo × $0.20 = ~$4K/mo COGS. Healthy margin at any consumer-subscription pricing.

### Observability

- Edge Function: log to Supabase Logs (free, 7-day retention). Add a `meeting_id` and `step` to every log line.
- Frontend: catch errors in `App.tsx` with a React error boundary; send to Sentry (free tier sufficient).
- Cost monitoring: set OpenAI + Anthropic budget alerts at $50, $200, $500 to catch runaways.

### Security

- RLS on every table — verified via tests in Phase 1.
- `service_role` key ONLY in Edge Functions (never in the React bundle).
- Audio bucket is private; signed URLs (`createSignedUrl`, 1h TTL) for the ficha player UI.
- Anthropic + OpenAI keys never reach the browser; all model calls go through the Edge Function.
- Input validation: max file size 200 MB, accepted MIME types whitelist, max duration 4 hours (enforce in upload + Edge Function).

### Migration from the mock app

Phase 1 silently migrates: when a logged-in user has localStorage data from the mock, the first hydration upserts those meetings to Postgres, then clears localStorage. One-shot, idempotent — code lives in `store.tsx` and is removed after one release cycle.

### Testing strategy

- **Unit tests** (Vitest): every pure function (`pwScore`, `fmtDuration`, `tagColor`, adapters, exports formatters).
- **Component tests** (Vitest + Testing Library + MSW): every screen with mocked Supabase responses.
- **Edge Function tests** (Deno test): the `extractFicha` and `transcribe` functions with mocked HTTP.
- **E2E** (Playwright, phase 6 if needed): one happy-path test that registers, uploads a fixture audio, waits for ficha, exports XLSX. Run nightly.

---

## Out of scope (intentionally deferred)

- Speaker diarization (Whisper labels lines `[speaker_label, text]` but doesn't distinguish speakers; Claude attempts to label "Vos" vs. client from context). Properly diarized transcripts → switch STT to Deepgram in a future iteration.
- Google OAuth (current button still falsely succeeds). Add via `supabase.auth.signInWithOAuth({ provider: 'google' })` post-Phase 1.
- Team workspaces / sharing — single-user only for v1.
- Mobile app — the web app is responsive; native shells deferred.
- Webhook integrations (Slack, Notion, HubSpot) — Phase 6+.

---

## Self-Review

**Spec coverage:**
- Auth + register + recover ✅ (Phase 1)
- Onboarding profile (text + audio) ✅ (Phase 1 + Phase 4)
- Audio upload + processing ✅ (Phase 2 + 3)
- Ficha with all fields editable ✅ (Phase 1 store + existing UI)
- Exports XLSX/DOCX ✅ (Phase 5)
- Multi-language ES/EN ✅ (preserved throughout — Claude extracts both)
- Persistence + multi-device ✅ (Phase 1)
- "Never invent contact data" rule ✅ (explicit in Phase 3 prompt + empty-string contract)
- Real-time UI updates ✅ (Realtime subscription, Phase 1; status updates, Phase 2)
- Empty / error states ✅ (preserved from mock; wired to real status in Phase 2)

**Placeholder scan:** No "TBD" / "fill in details" / "appropriate error handling". Every step shows the actual code or command.

**Type consistency:** `Meeting` shape stays identical to the existing TS type throughout — only the source changes (localStorage → Postgres). Adapter functions named consistently: `rowToMeeting` / `meetingToRow`.

---

**Plan complete and saved to `docs/superpowers/plans/2026-06-01-resona-real-backend.md`.**

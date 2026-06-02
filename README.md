<div align="center">

# 🎙️ Resona

### Turn meeting audio into structured, bilingual client records — automatically.

Record or upload a conversation, and Resona transcribes it, understands it, and produces a clean
**ficha**: title, summary, key points, next steps, tags, sentiment, and client details — in both
**Spanish and English**.

<br/>

![React](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%C2%B7%20Auth%20%C2%B7%20Edge-3FCF8E?logo=supabase&logoColor=white)
![Whisper](https://img.shields.io/badge/OpenAI-Whisper-412991?logo=openai&logoColor=white)
![Claude](https://img.shields.io/badge/Anthropic-Claude%20Sonnet%204.5-D97757?logo=anthropic&logoColor=white)

</div>

---

## ✨ What it does

You walk out of a client meeting with a voice note. Resona turns it into something useful:

| Step | What happens |
|------|--------------|
| 🎤 **Capture** | Record straight from the browser mic, or upload an existing audio file. |
| ✍️ **Transcribe** | OpenAI **Whisper** turns the audio into text, with timing segments. |
| 🧠 **Understand** | **Claude Sonnet 4.5** reads the transcript (plus your profile and context) and extracts a structured *ficha*. |
| 🗂️ **Organize** | Title, summary, key points, next steps, tags, sentiment, and client contact info — all filled in. |
| 🌐 **Bilingual** | Every field is generated in **Spanish and English**; flip the whole UI with one toggle. |
| 📊 **Track** | A live processing timeline shows each step, with retry on failure. |

---

## 🧱 Architecture

```
┌──────────────────────────┐         ┌────────────────────────────────────────────┐
│      React + Vite SPA     │         │                 Supabase                    │
│                           │         │                                              │
│  • Auth / Onboarding      │  HTTPS  │  • Postgres  (profiles, meetings, logs)      │
│  • Mic recorder / upload  │ ──────► │  • Auth      (email + password)              │
│  • Dashboard / Ficha      │         │  • Storage   (private `audio` bucket)        │
│  • ES / EN i18n           │         │  • Row-Level Security (owner-scoped)         │
└──────────────────────────┘         │                                              │
                                      │  Edge Function: process-meeting (Deno)       │
                                      │     1. download audio from Storage           │
              audio_path  ──────────► │     2. Whisper  → transcript                 │
                                      │     3. Claude   → structured ficha           │
              ficha JSON  ◄────────── │     4. persist + processing log              │
                                      └────────────────────────────────────────────┘
```

The browser only ever holds the **anon (publishable)** key. The `service_role` key and the
OpenAI / Anthropic keys live exclusively inside the Edge Function as Supabase secrets — they
never reach the client bundle.

---

## 🛠️ Tech stack

- **Frontend** — React 18, TypeScript, Vite, React Router, a hand-rolled component library, and a small i18n layer (ES/EN).
- **Backend** — Supabase: Postgres with Row-Level Security, Auth, and a private Storage bucket for audio.
- **Processing** — A Deno Edge Function (`process-meeting`) orchestrating OpenAI Whisper (`whisper-1`) and Anthropic Claude (`claude-sonnet-4-5`) for structured extraction.
- **Testing** — Vitest + Testing Library.

---

## 🚀 Getting started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project
- The [Supabase CLI](https://supabase.com/docs/guides/cli)
- API keys for [OpenAI](https://platform.openai.com) and [Anthropic](https://console.anthropic.com)

### 1. Install

```bash
git clone https://github.com/aguskuster/resona.git
cd resona/app
npm install
```

### 2. Configure the frontend

Copy the example env file and fill in your Supabase project's **public** values:

```bash
cp .env.example .env.local
```

```dotenv
# app/.env.local  — client-side, safe to ship in the bundle
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
```

### 3. Set up the database

```bash
cd ../supabase
supabase link --project-ref <project-ref>
supabase db push        # applies migrations: profiles, meetings, audio bucket, logs
```

### 4. Deploy the Edge Function + secrets

> ⚠️ These are **server-side secrets**. Never commit them or put them in `.env.local`.

```bash
supabase secrets set OPENAI_API_KEY=sk-...
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
supabase functions deploy process-meeting
```

### 5. Run the app

```bash
cd ../app
npm run dev
```

Open the printed local URL, sign up, complete onboarding, and record your first meeting.

---

## 📜 Scripts

Run from `app/`:

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm test` | Run the test suite once |
| `npm run test:watch` | Run tests in watch mode |

---

## 📁 Project structure

```
resona/
├── app/                      # React + Vite frontend
│   └── src/
│       ├── screens/          # Auth, Onboarding, Dashboard, NewMeeting, Ficha, Settings
│       ├── ui/               # Reusable components (Button, Card, Waveform, Toast, …)
│       ├── lib/              # Supabase client, adapters, audio upload, auth errors
│       ├── store.tsx         # App-wide state + auth listener
│       └── i18n.ts           # ES / EN strings
├── supabase/
│   ├── migrations/           # SQL: profiles, meetings, audio storage, processing log
│   └── functions/
│       └── process-meeting/  # Deno Edge Function: whisper + claude pipeline
├── scripts/                  # Maintenance scripts (e.g. seed-test-user)
└── docs/                     # Implementation plans & notes
```

---

## 🔐 Security

- The React bundle only receives the Supabase **anon / publishable** key.
- The `service_role` key and the OpenAI / Anthropic keys are stored as **Supabase secrets** and used only inside the Edge Function.
- Postgres **Row-Level Security** scopes every row to its owner; the `audio` Storage bucket is private.
- `.env.local` and other secret files are git-ignored — only `.env.example` (with placeholders) is committed.

---

## 🎨 Design

A warm, paper-toned palette (cream backgrounds, a violet primary `#6C5CE7`, a teal secondary `#15B8A6`)
with Plus Jakarta Sans for type. Accent, font, and radius are exposed as CSS variables so the look
is easy to retune.

---

<div align="center">
<sub>Built with React, Supabase, Whisper, and Claude.</sub>
</div>

# Handoff: Resona — App de notas de reuniones por audio

## Overview
**Resona** is a web/mobile app where a user signs up, configures a profile ("who am I and what do I do"), uploads the audio of a client meeting, and receives a tidy **meeting card (ficha)** with an auto-generated title, duration, summary, key points, contact details, sentiment and tags — with the ability to export everything to Excel or a Word/PDF document.

Target users: salespeople, consultants, freelancers and account managers who have many meetings and lose time (or information) writing everything up.

This bundle contains a **fully interactive HTML/React prototype** of the entire product (auth → onboarding → dashboard → upload/processing → meeting card → settings), bilingual (ES/EN), with a Tweaks panel for visual variations.

---

## About the Design Files
The files in this bundle are **design references built in HTML + in-browser React (Babel)** — high-fidelity prototypes that show the intended look, copy and behavior. **They are not production code to ship directly.**

The task is to **recreate these designs in the target codebase's environment** using its established patterns and libraries. If no codebase exists yet, the recommended stack is **React + TypeScript + Vite**, a router (React Router / TanStack Router), and a real backend for auth, storage and file generation. The prototype simulates the AI/processing steps with realistic timers — these map to real **speech-to-text → LLM extraction** calls (see *State Management → Data/Backend*).

Do **not** load JSX through `@babel/standalone` in production (the prototype does this for portability). Port the components to a normal build pipeline.

---

## Fidelity
**High-fidelity (hifi).** Final colors, typography, spacing, radii, shadows, copy (ES + EN), animations and interaction states are all defined. Recreate the UI pixel-perfectly using the codebase's component library, pulling exact values from `styles.css` and the *Design Tokens* section below.

---

## File Map (what's in this bundle)
| File | Role |
|---|---|
| `Resona.html` | Entry point. Loads React 18.3.1 + Babel, fonts, `styles.css`, then the scripts in order. Mounts `#root`. |
| `Resona Mobile.html` | The same app inside a CSS phone frame (iframe). Reference for the mobile presentation only. |
| `styles.css` | **All design tokens + component CSS.** Single source of truth for visual values. |
| `data.js` | `window.RESONA_I18N` (ES/EN strings), `window.RESONA_SEED` (sample meetings), `window.RESONA_TAGS` (tag color hashing). |
| `ui.jsx` | Primitives: `Icon`, `Button`, `Card`, `Avatar`, `Field`, `PwStrength`, `Waveform`, `MiniWave`, `Tag`, `Sentiment`, `Logo`, `InlineEdit`, `ToastHost`/`useToast`, date/duration helpers. |
| `screens-auth.jsx` | `AuthScreen` (login/register/recover), `Onboarding`, `MicRecorder`, `LangToggle`. |
| `screens-dash.jsx` | `AppHeader`, `Dashboard`, `NewMeeting` (upload → processing → error). |
| `screens-ficha.jsx` | `Ficha` (meeting detail — the star screen), `Settings`, Excel/Word export helpers. |
| `app.jsx` | Root `App`: routing state machine, language state, meetings state, Tweaks wiring. |
| `tweaks-panel.jsx` | Prototyping-only Tweaks panel (visual variations). Not part of the product — drop in production. |

> Components share scope by assigning to `window` (a prototype constraint). In a real build, use normal ES module imports.

---

## Visual System
- **Aesthetic:** modern, warm and friendly. Lots of white space, rounded cards, subtle shadows. "Premium productivity tool."
- **Accent:** violet `#6C5CE7` primary + teal `#15B8A6` secondary (used in gradients/progress). Tweakable.
- **Semantic sentiment:** green = positive, gray = neutral, amber = needs follow-up.
- **Type:** `Plus Jakarta Sans` (400–800) for UI; `JetBrains Mono` for durations/timers/counters.
- **Logo:** wordmark "Resona" + a mark of 5 rounded vertical bars (an audio waveform glyph) on an accent rounded-square.

---

## Screens / Views

### 1. Auth — `AuthScreen` (`screens-auth.jsx`)
Split layout: left **aside** (hidden < 880px), right **form pane** (max-width 392px, centered).
Modes: `login`, `register`, `recover`, `sent` (post-recover confirmation).

- **Aside:** gradient background `linear-gradient(150deg, accent → mix(accent-2,accent))` with two blurred white "blobs"; light logo; an animated **hero waveform** (13 white rounded bars, `barpulse` animation); the tagline (`t.tagline`), a paragraph, and a feature line (`Summary · Key points · Client details`).
- **Login:** Email (icon `mail`), Password (icon `lock`, show/hide eye toggle), "Forgot your password?" link (right-aligned), primary **Sign in** button (full width), `or` divider, **Continue with Google** button, footer "Don't have an account? Sign up".
- **Register:** adds Name (icon `user`) at top, **password strength meter** (4 segments + label Weak/Okay/Good/Strong), Confirm password.
- **Recover:** Email only + **Send link**; on submit → `sent` card (mail icon, "Check your inbox" copy, back link).
- **Validation:** valid email regex; register requires name, password score ≥ 1 (≥ 8 chars), matching confirm. Errors render under each field in `--danger`.
- **Behavior:** submit shows a spinner (`loader` icon, 720 ms) then routes. Login/Google with `isNew:false` → app dashboard; register/Google with `isNew:true` → onboarding.
- **Language toggle** (ES/EN segmented) top-right of the form.

### 2. Onboarding — `Onboarding` (`screens-auth.jsx`)
Centered column, max-width 600px. Shown only the first time (after register). Editable later from Settings.
- Step dots (`steps`: one active pill + one off dot).
- Avatar + "Welcome to Resona, {firstName}" eyebrow + **"Who are you?"** h1 + subtitle.
- Card containing:
  - **"What do you do?"** text field (icon `briefcase`).
  - **"About you"** with a 2-option segmented `choice`: **Write** (icon `edit`) vs **Record** (icon `mic`). Selected option gets accent border + `accent-soft` bg + violet icon chip.
  - **Write** → textarea with example placeholder.
  - **Record** → `MicRecorder`: large mic button (96px circle); idle shows prompt; recording shows **live waveform** + red pulsing button (two expanding rings) + **mono timer** (`mm:ss`) + "Recording… · Tap to finish"; on stop → "Transcribing…" (spinner ~2.1 s) → editable textarea prefilled with the transcript + a "Re-record" affordance.
- Footer: **"Done, start using the app"** primary button (disabled until role + about are non-empty).

### 3. Dashboard / My meetings — `Dashboard` (`screens-dash.jsx`)
Centered, max-width 1080px.
- Title **"My meetings"** + count subtitle + **New meeting** primary button (right; hidden < 640px, replaced by a floating FAB bottom-right).
- **Search** field (icon `search`) filtering title/client/company/tags.
- **Tag filter row:** an "All tags" chip (icon `filter`) + one chip per unique tag; selected chip fills with its tag color. Tags are color-hashed (`RESONA_TAGS.colorFor`).
- **Meeting grid:** `repeat(auto-fill, minmax(330px, 1fr))`, gap 18px. Single column < 640px.
- **Meeting card (`.mcard`):** sentiment pill (top-left) + a static **mini waveform** thumbnail (top-right); title (≤ 2 lines); meta row (company `building`, duration `clock`, relative date) separated by dots; up to 3 tag chips + a "+N" overflow chip. Hover: lift `translateY(-3px)` + shadow.
- **Empty state:** waveform icon, "Upload your first meeting", primary CTA. **No-results state:** search icon + "Clear filters".

### 4. New meeting — `NewMeeting` (`screens-dash.jsx`)
Centered, max-width 620px. Phases: `upload`, `processing`, `error`.
- **Upload:** Back link; title + subtitle; **dropzone** (dashed, `--r-xl`, hover/drag = accent border + `accent-soft`) with upload icon, "Drag your audio here / or click to choose", "MP3 · M4A · WAV". On file pick → **file pill** (file icon, name, `mm:ss` duration + size, "Replace file") + a wide static waveform preview + **Context** textarea (optional, with hint) + a disabled "Record live — coming soon" note + **Process meeting** primary button (icon `sparkle`).
- **Processing:** centered card — "Processing your meeting" + sub; **animated waveform** (48 bars, `barpulse`); a **progress bar** (accent→accent-2 gradient) at `step/4`; **4 step rows** with states (`done` = filled check, `active` = spinner, pending = dot): *Transcribing the audio → Detecting client details → Building key points → Generating tags*. Step timings: 1400/1300/1300/1100 ms, then route to the new ficha after +600 ms.
- **Error:** alert icon (amber), "We couldn't process the audio" + human copy, **Try again** + **Replace file** buttons. (Wired in code; not on the happy path — add to the flow if you want to demo it.)
- On success: a new meeting object is prepended to the list and the user lands on its **Ficha**.

### 5. Ficha (meeting detail) — `Ficha` (`screens-ficha.jsx`) — ★ star screen
Two-column grid `1fr 320px` (single column < 880px; the side column reflows **above** the main content via `order:-1`). Max-width 1180px.
- **Action bar:** Back ("My meetings") on the left; on the right an **Export** primary split-button (dropdown: *Export to Excel* / *Export to document*) and a **more** menu (Copy card / Delete meeting).
- **Cards reveal progressively** (staggered fade + 16px rise, ~90 ms apart) on mount.
- **Header card:** **Sentiment picker** (click pill → menu to change Positive/Neutral/Needs follow-up); a "You · {userName}" chip; an optional "today" chip for newly created meetings; **inline-editable title** (h1); meta row — "Uploaded {relative}", "Duration {mono}", meeting date.
- **Summary card:** "Summary" heading (accent) + **inline-editable multiline** text.
- **Key points card:** accent heading + bullet list (accent dots).
- **Next steps card:** accent heading + **checklist** — click a row to toggle done (accent filled box + strikethrough). Toggling mirrors the state across both language arrays by index.
- **Transcript card:** collapsible (default collapsed). Expanded shows speaker-labeled lines + an "excerpt" note.
- **Side — Client details card:** rows for Name/Company/Role/Email/Phone, each with an icon and an **inline-editable** value; undetected fields show an italic "Not detected" placeholder (never invent data). **"Save contact"** soft button (fires a toast).
- **Side — Tags card:** removable tag chips (hover shows ×) + an **"Add tag"** affordance (inline input; commits on Enter/blur, slugifies, adds to both languages).
- **Side — Export card:** Export to Excel / Export to document / Copy card.
- **Delete:** confirmation modal (overlay + centered modal, trash icon, "Delete this meeting?" + warning, Cancel / Delete-in-danger).
- **Exports generate real files:** Excel = an `.xls` HTML table (`application/vnd.ms-excel`); document = a `.doc` HTML (`application/msword`). Copy card writes a plain-text version to the clipboard. In production replace with proper XLSX/DOCX/PDF generation server-side.

### 6. Settings — `Settings` (`screens-ficha.jsx`)
Centered, max-width 720px. Sections as cards:
- **Personal details:** avatar (68px) + "Change photo"; Name; Email; Save.
- **Your profile:** role field + about (textarea **or** re-record via `MicRecorder`); Save.
- **Change password:** current + new (≥ 8 chars to enable); Save.
- **Danger zone** (danger-tinted border): Log out + Delete account.
All saves fire a confirmation toast.

### App shell — `AppHeader` (`screens-dash.jsx`)
Sticky, 68px (60px < 640px), blurred translucent bg, bottom border. Logo (→ dashboard), spacer, **New meeting** soft button (hidden < 640px), **ES/EN** segmented toggle, **avatar menu** (name/email header → Settings, New meeting, Log out).

---

## Interactions & Behavior
- **Routing** is an in-memory state machine in `app.jsx`: `view` ∈ {auth, onboarding, app}; within app `screen` ∈ {dash, new, ficha, settings}. `window.scrollTo(0,0)` on every screen/view/active change.
- **Language:** `lang` ∈ {es, en}, persisted to `localStorage["resona.lang"]` (default `es`). `t = RESONA_I18N[lang]`. Every string and all sample content is bilingual; sample meetings carry `es`/`en` variants per text field; tags carry parallel arrays.
- **Inline editing (`InlineEdit`):** click any value → input/textarea; Enter commits (Cmd/Ctrl+Enter for multiline), Esc cancels, blur commits. Hover shows an accent halo + pencil affordance.
- **Toasts (`ToastHost`/`useToast`):** bottom-center pill, slide-up in, auto-dismiss ~2.4 s; supports a `loading` spinner variant.
- **Animations:** waveform `barpulse` (scaleY 0.32↔1, staggered per bar); card entrance via JS-state transition (opacity + 16px translate, 0.5s) — **note:** intentionally JS-state-driven (not pure CSS animation) so content's resting style is always `opacity:1` and never gets stuck hidden in a backgrounded tab. Mic recording rings, button lifts on hover, `:active` press (`translateY(1px) scale(.99)`).
- **Responsive breakpoints:** 880px (ficha + auth collapse to single column) and 640px (mobile header, single-column grid, FAB appears, search/some chrome hidden). Hit targets ≥ 44px; slide/card targets generous.

---

## State Management
Recreate with the codebase's state solution (Context/Zustand/Redux/route loaders). Core state:

- **user**: `{ name, email, avatar?, profile: { role, about } }`
- **lang**: `'es' | 'en'` (persisted)
- **meetings**: array (see model below); `activeId` for the open ficha
- **view / screen**: navigation (prefer real routes: `/login`, `/onboarding`, `/meetings`, `/meetings/new`, `/meetings/:id`, `/settings`)
- **tweaks** (prototype only): `{ palette:[hero,secondary], font, corners }` — drop in production.

### Data model
```
User {
  id, name, email, passwordHash, avatar?
  profile { role, about }            // about = text or audio transcript
}
Meeting {
  id
  owner                              // = "who am I"
  title                              // auto-generated, editable
  loaded            // upload date (today, auto)
  meetingDate       // detected from audio, may be null
  duration          // hh:mm:ss from MP3 metadata
  durSecs
  client { name, company, role, email, phone }   // empty fields stay empty/editable
  summary           // 2–4 lines
  keyPoints[]        // bullets
  nextSteps[]        // { t, done }
  sentiment          // 'pos' | 'neu' | 'warn'
  tags[]
  audioOriginal      // ref to the MP3
  transcript         // full text (collapsed by default)
}
```
**UX rule:** if a datum isn't in the audio, render it as an empty editable field. **Never invent phones, emails or names.**

### Data / Backend (replaces the simulated timers)
- **Auth:** session-based; register/login/recover; optional Google OAuth.
- **Upload + process:** store MP3 → **speech-to-text** (transcript + duration from metadata) → **LLM extraction** producing title, summary, contact fields, key points, next-step action items, sentiment and tags. The 4 processing steps map to: transcribe → detect client → build key points → generate tags.
- **Onboarding mic** reuses the same STT engine to turn the "who am I" audio into editable text.
- **Exports:** server-side XLSX (key points / action items / client data in columns) and DOCX/PDF (the formatted card).
- Future: record the meeting directly in-app (reuse the onboarding mic component).

---

## Design Tokens (from `styles.css`)

**Warm neutrals**
- bg `#FAF7F2` · bg-2 `#F2ECE3` · surface `#FFFFFF` · surface-2 `#FBF8F4`
- ink `#2A251F` · ink-2 `#6E665B` · ink-3 `#A39A8D`
- line `#ECE5DA` · line-2 `#DCD3C5`

**Accent (tweakable)**
- accent `#6C5CE7` · accent-2 `#15B8A6` · accent-ink `#FFFFFF`
- accent-soft = `color-mix(accent 11%, surface)` · accent-line = `color-mix(accent 26%, surface)`

**Sentiment**
- pos `#1FA463` / bg `#E7F5ED` · neu `#8A8276` / bg `#F0EBE2` · warn `#D08700` / bg `#FBF1DC` · danger `#D9534F`

**Radius (tweakable "cozy" default):** xl 26 · lg 20 · r 15 · sm 10 (px). Alt sets: *soft* 20/15/12/8, *crisp* 12/9/7/5.

**Type**
- UI: `"Plus Jakarta Sans"`; mono: `"JetBrains Mono"`.
- h1 30/800/-.022em · h2 21/700 · h3 16/700 · eyebrow 11.5/700 uppercase .12em · body ~15/1.6.
- Slides/large numerics use mono with tabular figures.

**Shadows**
- sm `0 1px 2px rgba(60,50,35,.05), 0 1px 1px rgba(60,50,35,.04)`
- base `0 2px 4px rgba(60,50,35,.05), 0 8px 24px -10px rgba(60,50,35,.14)`
- lg `0 4px 8px rgba(60,50,35,.06), 0 24px 56px -18px rgba(60,50,35,.26)`
- pop `0 12px 40px -8px rgba(60,50,35,.30)`

**Easing:** `cubic-bezier(.22,.61,.36,1)`.

**Buttons:** pill (`border-radius:999px`), height 42 (sm 34). Variants: `primary` (accent fill), `ghost` (outline), `soft` (accent-soft), `quiet` (text), `google` (white + border).

---

## Assets
- **Icons:** inline SVG stroke set defined in `ui.jsx` (`ICONS` map, 24px grid, 1.9 stroke) — mail, lock, user, mic, clock, calendar, building, briefcase, phone, check, copy, trash, edit, download, excel, doc, upload, file, chevrons, settings, logout, waveform, sparkle, alert, loader, camera, filter, globe, etc. The Google "G" is a 4-color SVG. Swap for the codebase's icon library (e.g. Lucide) — names map closely.
- **Logo:** generated in `Logo` (`ui.jsx`) — bars + wordmark; no external file.
- **Fonts:** Google Fonts — Plus Jakarta Sans, JetBrains Mono (+ Manrope, DM Sans for the Tweaks font option).
- **No raster images.** Waveforms and the mini-thumbnails are CSS/JS-generated. There is no user avatar image (initials fallback).

---

## Notes
- The **Tweaks panel** (`tweaks-panel.jsx` + the panel block in `app.jsx`) is a prototyping affordance for exploring color/font/radius. **Remove it from production**; keep the token structure so theming stays possible.
- Default language is **Spanish**; English is a complete parallel. Keep all copy in an i18n layer from day one (`data.js` is the source of strings).
- Don't ship `@babel/standalone` or the `window`-assignment module pattern — those exist only so the prototype runs from static files.

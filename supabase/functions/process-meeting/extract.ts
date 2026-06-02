import { EXTRACTION_TOOL } from './schema.ts';

export interface ExtractedFicha {
  title: { es: string; en: string };
  summary: { es: string; en: string };
  key_points: { es: string[]; en: string[] };
  next_steps: {
    es: Array<{ t: string; done: boolean }>;
    en: Array<{ t: string; done: boolean }>;
  };
  tags: { es: string[]; en: string[] };
  client: {
    name: string;
    company: string;
    role: string;
    email: string;
    phone: string;
  };
  meeting_date: string | null;
  sentiment: 'pos' | 'neu' | 'warn';
  transcript: { es: [string, string][]; en: [string, string][] };
}

export interface UserProfile {
  name: string;
  role: string;
  about: string;
}

const SYSTEM_PROMPT = `You turn raw meeting transcripts into structured ficha cards for the Resona app.

Your task:
- Read the transcript carefully. Identify who the user is ("Vos" / "You") vs. the client.
- Extract the client's name, company, role, email, and phone IF mentioned in the transcript.
  If a field is not mentioned, return an EMPTY STRING for it. NEVER invent contact details.
- Write a 2-4 sentence summary capturing what happened and the outcome.
- Pull out 3-8 concrete key points (factual, not fluff).
- Extract actionable next steps as a checklist. Set done=true ONLY when the transcript explicitly says it was completed.
- Generate 2-6 short tags (kebab-case, lowercase). Examples: "cliente-nuevo", "presupuesto", "objeción-precio", "logística".
- Classify sentiment: "pos" (strong interest), "neu" (informational, no strong signal), "warn" (needs follow-up, blocker, risk).
- Detect meeting date if mentioned (ISO format YYYY-MM-DD), else null.
- Re-format the transcript into [speaker_label, line] pairs.

Provide ALL fields in BOTH Spanish (es) and English (en). Translate naturally — do not transliterate proper nouns or company names. If the source transcript is in Spanish, translate the en version; if English, translate the es version.

Title format: "Reunión con [Cliente] — [Empresa]" / "Meeting with [Client] — [Company]". If company or client is unknown, omit gracefully (e.g., "Reunión con [Cliente]").

Always submit your answer via the submit_meeting_ficha tool. Never write prose to the user.`;

export async function extractFicha(args: {
  transcript: string;
  userProfile: UserProfile;
  context: string;
}): Promise<ExtractedFicha> {
  const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY not set');

  const userPreamble = `USER PROFILE (this is who "Vos"/"You" is):
- Name: ${args.userProfile.name}
- Role: ${args.userProfile.role}
- About: ${args.userProfile.about}

USER-PROVIDED CONTEXT FOR THIS MEETING:
${args.context || '(none)'}

TRANSCRIPT:
${args.transcript}`;

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-5',
      max_tokens: 4096,
      tools: [EXTRACTION_TOOL],
      tool_choice: { type: 'tool', name: 'submit_meeting_ficha' },
      system: [
        // Prompt-cache the system block + tool schema so subsequent meetings
        // for this user only pay for the variable transcript tokens.
        { type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } },
      ],
      messages: [
        { role: 'user', content: userPreamble },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Claude API ${res.status}: ${text.slice(0, 500)}`);
  }

  const data = await res.json() as {
    content: Array<{ type: string; name?: string; input?: ExtractedFicha }>;
  };
  const toolUse = data.content.find((b) => b.type === 'tool_use');
  if (!toolUse || !toolUse.input) {
    throw new Error(`Claude did not call the tool. Content: ${JSON.stringify(data.content).slice(0, 300)}`);
  }
  return toolUse.input;
}

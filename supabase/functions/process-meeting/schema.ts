// Claude tool-use schema. Forces structured output that matches our Meeting type.
export const EXTRACTION_TOOL = {
  name: 'submit_meeting_ficha',
  description: 'Submit the structured ficha extracted from the meeting transcript.',
  input_schema: {
    type: 'object',
    required: [
      'title', 'summary', 'key_points', 'next_steps', 'tags',
      'client', 'sentiment', 'transcript',
    ],
    properties: {
      title: {
        type: 'object',
        required: ['es', 'en'],
        properties: {
          es: { type: 'string' },
          en: { type: 'string' },
        },
      },
      summary: {
        type: 'object',
        required: ['es', 'en'],
        properties: {
          es: { type: 'string', description: '2-4 sentences in Spanish' },
          en: { type: 'string', description: '2-4 sentences in English' },
        },
      },
      key_points: {
        type: 'object',
        required: ['es', 'en'],
        properties: {
          es: { type: 'array', items: { type: 'string' }, minItems: 3, maxItems: 8 },
          en: { type: 'array', items: { type: 'string' }, minItems: 3, maxItems: 8 },
        },
      },
      next_steps: {
        type: 'object',
        required: ['es', 'en'],
        properties: {
          es: {
            type: 'array',
            items: {
              type: 'object',
              required: ['t', 'done'],
              properties: {
                t: { type: 'string' },
                done: { type: 'boolean', description: 'true only if transcript explicitly says it was completed' },
              },
            },
          },
          en: {
            type: 'array',
            items: {
              type: 'object',
              required: ['t', 'done'],
              properties: {
                t: { type: 'string' },
                done: { type: 'boolean' },
              },
            },
          },
        },
      },
      tags: {
        type: 'object',
        required: ['es', 'en'],
        properties: {
          es: { type: 'array', items: { type: 'string' }, minItems: 2, maxItems: 6, description: 'kebab-case lowercase' },
          en: { type: 'array', items: { type: 'string' }, minItems: 2, maxItems: 6 },
        },
      },
      client: {
        type: 'object',
        required: ['name', 'company', 'role', 'email', 'phone'],
        properties: {
          name: { type: 'string', description: 'Empty string if not mentioned. NEVER invent.' },
          company: { type: 'string', description: 'Empty string if not mentioned. NEVER invent.' },
          role: { type: 'string', description: 'Empty string if not mentioned. NEVER invent.' },
          email: { type: 'string', description: 'Empty string if not mentioned. NEVER invent.' },
          phone: { type: 'string', description: 'Empty string if not mentioned. NEVER invent.' },
        },
      },
      meeting_date: {
        type: ['string', 'null'],
        description: "ISO date YYYY-MM-DD if explicitly mentioned, else null",
      },
      sentiment: {
        type: 'string',
        enum: ['pos', 'neu', 'warn'],
        description: 'pos = positive/strong interest, neu = informational/no strong signal, warn = needs follow-up/blocker/risk',
      },
      transcript: {
        type: 'object',
        required: ['es', 'en'],
        properties: {
          es: {
            type: 'array',
            items: {
              type: 'array',
              items: { type: 'string' },
              minItems: 2,
              maxItems: 2,
              description: '[speaker_label, line]. Use "Vos" for the user/seller, the client name (or "Cliente") for the other party.',
            },
          },
          en: {
            type: 'array',
            items: {
              type: 'array',
              items: { type: 'string' },
              minItems: 2,
              maxItems: 2,
              description: '[speaker_label, line]. Use "You" for the user/seller, the client name (or "Client") for the other party.',
            },
          },
        },
      },
    },
  },
} as const;

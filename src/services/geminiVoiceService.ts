import {
  BusinessProfile,
  Customer,
  Order,
  SpokenLanguageCode,
  VoiceIntentResult,
  VoiceIntentType,
} from '../types/sol';
import { cleanAndNormalizeSpeech, parseLocalVoiceIntent } from './localVoiceParser';

export function getGeminiApiKey(): string {
  const key = (import.meta.env.VITE_GEMINI_API_KEY ?? '').trim();
  if (!key || key.startsWith('your_')) return '';
  return key;
}

export function isGeminiConfigured(): boolean {
  return getGeminiApiKey().length > 0;
}

const VALID_INTENTS = new Set<VoiceIntentType>([
  'CREATE_ORDER',
  'UPDATE_ORDER',
  'MARK_COMPLETE',
  'RECORD_PAYMENT',
  'DAILY_BRIEFING',
  'QUERY_BUSINESS',
  'SEND_REMINDER',
  'CLARIFY',
]);

export async function parseMultilingualVoiceIntent(
  rawTranscript: string,
  language: SpokenLanguageCode,
  context: {
    customers: Customer[];
    orders: Order[];
    profile: BusinessProfile;
  }
): Promise<VoiceIntentResult> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return parseLocalVoiceIntent(rawTranscript, context);
  }

  const { phoneticFixes } = cleanAndNormalizeSpeech(rawTranscript);
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), 5000);

  try {
    const customerRoster = context.customers
      .map((c) => `${c.name} (${c.flat}, Balance ₹${c.balance})`)
      .join('; ');

    const prompt = `You are Sol's voice-to-English business assistant for an Indian street ironing (dhobi) worker.
The worker spoke in language code "${language}". Convert the transcript into STRICT English JSON.
Known regular customers: ${customerRoster || 'None yet'}.

Return JSON with this exact schema:
{
  "intent": "CREATE_ORDER" | "UPDATE_ORDER" | "MARK_COMPLETE" | "RECORD_PAYMENT" | "DAILY_BRIEFING" | "QUERY_BUSINESS" | "SEND_REMINDER" | "CLARIFY",
  "confidence": number,
  "normalizedEnglishTranscript": string,
  "spokenReply": string,
  "needsClarification": boolean,
  "clarificationQuestion": string | null,
  "missingFields": Array<"customerName" | "items" | "amount" | "dueTimeLabel">,
  "data": {
    "customerName": string | null,
    "flat": string | null,
    "items": Array<{ "name": string, "service": string, "quantity": number, "unitPrice": number }>,
    "amount": number | null,
    "paymentMethod": "Cash" | "UPI" | null,
    "targetOrderStatus": "pending" | "ready" | "delivered" | null,
    "dueDate": "today" | "tomorrow" | null,
    "dueTimeLabel": string | null,
    "markPaidNow": boolean,
    "queryAnswer": string | null
  }
}

Spoken transcript: "${rawTranscript}"`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!res.ok) {
      return parseLocalVoiceIntent(rawTranscript, context);
    }

    const body = await res.json();
    const jsonText: string | undefined = body?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!jsonText) {
      return parseLocalVoiceIntent(rawTranscript, context);
    }

    const parsed = JSON.parse(jsonText);
    if (!parsed || !VALID_INTENTS.has(parsed.intent)) {
      return parseLocalVoiceIntent(rawTranscript, context);
    }

    const items = Array.isArray(parsed.data?.items)
      ? parsed.data.items.map(
          (
            it: { name?: string; service?: string; quantity?: number; unitPrice?: number },
            idx: number
          ) => {
            const quantity = Math.max(1, Number(it.quantity) || 1);
            const unitPrice = Math.max(0, Number(it.unitPrice) || 10);
            return {
              id: `itm-ai-${Date.now()}-${idx}`,
              name: String(it.name || 'Garment'),
              service: String(it.service || 'Iron'),
              quantity,
              unitPrice,
              subtotal: quantity * unitPrice,
            };
          }
        )
      : [];

    return {
      intent: parsed.intent,
      confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.95,
      source: 'gemini-ai',
      rawTranscript: rawTranscript.trim(),
      normalizedEnglishTranscript: String(
        parsed.normalizedEnglishTranscript || rawTranscript.trim()
      ),
      phoneticFixes,
      spokenReply: String(parsed.spokenReply || 'Saved to Sol ledger.'),
      needsClarification: Boolean(parsed.needsClarification),
      clarificationQuestion: parsed.clarificationQuestion
        ? String(parsed.clarificationQuestion)
        : undefined,
      missingFields: Array.isArray(parsed.missingFields) ? parsed.missingFields : [],
      data: {
        customerName: parsed.data?.customerName ? String(parsed.data.customerName) : undefined,
        flat: parsed.data?.flat ? String(parsed.data.flat) : undefined,
        items,
        amount: typeof parsed.data?.amount === 'number' ? parsed.data.amount : undefined,
        paymentMethod: parsed.data?.paymentMethod === 'UPI' ? 'UPI' : 'Cash',
        targetOrderStatus: parsed.data?.targetOrderStatus ?? undefined,
        dueDate: parsed.data?.dueDate === 'today' ? 'today' : 'tomorrow',
        dueTimeLabel: parsed.data?.dueTimeLabel
          ? String(parsed.data.dueTimeLabel)
          : 'Tomorrow, 6:00 PM',
        markPaidNow: Boolean(parsed.data?.markPaidNow),
        queryAnswer: parsed.data?.queryAnswer ? String(parsed.data.queryAnswer) : undefined,
      },
    };
  } catch {
    return parseLocalVoiceIntent(rawTranscript, context);
  } finally {
    globalThis.clearTimeout(timer);
  }
}

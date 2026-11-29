import {
  BusinessProfile,
  Customer,
  MissingFieldKey,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  StandardRateCard,
  VoiceIntentResult,
  VoiceIntentType,
} from '../types/sol';
import { DEFAULT_RATES } from './demoSeed';

const SCRIPT_DIGIT_MAP: Record<string, string> = {
  // Devanagari
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4', '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  // Tamil
  '௦': '0', '௧': '1', '௨': '2', '௩': '3', '௪': '4', '௫': '5', '௬': '6', '௭': '7', '௮': '8', '௯': '9',
  // Telugu
  '౦': '0', '౧': '1', '౨': '2', '౩': '3', '౪': '4', '౫': '5', '౬': '6', '౭': '7', '౮': '8', '౯': '9',
  // Malayalam
  '൦': '0', '൧': '1', '൨': '2', '൩': '3', '൪': '4', '൫': '5', '൬': '6', '൭': '7', '൮': '8', '൯': '9',
  // Kannada
  '೦': '0', '೧': '1', '೨': '2', '೩': '3', '೪': '4', '೫': '5', '೬': '6', '೭': '7', '೮': '8', '೯': '9',
};

const PHONETIC_CORRECTIONS: Array<{ pattern: RegExp; replacement: string; label: string }> = [
  { pattern: /\b(?:cyan|sayan|ion|iyan|ayyan)\b/gi, replacement: 'iron', label: "'cyan' → iron" },
  { pattern: /\b(?:shart|sharts|shut|shuts)\b/gi, replacement: 'shirts', label: "'shart' → shirts" },
  { pattern: /\b(?:sari|saris|saadi)\b/gi, replacement: 'saree', label: "'sari' → saree" },
  { pattern: /\b(?:gee\s*pay|g\s*pay|gpay|phone\s*pe|phone\s*pay|paytm)\b/gi, replacement: 'UPI', label: 'Wallet → UPI' },
];

interface NumberLexeme {
  words: string[];
  value: number;
  regional: boolean;
}

// Conflict-free 6-language number table (EN, TA, HI, TE, ML, KN) including 15 vs 50 disambiguation
const MULTILINGUAL_NUMBER_ENTRIES: NumberLexeme[] = [
  { words: ['one', 'single'], value: 1, regional: false },
  { words: ['two', 'couple'], value: 2, regional: false },
  { words: ['three'], value: 3, regional: false },
  { words: ['four'], value: 4, regional: false },
  { words: ['five'], value: 5, regional: false },
  { words: ['six'], value: 6, regional: false },
  { words: ['seven'], value: 7, regional: false },
  { words: ['eight'], value: 8, regional: false },
  { words: ['nine'], value: 9, regional: false },
  { words: ['ten'], value: 10, regional: false },
  { words: ['eleven'], value: 11, regional: false },
  { words: ['twelve'], value: 12, regional: false },
  { words: ['thirteen'], value: 13, regional: false },
  { words: ['fourteen'], value: 14, regional: false },
  { words: ['fifteen'], value: 15, regional: false },
  { words: ['sixteen'], value: 16, regional: false },
  { words: ['seventeen'], value: 17, regional: false },
  { words: ['eighteen'], value: 18, regional: false },
  { words: ['nineteen'], value: 19, regional: false },
  { words: ['twenty'], value: 20, regional: false },
  { words: ['thirty'], value: 30, regional: false },
  { words: ['forty'], value: 40, regional: false },
  { words: ['fifty'], value: 50, regional: false },
  { words: ['sixty'], value: 60, regional: false },
  { words: ['seventy'], value: 70, regional: false },
  { words: ['eighty'], value: 80, regional: false },
  { words: ['ninety'], value: 90, regional: false },
  { words: ['hundred'], value: 100, regional: false },

  // Regional 1..10 across Tamil, Hindi, Telugu, Malayalam, Kannada
  { words: ['oru', 'onnu', 'ondru', 'ek', 'oka', 'okati', 'ondu', 'ஒரு', 'एक', 'ఒకటి', 'ഒന്ന്', 'ಒಂದು'], value: 1, regional: true },
  { words: ['rendu', 'irandu', 'do', 'randu', 'eradu', 'ரெண்டு', 'दो', 'రెండు', 'രണ്ട്', 'ಎರಡು'], value: 2, regional: true },
  { words: ['moonu', 'moondru', 'teen', 'moodu', 'moonnu', 'mooru', 'மூணு', 'तीन', 'మూడు', 'മൂന്ന്', 'ಮೂರು'], value: 3, regional: true },
  { words: ['naalu', 'naangu', 'chaar', 'char', 'naalugu', 'naalku', 'நாலு', 'चार', 'నాలుగు', 'നാല്', 'ನಾಲ್ಕು'], value: 4, regional: true },
  { words: ['anju', 'aindhu', 'paanch', 'panch', 'aidu', 'anchu', 'அஞ்சு', 'पांच', 'ఐదు', 'അഞ്ച്', 'ಐದು'], value: 5, regional: true },
  { words: ['aaru', 'cheh', 'chhah', 'ஆறு', 'छह', 'ఆరు', 'ആറ്', 'ಆರು'], value: 6, regional: true },
  { words: ['ezhu', 'saat', 'edu', 'ஏழு', 'सात', 'ఏడు', 'ഏഴ്', 'ಏಳು'], value: 7, regional: true },
  { words: ['ettu', 'aath', 'enimidi', 'எட்டு', 'आठ', 'ఎనిమిది', 'എട്ട്', 'ಎಂಟು'], value: 8, regional: true },
  { words: ['onbadhu', 'nau', 'tommidi', 'ஒன்பது', 'नौ', 'తొమ్మిది', 'ഒമ്പത്', 'ಒಂಬತ್ತು'], value: 9, regional: true },
  { words: ['pathu', 'das', 'padi', 'hattu', 'பத்து', 'दस', 'పది', 'പത്ത്', 'ಹತ್ತು'], value: 10, regional: true },

  // Teen vs Ten pairs (15 vs 50, 20, 30, 40, 100)
  { words: ['pathinaindhu', 'padinaindu', 'pandra', 'pandrah', 'padinaidu', 'padihenu', 'pathinanchu', 'hadinaidu', 'பதினைந்து', 'पंद्रह', 'పదిహేను', 'പതിനഞ്ച്', 'ಹದಿನೈದು'], value: 15, regional: true },
  { words: ['iruvadhu', 'bees', 'iravai', 'irupathu', 'ippattu', 'இருபது', 'बीस', 'ఇరవై', 'ഇരുപത്', 'ಇಪ್ಪತ್ತು'], value: 20, regional: true },
  { words: ['muppadhu', 'tees', 'muppai', 'muppathu', 'muvattu', 'முப்பது', 'तीस', 'ముప్పై', 'മുപ്പത്', 'ಮೂವತ್ತು'], value: 30, regional: true },
  { words: ['naarpadhu', 'chalis', 'chaalis', 'nalabhai', 'nalpathu', 'nalavattu', 'நாற்பது', 'चालीस', 'నలభై', 'നാൽപ്പത്', 'ನಲವತ್ತು'], value: 40, regional: true },
  { words: ['aimbathu', 'pachas', 'pachaas', 'yabhai', 'ambathu', 'aivattu', 'ஐம்பது', 'पचास', 'యాభై', 'അമ്പത്', 'ಐವತ್ತು'], value: 50, regional: true },
  { words: ['saath', 'aruvadhu', 'aravai', 'arupathu', 'aravattu', 'साठ'], value: 60, regional: true },
  { words: ['nooru', 'sau', 'vanda', 'నూరు', 'நூறு', 'सौ', 'നൂറ്', 'ನೂರು'], value: 100, regional: true },
];

interface GarmentSpec {
  aliases: string[];
  singular: string;
  plural: string;
  rateKey: keyof StandardRateCard;
  defaultService: string;
}

const GARMENT_DICTIONARY: GarmentSpec[] = [
  {
    aliases: ['silk sarees', 'silk saree', 'sarees', 'saree', 'pudavai', 'cheera', 'seere', 'புடவை', 'साड़ी', 'చీర', 'സാരി', 'ಸೀರೆ'],
    singular: 'Saree',
    plural: 'Sarees',
    rateKey: 'saree',
    defaultService: 'Roll Press',
  },
  {
    aliases: ['cotton shirts', 'shirts', 'shirt', 'sattai', 'chokka', 'kuppayam', 'angai', 'சட்டை', 'शर्ट', 'चोक्का', 'ഷർട്ട്', 'ಶರ್ಟ್'],
    singular: 'Shirt',
    plural: 'Shirts',
    rateKey: 'shirt',
    defaultService: 'Iron',
  },
  {
    aliases: ['pants', 'pant', 'trousers', 'trouser', 'jeans', 'பேண்ட்', 'पैंट', 'ಪ್ಯಾಂಟ್'],
    singular: 'Pant',
    plural: 'Pants',
    rateKey: 'pant',
    defaultService: 'Iron',
  },
  {
    aliases: ['suits', 'suit', 'blazers', 'blazer', 'coats', 'coat', 'सूट', 'கோட்'],
    singular: 'Suit',
    plural: 'Suits',
    rateKey: 'suit',
    defaultService: 'Steam Press',
  },
  {
    aliases: ['curtains', 'curtain', 'parda', 'bedsheets', 'bedsheet', 'bedspreads', 'chaddar', 'पर्दा', 'चादर'],
    singular: 'Curtain',
    plural: 'Curtains',
    rateKey: 'curtain',
    defaultService: 'Steam Press',
  },
  {
    aliases: ['veshtis', 'veshti', 'dhotis', 'dhoti', 'mundu', 'panche', 'வேஷ்டி', 'धोती', 'മുണ്ട്', 'ಪಂಚೆ'],
    singular: 'Veshti',
    plural: 'Veshtis',
    rateKey: 'veshti',
    defaultService: 'Starch & Iron',
  },
  {
    aliases: ['kurtas', 'kurta', 'kurtis', 'kurti', 'blouses', 'blouse', 'chudidar', 'குர்தா', 'कुर्ता', 'ब्लाउज'],
    singular: 'Kurta',
    plural: 'Kurtas',
    rateKey: 'pant',
    defaultService: 'Iron',
  },
];

const HONORIFIC_LIST = [
  'madam', "ma'am", 'maam', 'amma', 'sir', 'ji', 'garu', 'chechi', 'akka', 'anna',
  'brother', 'uncle', 'aunty', 'teacher', 'didi', 'bhaiya', 'varma', 'kumar',
];

function titleCase(str: string): string {
  return str
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ''))
    .join(' ');
}

export function isSpokenConfirmPhrase(rawTranscript: string): boolean {
  const cleaned = rawTranscript.trim().toLowerCase().replace(/[.!,?]/g, '');
  return /^(?:save|save\s+order|confirm|confirm\s+order|yes\s+save|ok\s+save|okay\s+save|haan|haa|haan\s+save|haan\s+ji|sari|seri|sare|save\s+pannunga|save\s+karo|சரி|हाँ|సరే|ശരി|ಸರಿ)$/iu.test(
    cleaned
  );
}

export function canCommitVoiceIntent(result: VoiceIntentResult | null): boolean {
  if (!result || result.intent === 'CLARIFY') {
    return false;
  }

  if (result.intent === 'DAILY_BRIEFING' || result.intent === 'QUERY_BUSINESS') {
    return true;
  }

  const hasCustomerOrFlat = Boolean(
    result.data.customerName?.trim() || result.data.flat?.trim()
  );
  if (!hasCustomerOrFlat || result.missingFields.includes('customerName')) {
    return false;
  }

  if (result.intent === 'CREATE_ORDER' || result.intent === 'UPDATE_ORDER' || result.intent === 'RECORD_PAYMENT') {
    if (!result.data.amount || result.data.amount <= 0 || result.missingFields.includes('amount')) {
      return false;
    }
  }

  return true;
}

export function cleanAndNormalizeSpeech(rawInput: string): {
  cleaned: string;
  phoneticFixes: string[];
} {
  const phoneticFixes: string[] = [];
  let text = rawInput.replace(/[०-९௦-௯౦-౯൦-൯೦-೯]/g, (ch) => SCRIPT_DIGIT_MAP[ch] ?? ch);

  for (const rule of PHONETIC_CORRECTIONS) {
    if (rule.pattern.test(text)) {
      phoneticFixes.push(rule.label);
      text = text.replace(rule.pattern, rule.replacement);
    }
  }

  for (const entry of MULTILINGUAL_NUMBER_ENTRIES) {
    for (const word of entry.words) {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(?<=^|[\\s,.;:-])${escaped}(?=$|[\\s,.;:-])`, 'giu');
      if (regex.test(text)) {
        if (entry.regional) {
          phoneticFixes.push(`'${word}' → ${entry.value}`);
        }
        text = text.replace(regex, String(entry.value));
      }
    }
  }

  return { cleaned: text.replace(/\s+/g, ' ').trim(), phoneticFixes };
}

function extractFlatLabel(text: string): { flat?: string; masked: string } {
  const explicit = text.match(
    /\b(flat|villa|door|house|room|apt|plot)\s*[-#:]?\s*(\d{1,4}\s*[a-zA-Z]?|[a-zA-Z]\s*\d{1,3})\b/i
  );
  if (explicit) {
    const kind = titleCase(explicit[1]);
    const code = explicit[2].replace(/\s+/g, '').toUpperCase();
    return {
      flat: `${kind === 'Apt' ? 'Flat' : kind} ${code}`,
      masked: text.replace(explicit[0], ' '),
    };
  }

  const standalone = text.match(/\b(\d{1,3}[A-HJ-Z])\b/i);
  if (standalone && !/^\d{1,2}(?:am|pm)$/i.test(standalone[1])) {
    return {
      flat: `Flat ${standalone[1].toUpperCase()}`,
      masked: text.replace(standalone[0], ' '),
    };
  }

  return { flat: undefined, masked: text };
}

function matchExistingCustomer(
  text: string,
  flat: string | undefined,
  customers: Customer[]
): Customer | undefined {
  const lower = text.toLowerCase();
  for (const c of customers) {
    const fullLower = c.name.toLowerCase();
    const tokens = fullLower
      .replace(/\./g, '')
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !['dr', 'mr', 'mrs', 'amma', 'sir', 'brother', 'teacher'].includes(t));
    if (lower.includes(fullLower) || tokens.some((tok) => lower.includes(tok))) {
      return c;
    }
  }

  if (flat) {
    const normFlat = flat.replace(/\s+/g, '').toLowerCase();
    return customers.find((c) => c.flat.replace(/\s+/g, '').toLowerCase() === normFlat);
  }

  return undefined;
}

function extractSpokenCustomerName(text: string, existing?: Customer): string | undefined {
  if (existing) return existing.name;

  const drMatch = text.match(/\b(Dr\.?\s+[A-Za-z]+(?:\s+[A-Za-z]+)?)\b/i);
  if (drMatch) {
    return titleCase(drMatch[1].replace(/^dr\.?/i, 'Dr.'));
  }

  const honGroup = HONORIFIC_LIST.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const honRegex = new RegExp(`\\b([A-Za-z]{3,18})\\s+(${honGroup})\\b`, 'i');
  const match = text.match(honRegex);
  if (match) {
    const blocked = new Set([
      'send', 'remind', 'whatsapp', 'for', 'mark', 'update', 'order', 'flat', 'how', 'much', 'actually',
    ]);
    if (!blocked.has(match[1].toLowerCase())) {
      return `${titleCase(match[1])} ${titleCase(match[2])}`;
    }
  }

  const beforeFlat = text.match(
    /\b([A-Z][a-z]{2,18})(?=\s+(?:flat|villa|door|\d{1,3}[A-Za-z]))/i
  );
  if (beforeFlat) {
    const blocked = new Set(['add', 'added', 'new', 'mark', 'paid', 'send', 'play', 'open', 'actually']);
    if (!blocked.has(beforeFlat[1].toLowerCase())) {
      return titleCase(beforeFlat[1]);
    }
  }

  return undefined;
}

function detectAmountMode(lower: string): 'additive' | 'override' {
  if (
    /\b(?:make\s+it|set\s+(?:it\s+)?to|total(?:\s+is)?|change\s+(?:amount\s+|total\s+)?to|overall)\b/i.test(
      lower
    )
  ) {
    return 'override';
  }
  return 'additive';
}

function classifyVoiceIntent(lower: string): VoiceIntentType {
  if (
    /\b(?:daily\s+briefing|morning\s+briefing|morning\s+route|play\s+briefing|route\s+batao|today'?s?\s+summary|aaj\s+ka\s+hisab|kalai\s+route|inniku\s+delivery)\b/iu.test(
      lower
    )
  ) {
    return 'DAILY_BRIEFING';
  }

  if (
    /\b(?:whatsapp|send\s+reminder|payment\s+reminder|remind|nyaabagam|yaad\s+dilao)\b/iu.test(
      lower
    )
  ) {
    return 'SEND_REMINDER';
  }

  if (
    /\b(?:how\s+much|kitna\s+baaki|evlo\s+baaki|balance\s+of|owe|owes|udhar\s+kitna)\b/iu.test(
      lower
    )
  ) {
    return 'QUERY_BUSINESS';
  }

  const hasPendingCue = /\b(?:pending|udhar|baaki|baki|unpaid|credit)\b/i.test(lower);

  if (
    !hasPendingCue &&
    /\b(?:paid|received|collected|settled|payment\s+received|cash\s+received|upi\s+received|kuduthutaanga|koduthachu|mil\s+gaya|de\s+diya|icharu|kitti|sikthu)\b/iu.test(
      lower
    )
  ) {
    return 'RECORD_PAYMENT';
  }

  if (
    /\b(?:mark\s+(?:as\s+)?(?:ready|delivered|complete|completed|done)|order\s+ready|delivered\s+to|hand\s+over|deliver\s+panniyachu|pahuncha\s+diya)\b/iu.test(
      lower
    )
  ) {
    return 'MARK_COMPLETE';
  }

  // Multi-turn or existing order edits ("actually ... added a saree, make it 80", "add pannunga", "aur jodo")
  if (
    /\b(?:actually|added|also\s+add|add\s+pannunga|add\s+karo|update\s+order|change\s+delivery|change\s+amount|make\s+it\s+\d+|aur\s+jodo|sethukonga|extra|add\s+(?:\d+|a|an))\b/iu.test(
      lower
    )
  ) {
    return 'UPDATE_ORDER';
  }

  return 'CREATE_ORDER';
}

function extractRupeeAmount(text: string): { amount?: number; masked: string } {
  let working = text;

  // Match "make it 80 rupees" or "make it 80"
  const makeIt = working.match(
    /\b(?:make\s+it|set\s+(?:it\s+)?to|change\s+(?:amount\s+)?to)\s*(?:₹|\brs\.?\s*)?(\d{1,5})\s*(?:rupees?|rs\.?|inr|ruba|rooba|rupaye|rupaayalu|roopa|roopayi)?\b/iu
  );
  if (makeIt) {
    return {
      amount: Number(makeIt[1]),
      masked: working.replace(makeIt[0], ' '),
    };
  }

  const suffix = working.match(
    /\b(\d{1,5})\s*(?:rupees?|rs\.?|inr|ruba|rooba|rupaye|rupaayalu|roopa|roopayi|ரூபாய்|रुपये)\b/iu
  );
  if (suffix) {
    return {
      amount: Number(suffix[1]),
      masked: working.replace(suffix[0], ' '),
    };
  }

  const prefix = working.match(/(?:₹|\brs\.?\s*)(\d{1,5})\b/i);
  if (prefix) {
    return {
      amount: Number(prefix[1]),
      masked: working.replace(prefix[0], ' '),
    };
  }

  const afterVerb = working.match(/\b(?:paid|received|collected|amount|for)\s+(\d{1,5})\b/i);
  if (afterVerb) {
    return {
      amount: Number(afterVerb[1]),
      masked: working.replace(afterVerb[1], ' '),
    };
  }

  return { amount: undefined, masked: working };
}

function extractDeliverySchedule(text: string): {
  dueDate?: 'today' | 'tomorrow';
  dueTimeLabel?: string;
  masked: string;
} {
  let working = text;
  const hasTomorrow = /\b(?:tomorrow|kal|naalaiku|repu|nale|naale|நாளைக்கு|कल)\b/iu.test(working);
  const hasToday = /\b(?:today|aaj|inniku|eroju|innu|ivattu|tonight|evening)\b/iu.test(working);

  const isMorning = /\b(?:morning|subah|kalai|am|a\.m\.)\b/i.test(working);
  const isEvening = /\b(?:evening|shaam|maalai|night|pm|p\.m\.)\b/i.test(working);

  const clockMatch =
    working.match(
      /\b(?:at\s+|by\s+|tomorrow\s+|today\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|a\.m\.|pm|p\.m\.|baje|maniku|o'?clock)\b/i
    ) || working.match(/\bat\s+(\d{1,2})(?::(\d{2}))?\b/i);

  if (clockMatch) {
    const hr = Number(clockMatch[1]);
    const min = clockMatch[2] ? Number(clockMatch[2]) : 0;
    if (hr >= 1 && hr <= 23) {
      const mer = (clockMatch[3] || '').toLowerCase();
      const pm = mer.startsWith('p')
        ? true
        : mer.startsWith('a')
          ? false
          : isEvening
            ? true
            : isMorning
              ? false
              : hr >= 1 && hr <= 7;
      const hr12 = hr > 12 ? hr - 12 : hr === 0 ? 12 : hr;
      const suffix = hr >= 12 || pm ? 'PM' : 'AM';
      const dueDate: 'today' | 'tomorrow' = hasTomorrow ? 'tomorrow' : 'today';
      const dayWord = dueDate === 'tomorrow' ? 'Tomorrow' : 'Today';
      return {
        dueDate,
        dueTimeLabel: `${dayWord}, ${hr12}:${String(min).padStart(2, '0')} ${suffix}`,
        masked: working.replace(clockMatch[0], ' '),
      };
    }
  }

  if (hasTomorrow) {
    return {
      dueDate: 'tomorrow',
      dueTimeLabel: isEvening ? 'Tomorrow, 6:00 PM' : 'Tomorrow, 10:00 AM',
      masked: working,
    };
  }

  if (hasToday || isEvening || isMorning) {
    return {
      dueDate: 'today',
      dueTimeLabel: isMorning ? 'Today, 10:00 AM' : 'Today, 6:00 PM',
      masked: working,
    };
  }

  return { dueDate: undefined, dueTimeLabel: undefined, masked: working };
}

function extractGarmentItems(text: string, rates: StandardRateCard): OrderItem[] {
  const items: OrderItem[] = [];
  const hasStarch = /\b(?:starch|starched|kanji)\b/i.test(text);
  const hasSteam = /\b(?:steam|dry\s*clean)\b/i.test(text);

  for (const spec of GARMENT_DICTIONARY) {
    const group = spec.aliases
      .slice()
      .sort((a, b) => b.length - a.length)
      .map((a) => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|');
    // Match numeric quantity OR English indefinite article ("a saree" / "an shirt")
    const regex = new RegExp(`(?:(\\d{1,3}|a|an)\\s+)?(${group})(?=$|[\\s,.;:-])`, 'giu');
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      const rawQty = (match[1] || '').toLowerCase();
      const qty =
        rawQty === 'a' || rawQty === 'an' || !rawQty
          ? 1
          : Math.max(1, Number(rawQty));
      const unitPrice = rates[spec.rateKey] ?? 10;
      const service = hasSteam ? 'Steam Press' : hasStarch ? 'Starch & Iron' : spec.defaultService;
      items.push({
        id: `itm-${Date.now()}-${items.length + 1}`,
        name: qty === 1 ? spec.singular : spec.plural,
        service,
        quantity: qty,
        unitPrice,
        subtotal: qty * unitPrice,
      });
    }
  }

  return items;
}

export function parseLocalVoiceIntent(
  rawTranscript: string,
  context: {
    customers: Customer[];
    orders: Order[];
    profile?: BusinessProfile;
  }
): VoiceIntentResult {
  const trimmed = rawTranscript.trim();
  const rates = context.profile?.rates ?? DEFAULT_RATES;

  if (!trimmed || trimmed.length < 2) {
    return {
      intent: 'CLARIFY',
      confidence: 0,
      source: 'local-parser',
      rawTranscript,
      normalizedEnglishTranscript: '',
      phoneticFixes: [],
      spokenReply: 'Too much noise, please repeat.',
      needsClarification: true,
      clarificationQuestion: 'Too much noise, please repeat.',
      missingFields: ['customerName', 'items', 'amount'],
      data: { items: [] },
    };
  }

  const { cleaned, phoneticFixes } = cleanAndNormalizeSpeech(trimmed);
  const lower = cleaned.toLowerCase();
  const intent = classifyVoiceIntent(lower);
  const amountMode = detectAmountMode(lower);

  if (intent === 'DAILY_BRIEFING') {
    return {
      intent: 'DAILY_BRIEFING',
      confidence: 0.98,
      source: 'local-parser',
      rawTranscript: trimmed,
      normalizedEnglishTranscript: 'Play today daily briefing and pending hisab summary',
      phoneticFixes,
      spokenReply: 'Playing your daily delivery and hisab briefing now.',
      needsClarification: false,
      missingFields: [],
      data: { items: [] },
    };
  }

  const flatRes = extractFlatLabel(cleaned);
  const matchedCustomer = matchExistingCustomer(cleaned, flatRes.flat, context.customers);
  const customerName = extractSpokenCustomerName(flatRes.masked, matchedCustomer);
  const flat = flatRes.flat ?? matchedCustomer?.flat;
  const apartment = matchedCustomer?.apartment ?? 'Shanti Nilayam';

  if (intent === 'QUERY_BUSINESS') {
    if (matchedCustomer) {
      const reply =
        matchedCustomer.balance > 0
          ? `${matchedCustomer.name} (${matchedCustomer.flat}) owes ${matchedCustomer.balance} rupees pending hisab.`
          : `${matchedCustomer.name} (${matchedCustomer.flat}) has zero pending balance. Account is clear.`;
      return {
        intent: 'QUERY_BUSINESS',
        confidence: 0.96,
        source: 'local-parser',
        rawTranscript: trimmed,
        normalizedEnglishTranscript: `Check pending balance for ${matchedCustomer.name}`,
        phoneticFixes,
        spokenReply: reply,
        needsClarification: false,
        missingFields: [],
        data: {
          customerName: matchedCustomer.name,
          flat: matchedCustomer.flat,
          amount: matchedCustomer.balance,
          items: [],
          queryAnswer: reply,
        },
      };
    }

    const totalHisab = context.customers.reduce((s, c) => s + c.balance, 0);
    const reply = `Total pending hisab across all customers is ${totalHisab} rupees.`;
    return {
      intent: 'QUERY_BUSINESS',
      confidence: 0.92,
      source: 'local-parser',
      rawTranscript: trimmed,
      normalizedEnglishTranscript: 'Query total pending hisab balance',
      phoneticFixes,
      spokenReply: reply,
      needsClarification: false,
      missingFields: [],
      data: { amount: totalHisab, items: [], queryAnswer: reply },
    };
  }

  if (intent === 'SEND_REMINDER') {
    if (!matchedCustomer && !customerName) {
      return {
        intent: 'CLARIFY',
        confidence: 0.45,
        source: 'local-parser',
        rawTranscript: trimmed,
        normalizedEnglishTranscript: cleaned,
        phoneticFixes,
        spokenReply: 'Which customer should I send the WhatsApp reminder to?',
        needsClarification: true,
        clarificationQuestion: 'Which customer should I send the WhatsApp reminder to?',
        missingFields: ['customerName'],
        data: { items: [] },
      };
    }

    const dueAmt = matchedCustomer?.balance ?? 0;
    const targetName = matchedCustomer?.name ?? customerName ?? 'Customer';
    return {
      intent: 'SEND_REMINDER',
      confidence: 0.96,
      source: 'local-parser',
      rawTranscript: trimmed,
      normalizedEnglishTranscript: `Send WhatsApp payment reminder to ${targetName}${flat ? ` (${flat})` : ''}`,
      phoneticFixes,
      spokenReply: `Previewing WhatsApp UPI reminder for ${targetName} (${dueAmt} rupees).`,
      needsClarification: false,
      missingFields: [],
      data: {
        customerName: targetName,
        flat,
        apartment,
        amount: dueAmt,
        items: [],
      },
    };
  }

  const schedRes = extractDeliverySchedule(flatRes.masked);
  const amtRes = extractRupeeAmount(schedRes.masked);

  if (intent === 'RECORD_PAYMENT') {
    const method: PaymentMethod = /\b(?:upi|online|qr|bank)\b/i.test(cleaned) ? 'UPI' : 'Cash';
    const paymentAmount = amtRes.amount ?? matchedCustomer?.balance;
    const missingFields: MissingFieldKey[] = [];
    if (!customerName && !flat) missingFields.push('customerName');
    if (paymentAmount === undefined || paymentAmount <= 0) missingFields.push('amount');

    const who = customerName ?? flat ?? 'Customer';
    const needsClarification = missingFields.length > 0;
    const question = missingFields.includes('customerName')
      ? 'Which customer made this payment?'
      : missingFields.includes('amount')
        ? `How many rupees did ${who} pay?`
        : undefined;

    return {
      intent: 'RECORD_PAYMENT',
      confidence: needsClarification ? 0.65 : 0.96,
      source: 'local-parser',
      rawTranscript: trimmed,
      normalizedEnglishTranscript: `Record ${paymentAmount ? `₹${paymentAmount} ` : ''}${method} payment from ${who}`,
      phoneticFixes,
      spokenReply: needsClarification
        ? question!
        : `Recorded ${paymentAmount} rupees ${method} payment from ${who}.`,
      needsClarification,
      clarificationQuestion: question,
      missingFields,
      data: {
        customerName: customerName ?? (flat ? `${flat} Resident` : undefined),
        flat,
        apartment,
        items: [],
        amount: paymentAmount,
        paymentMethod: method,
        isPartialPayment:
          matchedCustomer && paymentAmount !== undefined
            ? paymentAmount < matchedCustomer.balance
            : false,
      },
    };
  }

  if (intent === 'MARK_COMPLETE') {
    const targetOrderStatus: OrderStatus = /\bready\b/i.test(lower) ? 'ready' : 'delivered';
    const who = customerName ?? flat ?? 'Customer';
    const missingFields: MissingFieldKey[] = !customerName && !flat ? ['customerName'] : [];
    const needsClarification = missingFields.length > 0;

    return {
      intent: 'MARK_COMPLETE',
      confidence: needsClarification ? 0.55 : 0.95,
      source: 'local-parser',
      rawTranscript: trimmed,
      normalizedEnglishTranscript: `Mark ${who} order as ${targetOrderStatus}`,
      phoneticFixes,
      spokenReply: needsClarification
        ? 'Which customer order should I mark complete?'
        : `Marked ${who} order as ${targetOrderStatus}.`,
      needsClarification,
      clarificationQuestion: needsClarification
        ? 'Which customer order should I mark complete?'
        : undefined,
      missingFields,
      data: {
        customerName,
        flat,
        apartment,
        items: [],
        targetOrderStatus,
      },
    };
  }

  // CREATE_ORDER or UPDATE_ORDER
  const items = extractGarmentItems(amtRes.masked, rates);
  if (!customerName && !flat && items.length === 0 && amtRes.amount === undefined) {
    return {
      intent: 'CLARIFY',
      confidence: 0.25,
      source: 'local-parser',
      rawTranscript: trimmed,
      normalizedEnglishTranscript: cleaned,
      phoneticFixes,
      spokenReply: 'Please repeat with customer name, garments, and amount.',
      needsClarification: true,
      clarificationQuestion: 'Please repeat with customer name, garments, and amount.',
      missingFields: ['customerName', 'items', 'amount'],
      data: { items: [] },
    };
  }

  const missingFields: MissingFieldKey[] = [];
  if (!customerName && !flat) missingFields.push('customerName');
  if (items.length === 0 && amtRes.amount === undefined) missingFields.push('items');

  const rateEstimate = items.reduce((s, i) => s + i.subtotal, 0);
  const resolvedAmount = amtRes.amount ?? (rateEstimate > 0 ? rateEstimate : undefined);
  if (amtRes.amount === undefined) {
    missingFields.push('amount');
  }
  if (!schedRes.dueTimeLabel && intent === 'CREATE_ORDER') {
    missingFields.push('dueTimeLabel');
  }

  const dueDate = schedRes.dueDate ?? 'tomorrow';
  const dueTimeLabel = schedRes.dueTimeLabel ?? 'Tomorrow, 6:00 PM';
  const markPaidNow =
    /\b(?:cash\s+paid|upi\s+paid|paid\s+now)\b/i.test(lower) &&
    !/\b(?:pending|udhar|baaki)\b/i.test(lower);
  const paymentMethod: PaymentMethod | undefined = markPaidNow
    ? /\bupi\b/i.test(lower)
      ? 'UPI'
      : 'Cash'
    : undefined;

  const who = customerName ?? (flat ? `${flat} Resident` : 'Customer');
  const itemsLabel =
    items.length > 0
      ? items.map((i) => `${i.quantity} × ${i.name} (${i.service})`).join(', ')
      : 'Order Update';

  const needsClarification =
    missingFields.includes('customerName') || missingFields.includes('amount');
  let clarificationQuestion: string | undefined;
  if (missingFields.includes('customerName')) {
    clarificationQuestion = 'Which customer or flat is this order for?';
  } else if (missingFields.includes('amount')) {
    clarificationQuestion = resolvedAmount
      ? `Confirm amount for ${who}: tap ₹${resolvedAmount} or enter total.`
      : `What is the rupee amount for ${who}'s order?`;
  }

  const spokenReply =
    intent === 'UPDATE_ORDER'
      ? `Updated ${who}${flat ? `, ${flat}` : ''}: ${itemsLabel}${resolvedAmount ? `, ${amountMode === 'override' ? 'total' : 'added'} ${resolvedAmount} rupees` : ''}.`
      : `Saved. ${who}${flat ? `, ${flat}` : ''}, ${resolvedAmount ?? 0} rupees ${markPaidNow ? 'paid' : 'pending'}.`;

  return {
    intent,
    confidence: missingFields.length === 0 ? 0.98 : 0.84,
    source: 'local-parser',
    rawTranscript: trimmed,
    normalizedEnglishTranscript: `${intent === 'UPDATE_ORDER' ? 'Update' : 'Order'}: ${who}${flat ? ` (${flat})` : ''} • ${itemsLabel}${resolvedAmount ? ` • ₹${resolvedAmount}` : ''}`,
    phoneticFixes,
    spokenReply,
    needsClarification,
    clarificationQuestion,
    missingFields,
    data: {
      customerName: customerName ?? (flat ? `${flat} Resident` : undefined),
      flat: flat ?? undefined,
      apartment,
      items,
      amount: resolvedAmount,
      amountMode,
      paymentMethod,
      markPaidNow,
      dueDate,
      dueTimeLabel,
    },
  };
}

// Multi-turn stateful editor: merges a spoken follow-up edit into a currently staged Confirmation Card
export function applyMultiTurnVoiceEdit(
  staged: VoiceIntentResult,
  followUpRaw: string,
  context: {
    customers: Customer[];
    orders: Order[];
    profile?: BusinessProfile;
  }
): VoiceIntentResult | null {
  if (staged.intent !== 'CREATE_ORDER' && staged.intent !== 'UPDATE_ORDER') {
    return null;
  }

  const { cleaned, phoneticFixes } = cleanAndNormalizeSpeech(followUpRaw);
  const lower = cleaned.toLowerCase();

  // Check if this utterance is a follow-up edit to the staged card
  const isFollowUpCue =
    /\b(?:actually|also|added|add|extra|plus|make\s+it|change|instead|set\s+to|deliver|today|tomorrow|aur\s+jodo|pannunga|sethukonga)\b/i.test(
      lower
    );
  if (!isFollowUpCue) {
    return null;
  }

  const followParsed = parseLocalVoiceIntent(followUpRaw, context);

  // If the follow-up explicitly names a DIFFERENT customer, treat as a brand new command instead
  if (
    followParsed.data.customerName &&
    staged.data.customerName &&
    followParsed.data.customerName.toLowerCase() !== staged.data.customerName.toLowerCase()
  ) {
    return null;
  }

  const mergedItems = [...staged.data.items];
  for (const newItem of followParsed.data.items) {
    const existingIdx = mergedItems.findIndex(
      (i) => i.name.toLowerCase() === newItem.name.toLowerCase()
    );
    if (existingIdx !== -1) {
      const target = mergedItems[existingIdx];
      const nextQty = target.quantity + newItem.quantity;
      mergedItems[existingIdx] = {
        ...target,
        quantity: nextQty,
        subtotal: nextQty * target.unitPrice,
      };
    } else {
      mergedItems.push(newItem);
    }
  }

  const explicitAmt = extractRupeeAmount(cleaned).amount;
  const mode = detectAmountMode(lower);
  let nextAmount = staged.data.amount ?? 0;

  if (explicitAmt !== undefined) {
    nextAmount = mode === 'override' ? explicitAmt : nextAmount + explicitAmt;
  } else if (followParsed.data.items.length > 0) {
    const addedEst = followParsed.data.items.reduce((s, i) => s + i.subtotal, 0);
    nextAmount += addedEst;
  }

  const schedCheck = extractDeliverySchedule(cleaned);
  const nextDueDate = schedCheck.dueDate ?? staged.data.dueDate ?? 'tomorrow';
  const nextDueLabel = schedCheck.dueTimeLabel ?? staged.data.dueTimeLabel ?? 'Tomorrow, 6:00 PM';

  const nextMissing = staged.missingFields.filter((f) => {
    if (f === 'amount' && nextAmount > 0) return false;
    if (f === 'items' && mergedItems.length > 0) return false;
    if (f === 'dueTimeLabel' && schedCheck.dueTimeLabel) return false;
    return true;
  });

  const who = staged.data.customerName || staged.data.flat || 'Customer';
  const itemsText = mergedItems.map((i) => `${i.quantity} × ${i.name}`).join(', ');
  const combinedFixes = Array.from(new Set([...staged.phoneticFixes, ...phoneticFixes]));

  return {
    ...staged,
    confidence: 0.98,
    rawTranscript: `${staged.rawTranscript} → “${followUpRaw.trim()}”`,
    normalizedEnglishTranscript: `Edited Order: ${who} • ${itemsText} • ₹${nextAmount} • ${nextDueLabel}`,
    phoneticFixes: combinedFixes,
    needsClarification: nextMissing.includes('customerName') || nextMissing.includes('amount'),
    clarificationQuestion: undefined,
    missingFields: nextMissing,
    isMultiTurnUpdate: true,
    spokenReply: `Updated. ${who}${staged.data.flat ? `, ${staged.data.flat}` : ''}: ${itemsText}, ${nextAmount} rupees ${staged.data.markPaidNow ? 'paid' : 'pending'}.`,
    data: {
      ...staged.data,
      items: mergedItems,
      amount: nextAmount,
      amountMode: mode,
      dueDate: nextDueDate,
      dueTimeLabel: nextDueLabel,
    },
  };
}

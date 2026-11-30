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

interface NativeScriptRule {
  pattern: RegExp;
  replacement: string;
  fixLabel?: string;
}

/**
 * High-priority native Indic script phrase & domain lexicon normalizer
 * Covers Tamil (ta-IN), Hindi (hi-IN), Telugu (te-IN), Malayalam (ml-IN), and Kannada (kn-IN),
 * including agglutinated Tamil/Dravidian case suffixes (-க்கு, -வுக்கு, -கள், etc.).
 */
const NATIVE_SCRIPT_RULES: NativeScriptRule[] = [
  // 1. Multi-word Daily Briefing cues
  {
    pattern:
      /(?:இன்னைக்கு\s*வேலை|இன்றைய\s*வேலை|இன்னைக்கு\s*கணக்கு|காலை\s*ரூட்|தினசரி\s*சுருக்கம்|आज\s*का\s*काम|आज\s*की\s*डिलीवरी|आज\s*का\s*हिसाब|सुबह\s*का\s*रूट|डेली\s*ब्रीफिंग|ఈరోజు\s*పని|ఈరోజు\s*డెలివరీ|నేటి\s*పని|ഇന്നത്തെ\s*ജോലി|ഇന്നത്തെ\s*ഡെലിവറി|ಇವತ್ತಿನ\s*ಕೆಲಸ|ಇಂದಿನ\s*ಕೆಲಸ|ಇವತ್ತಿನ\s*ಡೆಲಿವರಿ)/gu,
    replacement: ' daily briefing ',
    fixLabel: 'Indic → daily briefing',
  },

  // 2. Multi-word Hisab / Balance Query cues
  {
    pattern:
      /(?:எவ்வளவு\s*பாக்கி|பாக்கி\s*எவ்வளவு|எவ்வளவு\s*தரணும்|கணக்கு\s*எவ்வளவு|कितना\s*बाकी|कितना\s*बाक़ी|बाकी\s*कितना|कितना\s*उधार|हिसाब\s*कितना|ఎంత\s*బాకీ|బాకీ\s*ఎంత|എത്ര\s*ബാക്കി|ബാക്കി\s*എത്ര|ಎಷ್ಟು\s*ಬಾಕಿ|ಬಾಕಿ\s*ಎಷ್ಟು)/gu,
    replacement: ' how much baaki ',
    fixLabel: 'Indic → balance query',
  },

  // 3. WhatsApp & Reminder cues
  {
    pattern:
      /(?:வாட்ஸ்அப்|வாட்ஸப்|व्हाट्सएप|व्हाट्सऐप|वाट्सएप|వాట్సాప్|വാട്സ്ആപ്പ്|വാട്ട്സ്ആപ്പ്|ವಾಟ್ಸಾಪ್)/gu,
    replacement: ' whatsapp ',
    fixLabel: 'Indic → WhatsApp',
  },
  {
    pattern:
      /(?:ரிமைண்டர்|ஞாபகப்படுத்து|ஞாபகம்|रिमाइंडर|याद\s*दिलाओ|రిమైండర్|గుర్తు\s*చేయి|റിമൈൻഡർ|ഓർമ്മിപ്പിക്കുക|ರಿಮೈಂಡರ್|ನೆನಪಿಸು)/gu,
    replacement: ' send reminder ',
    fixLabel: 'Indic → reminder',
  },

  // 4. Seeded Customer Names + agglutinated dative/genitive suffixes
  {
    pattern:
      /(?:லட்சுமி(?:க்கு|யோட|யின்)?|லக்ஷ்மி(?:க்கு|யோட|யின்)?|लक्ष्मी|లక్ష్మి(?:కి|కు|ది)?|ലക്ഷ്മി(?:ക്ക്|യുടെ)?|ಲಕ್ಷ್ಮಿ(?:ಗೆ|ಯ)?)/gu,
    replacement: ' Lakshmi ',
    fixLabel: 'Indic → Lakshmi',
  },
  {
    pattern:
      /(?:சுரேஷ்(?:க்கு|உக்கு)?|சுரேஷுக்கு|सुरेश|సురేష్(?:కి|కు)?|സുരേഷ്|സുരേഷിന്|ಸುರೇಶ್(?:ಗೆ)?)/gu,
    replacement: ' Suresh ',
    fixLabel: 'Indic → Suresh',
  },
  {
    pattern:
      /(?:அனிதா(?:வுக்கு|க்கு|வோட)?|अनीता|अनिता|అనితా?(?:కి|కు)?|അനിത(?:യ്ക്ക്|യുടെ)?|ಅನಿತಾ?(?:ಗೆ)?)/gu,
    replacement: ' Anitha ',
    fixLabel: 'Indic → Anitha',
  },
  {
    pattern:
      /(?:ரமேஷ்(?:க்கு|உக்கு)?|ரமேஷுக்கு|रमेश|రమేష్(?:కి|కు)?|രമേശ്|രമേശിന്|ರಮೇಶ್(?:ಗೆ)?)/gu,
    replacement: ' Ramesh ',
    fixLabel: 'Indic → Ramesh',
  },
  {
    pattern:
      /(?:ராஜேஷ்(?:க்கு|உக்கு)?|ராஜேஷுக்கு|राजेश|రాజేష్(?:కి|కు)?|രാജേഷ്|രാജേഷിന്|ರಾಜೇಶ್(?:ಗೆ)?)/gu,
    replacement: ' Rajesh ',
    fixLabel: 'Indic → Rajesh',
  },
  {
    pattern:
      /(?:சுந்தரம்|சுந்தரத்துக்கு|सुंदरम|సుందరం|സുന്ദരം|ಸುಂದರಂ)/gu,
    replacement: ' Sundaram ',
    fixLabel: 'Indic → Sundaram',
  },

  // 5. Titles, Honorifics & Unit Prefixes
  {
    pattern: /(?:அம்மா(?:வுக்கு|க்கு)?|अम्मा|అమ్మ(?:కు|కి)?|അമ്മ(?:യ്ക്ക്)?|ಅಮ್ಮ(?:ಗೆ)?)/gu,
    replacement: ' Amma ',
  },
  {
    pattern: /(?:டாக்டர்|डॉक्टर|डॉ\.?|డాక్టర్|ഡോക്ടർ|ಡಾಕ್ಟರ್)/gu,
    replacement: ' Dr. ',
  },
  {
    pattern: /(?:டீச்சர்(?:க்கு|உக்கு)?|டீச்சருக்கு|टीचर|టీచర్(?:కి|కు)?|ടീച്ചർ|ಟೀಚರ್(?:ಗೆ)?)/gu,
    replacement: ' Teacher ',
  },
  {
    pattern: /(?:சார்|सर|సార్|സർ|ಸರ್)/gu,
    replacement: ' Sir ',
  },
  {
    pattern: /(?:வர்மா|वर्मा|వర్మ|വർമ്മ|ವರ್ಮ)/gu,
    replacement: ' Varma ',
  },
  {
    pattern: /(?:குமார்|कुमार|కుమార్|കുമാർ|ಕುಮಾರ್)/gu,
    replacement: ' Kumar ',
  },
  {
    pattern: /(?:அண்ணா|अन्ना|भैया|అన్న|ചേട്ടൻ|ಅಣ್ಣ)/gu,
    replacement: ' Brother ',
  },
  {
    pattern: /(?:அக்கா|दीदी|అక్క|ചേച്ചി|ಅಕ್ಕ)/gu,
    replacement: ' Akka ',
  },
  {
    pattern: /(?:பிளாட்|ஃப்ளாட்|फ्लैट|ఫ్లాట్|ഫ്ലാറ്റ്|ಫ್ಲ್ಯಾಟ್|ಫ್ಲಾಟ್)/gu,
    replacement: ' Flat ',
  },
  {
    pattern: /(?:வில்லா|विला|విల్లా|വില്ല|ವಿಲ್ಲಾ)/gu,
    replacement: ' Villa ',
  },

  // 6. Compound native numbers (150, 200, 250, 300, 400, 500, 100+)
  { pattern: /(?:இருநூறு|दो\s*सौ|రెండు\s*వందల|రెండు\s*వందలు|രണ്ടു\s*നൂറ്|ഇരുനൂറ്|ಎರಡು\s*ನೂರು|ಇನ್ನೂರು)/gu, replacement: ' 200 ', fixLabel: 'Indic → 200' },
  { pattern: /(?:முன்னூறு|तीन\s*सौ|మూడు\s*వందల|మూడు\s*వందలు|മുന്നൂറ്|ಮೂರು\s*ನೂರು|ಮುನ್ನೂರು)/gu, replacement: ' 300 ', fixLabel: 'Indic → 300' },
  { pattern: /(?:நானூறு|चार\s*सौ|నాలుగు\s*వందల|നാനൂറ്|ನಾಲ್ಕು\s*ನೂರು)/gu, replacement: ' 400 ', fixLabel: 'Indic → 400' },
  { pattern: /(?:ஐநூறு|पांच\s*सौ|पाँच\s*सौ|ఐదు\s*వందల|അഞ്ഞൂറ്|ಐದು\s*ನೂರು)/gu, replacement: ' 500 ', fixLabel: 'Indic → 500' },
  { pattern: /(?:डेढ़\s*सौ|நூத்தி\s*ஐம்பது|நூற்றி\s*ஐம்பது|நூத்தி\s*அம்பது)/gu, replacement: ' 150 ', fixLabel: 'Indic → 150' },
  { pattern: /(?:ढाई\s*सौ|இருநூத்தி\s*ஐம்பது)/gu, replacement: ' 250 ', fixLabel: 'Indic → 250' },
  { pattern: /(?:நூத்தி|நூற்றி|நூற்று)/gu, replacement: ' 100 ' },

  // 7. Garments (plural & singular across Tamil, Hindi, Telugu, Malayalam, Kannada)
  {
    pattern:
      /(?:சட்டைகள்|சட்டை|ஷர்ட்ஸ்|ஷர்ட்|शर्ट्स|शर्ट|कमीज़|कमीज|షర్ట్స్|షర్ట్|చొక్కాలు|చొక్కా|ഷർട്ടുകൾ|ഷർട്ട്|കുപ്പായം|ಶರ್ಟ್ಸ್|ಶರ್ಟ್|ಅಂಗಿಗಳು|ಅಂಗಿ)/gu,
    replacement: ' shirts ',
    fixLabel: 'Indic → shirts',
  },
  {
    pattern:
      /(?:புடவைகள்|புடவை|சேலைகள்|சேலை|சாரி|साड़ियां|साड़ियाँ|साड़ी|साडी|చీరలు|చీర|శారీ|സാരികൾ|സാരി|ಸೀರೆಗಳು|ಸೀರೆ|ಸ್ಯಾರಿ)/gu,
    replacement: ' saree ',
    fixLabel: 'Indic → saree',
  },
  {
    pattern:
      /(?:பேண்ட்கள்|பேண்ட்|பேன்ட்|पैंट्स|पैंट|पाजामा|ప్యాంట్లు|ప్యాంట్|പാന്റുകൾ|പാന്റ്|ಪ್ಯಾಂಟ್ಸ್|ಪ್ಯಾಂಟ್)/gu,
    replacement: ' pant ',
    fixLabel: 'Indic → pant',
  },
  {
    pattern:
      /(?:சுடிதார்கள்|சுடிதார்|चूड़ीदार|सलवार|చుడీదార్|ചുരിദാർ|ಚೂಡಿದಾರ್)/gu,
    replacement: ' churidar ',
    fixLabel: 'Indic → churidar',
  },
  {
    pattern:
      /(?:குர்தாக்கள்|குர்தா|कुर्ते|कुर्ता|कुर्ती|ब्लाउज|కుర్తా|బ్లౌజ్|കുർത്ത|ಕುರ್ತಾ)/gu,
    replacement: ' kurta ',
    fixLabel: 'Indic → kurta',
  },
  {
    pattern:
      /(?:வேஷ்டிகள்|வேஷ்டி|வேட்டி|धोती|పంచె|ധോത്തി|മുണ്ട്|ಪಂಚೆ|ಧೋತಿ)/gu,
    replacement: ' veshti ',
    fixLabel: 'Indic → veshti',
  },
  {
    pattern:
      /(?:துணிகள்|துணி|कपड़े|कपडे|कपड़ा|బట్టలు|బట్ట|തുണികൾ|തുണി|വസ്ത്രങ്ങൾ|ಬಟ್ಟೆಗಳು|ಬಟ್ಟೆ)/gu,
    replacement: ' clothes ',
    fixLabel: 'Indic → clothes',
  },
  {
    pattern: /(?:கோட்|சூட்|सूट|कोट|ब्लेज़र|సూట్|സൂട്ട്|ಸೂಟ್)/gu,
    replacement: ' suit ',
    fixLabel: 'Indic → suit',
  },
  {
    pattern: /(?:திரைச்சீலை|பெட்ஷீட்|पर्दे|पर्दा|चादर|కర్టెన్|బెడ్\s*షీట్|കർട്ടൻ|ബെഡ്ഷീറ്റ്|ಪರದೆ)/gu,
    replacement: ' curtain ',
    fixLabel: 'Indic → curtain',
  },

  // 8. Services (Iron, Steam, Starch)
  {
    pattern: /(?:அயர்ன்|இஸ்திரி|தேய்க்க|प्रेस|इस्त्री|इस्तरी|ఇస్త్రీ|ఐరన్|ഇസ്തിരി|അയൺ|ಇಸ್ತ್ರಿ|ಐರನ್)/gu,
    replacement: ' iron ',
    fixLabel: 'Indic → iron',
  },
  {
    pattern: /(?:ஸ்டீம்|स्टीम|ಸ್ಟೀಮ್|സ്റ്റീം|స్టీమ్)/gu,
    replacement: ' steam ',
  },
  {
    pattern: /(?:கஞ்சி|स्टार्च|कलफ|గంజి|കഞ്ഞി|ಗಂಜಿ)/gu,
    replacement: ' starch ',
  },

  // 9. Payment Methods & Currency
  {
    pattern:
      /(?:யூபிஐ|யுபிஐ|ஜிபே|போன்பே|यूपीआई|जीपे|फोनपे|पेटीएम|యూపీఐ|జీపే|യുപിഐ|ജിപേ|ಯುಪಿಐ|ಜಿಪೇ)/gu,
    replacement: ' UPI ',
    fixLabel: 'Indic → UPI',
  },
  {
    pattern:
      /(?:கேஷ்|ரொக்கம்|कैश|नकद|नगद|క్యాష్|నగదు|ക്യാഷ്|ಕ್ಯಾಶ್|ನಗದು)/gu,
    replacement: ' Cash ',
    fixLabel: 'Indic → Cash',
  },
  {
    pattern:
      /(?:ரூபாய்க்கு|ரூபாய்|ரூபா|रुपये|रुपए|रुपया|రూపాయలు|రూపాయి|രൂപ|ರೂಪಾಯಿಗಳು|ರೂಪಾಯಿ)/gu,
    replacement: ' rupees ',
    fixLabel: 'Indic → rupees',
  },

  // 10. Pending / Query / Payment / Complete / Multi-turn action cues
  {
    pattern: /(?:பாக்கி|கடன்|बाकी|बाक़ी|उधार|बकाया|బాకీ|అప్పు|ബാക്കി|ಬಾಕಿ|ಸಾಲ)/gu,
    replacement: ' baaki ',
  },
  {
    pattern: /(?:எவ்வளவு|कितना|कितने|ఎంత|എത്ര|ಎಷ್ಟು)/gu,
    replacement: ' how much ',
  },
  {
    pattern:
      /(?:பணம்\s*கொடுத்தாங்க|பணம்\s*கொடுத்தார்|பணம்\s*வந்தது|பணம்|पेमेंट\s*किया|पेमेंट\s*मिला|पेमेंट\s*दिया|पैसे\s*दिए|भुगतान|पेमेंट|డబ్బులు\s*ఇచ్చారు|పేమెంట్|പൈസ\s*തന്നു|പേയ്മെന്റ്|ಹಣ\s*ಕೊಟ್ಟರು|ಪೇಮೆಂಟ್)/gu,
    replacement: ' payment_received ',
    fixLabel: 'Indic → payment',
  },
  {
    pattern:
      /(?:கொடுத்தாங்க|கொடுத்தார்|கொடுத்தாச்சு|செட்டில்|दे\s*दिए|दे\s*दिया|मिल\s*गए|मिल\s*गया|जमा\s*किया|दिए|दिया|ఇచ్చేశారు|ఇచ్చారు|കൊടുത്തു|തന്നു|ಕೊಟ್ಟಿದ್ದಾರೆ|ಕೊಟ್ಟರು)/gu,
    replacement: ' gave_paid ',
  },
  {
    pattern:
      /(?:டெலிவரி\s*ஆச்சு|முடிஞ்சது|முடிந்தது|डिलीवर\s*हो\s*गया|पूरा\s*हो\s*गया|हो\s*गया|డెలివరీ\s*అయింది|అయిపోయింది|ഡെലിവറി\s*കഴിഞ്ഞു|കഴിഞ്ഞു|ಡೆಲಿವರಿ\s*ಆಯಿತು|ಆಯಿತು|ಮುಗಿಯಿತು)/gu,
    replacement: ' mark delivered ',
    fixLabel: 'Indic → delivered',
  },
  {
    pattern:
      /(?:ரெடி|तैयार\s*है|तैयार|रेडी|రెడీ|തയ്യാറായി|റെഡി|ಸಿದ್ಧವಾಗಿದೆ|ರೆಡಿ)/gu,
    replacement: ' mark ready ',
    fixLabel: 'Indic → ready',
  },
  {
    pattern:
      /(?:சேர்த்துக்கோங்க|சேர்த்து|சேர்|और\s*जोड़ो|जोड़ो|जोड़|చేర్చు|ചേർക്കുക|ಸೇರಿಸಿ)/gu,
    replacement: ' added ',
  },
  {
    pattern: /(?:இன்னும்|கூட|और|ఇంకా|കൂടി|ಇನ್ನೂ)/gu,
    replacement: ' also ',
  },
  {
    pattern:
      /(?:மொத்தம்|ஆக்குங்க|ஆக்கு|மாத்து|कर\s*दो|बना\s*दो|कुल|మొత్తం|చేయి|ആക്കുക|മൊത്തം|ಮಾಡಿ|ಒಟ್ಟು)/gu,
    replacement: ' override_total ',
  },

  // 11. Delivery Time & Schedule words
  {
    pattern: /(?:நாளைக்கு|நாளை|कल|రేపు|നാളെ|ನಾಳೆ)/gu,
    replacement: ' tomorrow ',
  },
  {
    pattern: /(?:இன்னைக்கு|இன்று|आज|ఈరోజు|ഇന്ന്|ಇವತ್ತು)/gu,
    replacement: ' today ',
  },
  {
    pattern: /(?:காலையில்|காலை|सुबह|ఉదయం|രാവിലെ|ಬೆಳಿಗ್ಗೆ)/gu,
    replacement: ' morning ',
  },
  {
    pattern: /(?:மாலையில்|மாலை|சாயங்காலம்|शाम|సాయంత్రం|വൈകുന്നേരം|ಸಂಜೆ)/gu,
    replacement: ' evening ',
  },
  {
    pattern: /(?:மணிக்கு|மணி|बजे|గంటలకు|മണിക്ക്|ಗಂಟೆಗೆ)/gu,
    replacement: ' baje ',
  },
  {
    pattern: /(?:ஆர்டர்|ऑर्डर|आर्डर|ఆర్డర్|ഓർഡർ|ಆರ್ಡರ್)/gu,
    replacement: ' order ',
  },
  {
    pattern: /(?:டெலிவரி|डिलीवरी|డెలివరీ|ഡെലിവറി|ಡೆಲಿವರಿ)/gu,
    replacement: ' delivery ',
  },
];

const PHONETIC_CORRECTIONS: Array<{ pattern: RegExp; replacement: string; label: string }> = [
  { pattern: /\b(?:cyan|sayan|ion|iyan|ayyan)\b/gi, replacement: 'iron', label: "'cyan' → iron" },
  { pattern: /\b(?:shart|sharts|shut|shuts)\b/gi, replacement: 'shirts', label: "'shart' → shirts" },
  { pattern: /\b(?:sari|saris|saadi|selai)\b/gi, replacement: 'saree', label: "'sari' → saree" },
  { pattern: /\b(?:gee\s*pay|g\s*pay|gpay|phone\s*pe|phone\s*pay|paytm)\b/gi, replacement: 'UPI', label: 'Wallet → UPI' },
];

interface NumberLexeme {
  words: string[];
  value: number;
  regional: boolean;
}

// Conflict-free 6-language number table (EN, TA, HI, TE, ML, KN) — native scripts + Romanized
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

  // Regional 1..10 across Tamil, Hindi, Telugu, Malayalam, Kannada (both literary & colloquial)
  {
    words: ['oru', 'onnu', 'ondru', 'ek', 'oka', 'okati', 'ondu', 'ஒரு', 'ஒன்று', 'ஒண்ணு', 'एक', 'ఒకటి', 'ఒక', 'ഒന്ന്', 'ഒരു', 'ಒಂದು'],
    value: 1,
    regional: true,
  },
  {
    words: ['rendu', 'irandu', 'do', 'randu', 'eradu', 'இரண்டு', 'ரெண்டு', 'दो', 'రెండు', 'രണ്ട്', 'ಎರಡು'],
    value: 2,
    regional: true,
  },
  {
    words: ['moonu', 'moondru', 'teen', 'moodu', 'moonnu', 'mooru', 'மூன்று', 'மூணு', 'तीन', 'మూడు', 'മൂന്ന്', 'ಮೂರು'],
    value: 3,
    regional: true,
  },
  {
    words: ['naalu', 'naangu', 'chaar', 'char', 'naalugu', 'naalku', 'நான்கு', 'நாலு', 'चार', 'నాలుగు', 'നാല്', 'ನಾಲ್ಕು'],
    value: 4,
    regional: true,
  },
  {
    words: ['anju', 'aindhu', 'ainthu', 'paanch', 'panch', 'aidu', 'anchu', 'ஐந்து', 'அஞ்சு', 'पांच', 'पाँच', 'ఐదు', 'അഞ്ച്', 'ಐದು'],
    value: 5,
    regional: true,
  },
  {
    words: ['aaru', 'cheh', 'chhah', 'ஆறு', 'छह', 'ఆరు', 'ആറ്', 'ಆರು'],
    value: 6,
    regional: true,
  },
  {
    words: ['ezhu', 'saat', 'edu', 'ஏழு', 'सात', 'ఏడు', 'ഏഴ്', 'ಏಳು'],
    value: 7,
    regional: true,
  },
  {
    words: ['ettu', 'aath', 'enimidi', 'எட்டு', 'आठ', 'ఎనిమిది', 'എട്ട്', 'ಎಂಟು'],
    value: 8,
    regional: true,
  },
  {
    words: ['onbadhu', 'nau', 'tommidi', 'ஒன்பது', 'नौ', 'తొమ్మిది', 'ഒമ്പത്', 'ಒಂಬತ್ತು'],
    value: 9,
    regional: true,
  },
  {
    words: ['pathu', 'das', 'padi', 'hattu', 'பத்து', 'दस', 'పది', 'പത്ത്', 'ಹತ್ತು'],
    value: 10,
    regional: true,
  },
  {
    words: ['pannirandu', 'barah', 'bara', 'pannendu', 'பன்னிரண்டு', 'बारह', 'పన్నెండు', 'പന്ത്രണ്ട്', 'ಹನ್ನೆರಡು'],
    value: 12,
    regional: true,
  },
  // Teen vs Ten pairs & round tens (15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100)
  {
    words: ['pathinaindhu', 'padinaindu', 'pandra', 'pandrah', 'padinaidu', 'padihenu', 'pathinanchu', 'hadinaidu', 'பதினைந்து', 'पंद्रह', 'పదిహేను', 'പതിനഞ്ച്', 'ಹದಿನೈದು'],
    value: 15,
    regional: true,
  },
  {
    words: ['iruvadhu', 'irubathu', 'bees', 'iravai', 'irupathu', 'ippattu', 'இருபது', 'இருபத்தி', 'बीस', 'ఇరవై', 'ഇരുപത്', 'ಇಪ್ಪತ್ತು'],
    value: 20,
    regional: true,
  },
  {
    words: ['pachis', 'pachees', 'iruvathi aindhu', 'पच्चीस', 'ఇరవై ఐదు', 'ഇരുപത്തിയഞ്ച്', 'ಇಪ್ಪತ್ತೈದು'],
    value: 25,
    regional: true,
  },
  {
    words: ['muppadhu', 'tees', 'muppai', 'muppathu', 'muvattu', 'முப்பது', 'तीस', 'ముప్పై', 'മുപ്പത്', 'ಮೂವತ್ತು'],
    value: 30,
    regional: true,
  },
  {
    words: ['naarpadhu', 'nalapadhu', 'chalis', 'chaalis', 'nalabhai', 'nalpathu', 'nalavattu', 'நாற்பது', 'நாப்பது', 'चालीस', 'నలభై', 'നാൽപ്പത്', 'ನಲವತ್ತು'],
    value: 40,
    regional: true,
  },
  {
    words: ['aimbathu', 'aymbadhu', 'aymbathu', 'aimbadhu', 'aimbadu', 'ambadhu', 'ambathu', 'pachas', 'pachaas', 'pachchas', 'yabhai', 'aivattu', 'ஐம்பது', 'அம்பது', 'पचास', 'యాభై', 'അമ്പത്', 'ಐವತ್ತು'],
    value: 50,
    regional: true,
  },
  {
    words: ['saath', 'aruvadhu', 'aravai', 'arupathu', 'aravattu', 'அறுபது', 'साठ', 'అరవై', 'അറുപത്', 'ಅರವತ್ತು'],
    value: 60,
    regional: true,
  },
  {
    words: ['ezhuvadhu', 'sattar', 'debbai', 'ezhupathu', 'eppattu', 'எழுபது', 'सत्तर', 'డెబ్బై', 'എഴുപത്', 'ಎಪ್ಪತ್ತು'],
    value: 70,
    regional: true,
  },
  {
    words: ['enbadhu', 'assi', 'enabhai', 'enpathu', 'embattu', 'எண்பது', 'अस्सी', 'ఎనభై', 'എൺപത്', 'ಎಂಬತ್ತು'],
    value: 80,
    regional: true,
  },
  {
    words: ['thonnooru', 'nabbe', 'tombhai', 'thonnuru', 'tombattu', 'தொண்ணூறு', 'नब्बे', 'తొంభై', 'തൊണ്ണൂറ്', 'ತೊಂಬತ್ತು'],
    value: 90,
    regional: true,
  },
  {
    words: ['nooru', 'sau', 'vanda', 'నూరు', 'వంద', 'நூறு', 'सौ', 'നൂറ്', 'ನೂರು'],
    value: 100,
    regional: true,
  },
];

// ISCII-aligned consonant & vowel phonetic tables for transliterating unknown native customer names
const INDIC_INDEPENDENT_VOWELS: Record<number, string> = {
  0x05: 'a', 0x06: 'aa', 0x07: 'i', 0x08: 'ee', 0x09: 'u', 0x0a: 'oo',
  0x0b: 'ri', 0x0e: 'e', 0x0f: 'e', 0x10: 'ai', 0x12: 'o', 0x13: 'o', 0x14: 'au',
};

const INDIC_MATRAS: Record<number, string> = {
  0x3e: 'a', 0x3f: 'i', 0x40: 'ee', 0x41: 'u', 0x42: 'oo', 0x43: 'ri',
  0x46: 'e', 0x47: 'e', 0x48: 'ai', 0x4a: 'o', 0x4b: 'o', 0x4c: 'au',
};

const INDIC_CONSONANTS: Record<number, string> = {
  0x15: 'k', 0x16: 'kh', 0x17: 'g', 0x18: 'gh', 0x19: 'ng',
  0x1a: 'ch', 0x1b: 'chh', 0x1c: 'j', 0x1d: 'jh', 0x1e: 'ny',
  0x1f: 't', 0x20: 'th', 0x21: 'd', 0x22: 'dh', 0x23: 'n',
  0x24: 'th', 0x25: 'th', 0x26: 'd', 0x27: 'dh', 0x28: 'n', 0x29: 'n',
  0x2a: 'p', 0x2b: 'ph', 0x2c: 'b', 0x2d: 'bh', 0x2e: 'm',
  0x2f: 'y', 0x30: 'r', 0x31: 'r', 0x32: 'l', 0x33: 'l', 0x34: 'zh',
  0x35: 'v', 0x36: 'sh', 0x37: 'sh', 0x38: 's', 0x39: 'h',
};

const MALAYALAM_CHILLU: Record<number, string> = {
  0x7a: 'n', 0x7b: 'n', 0x7c: 'r', 0x7d: 'l', 0x7e: 'l', 0x7f: 'k',
};

function getIndicBlockBase(code: number): number | null {
  if (code >= 0x0900 && code <= 0x097f) return 0x0900; // Devanagari
  if (code >= 0x0b80 && code <= 0x0bff) return 0x0b80; // Tamil
  if (code >= 0x0c00 && code <= 0x0c7f) return 0x0c00; // Telugu
  if (code >= 0x0c80 && code <= 0x0cff) return 0x0c80; // Kannada
  if (code >= 0x0d00 && code <= 0x0d7f) return 0x0d00; // Malayalam
  return null;
}

/**
 * Phonetically transliterates a single Indic word (e.g. கார்த்திக் -> Karthik, प्रिया -> Priya)
 * into clean Title-Cased ASCII English so customer names never leak raw script or get dropped.
 */
export function transliterateIndicWordToEnglish(word: string): string {
  const chars = Array.from(word);
  let out = '';
  let syllableCount = 0;

  for (let i = 0; i < chars.length; i += 1) {
    const code = chars[i].codePointAt(0) ?? 0;
    const base = getIndicBlockBase(code);
    if (base === null) {
      out += chars[i];
      continue;
    }

    const offset = code - base;

    if (base === 0x0d00 && MALAYALAM_CHILLU[offset]) {
      out += MALAYALAM_CHILLU[offset];
      continue;
    }

    // Anusvara / Chandrabindu
    if (offset === 0x01 || offset === 0x02) {
      const nextCode = i + 1 < chars.length ? (chars[i + 1].codePointAt(0) ?? 0) : 0;
      const nextBase = getIndicBlockBase(nextCode);
      out += nextBase !== null ? 'n' : 'm';
      continue;
    }

    if (INDIC_INDEPENDENT_VOWELS[offset]) {
      out += INDIC_INDEPENDENT_VOWELS[offset];
      syllableCount += 1;
      continue;
    }

    const cons = INDIC_CONSONANTS[offset];
    if (cons) {
      // Avoid doubled aspirated clusters like 'thth' in Tamil gemination (த்த -> th)
      if (!out.endsWith(cons)) {
        out += cons;
      }

      const nextCode = i + 1 < chars.length ? (chars[i + 1].codePointAt(0) ?? 0) : 0;
      const nextBase = getIndicBlockBase(nextCode);
      const nextOffset = nextBase !== null ? nextCode - nextBase : -1;

      // Explicit virama / pulli / halant suppresses inherent vowel
      if (nextOffset === 0x4d) {
        i += 1;
        continue;
      }

      // Explicit dependent vowel matra
      if (nextOffset !== -1 && INDIC_MATRAS[nextOffset]) {
        out += INDIC_MATRAS[nextOffset];
        syllableCount += 1;
        i += 1;
        // Skip optional Devanagari nukta/length mark if any
        continue;
      }

      // Devanagari word-final schwa deletion (e.g. रमेश -> Ramesh, कार्तिक -> Kartik)
      const isWordEnd = i === chars.length - 1;
      if (base === 0x0900 && isWordEnd && syllableCount >= 1) {
        continue;
      }

      out += 'a';
      syllableCount += 1;
    }
  }

  const cleaned = out.replace(/[^a-zA-Z]/g, '');
  return cleaned ? titleCase(cleaned) : '';
}

const GRAMMATICAL_PARTICLES = new Set([
  'ने', 'को', 'का', 'की', 'के', 'में', 'से', 'पर', 'है', 'हैं', 'था', 'थी', 'भेजो', 'बताओ', 'करो', 'दीजिए',
  'பண்ணுங்க', 'பண்ணு', 'அனுப்பு', 'அனுப்புங்க', 'சொல்லு', 'சொல்லுங்க', 'வேலை', 'கணக்கு', 'काम',
]);

interface GarmentSpec {
  aliases: string[];
  singular: string;
  plural: string;
  rateKey: keyof StandardRateCard;
  defaultService: string;
}

const GARMENT_DICTIONARY: GarmentSpec[] = [
  {
    aliases: ['silk sarees', 'silk saree', 'sarees', 'saree', 'pudavai', 'cheera', 'seere'],
    singular: 'Saree',
    plural: 'Sarees',
    rateKey: 'saree',
    defaultService: 'Roll Press',
  },
  {
    aliases: ['cotton shirts', 'shirts', 'shirt', 'sattai', 'chokka', 'kuppayam', 'angai', 'angi'],
    singular: 'Shirt',
    plural: 'Shirts',
    rateKey: 'shirt',
    defaultService: 'Iron',
  },
  {
    aliases: ['pants', 'pant', 'trousers', 'trouser', 'jeans'],
    singular: 'Pant',
    plural: 'Pants',
    rateKey: 'pant',
    defaultService: 'Iron',
  },
  {
    aliases: ['churidars', 'churidar', 'chudidar', 'salwar'],
    singular: 'Churidar',
    plural: 'Churidars',
    rateKey: 'pant',
    defaultService: 'Iron',
  },
  {
    aliases: ['suits', 'suit', 'blazers', 'blazer', 'coats', 'coat'],
    singular: 'Suit',
    plural: 'Suits',
    rateKey: 'suit',
    defaultService: 'Steam Press',
  },
  {
    aliases: ['curtains', 'curtain', 'parda', 'bedsheets', 'bedsheet', 'bedspreads', 'chaddar'],
    singular: 'Curtain',
    plural: 'Curtains',
    rateKey: 'curtain',
    defaultService: 'Steam Press',
  },
  {
    aliases: ['veshtis', 'veshti', 'dhotis', 'dhoti', 'mundu', 'panche'],
    singular: 'Veshti',
    plural: 'Veshtis',
    rateKey: 'veshti',
    defaultService: 'Starch & Iron',
  },
  {
    aliases: ['kurtas', 'kurta', 'kurtis', 'kurti', 'blouses', 'blouse'],
    singular: 'Kurta',
    plural: 'Kurtas',
    rateKey: 'pant',
    defaultService: 'Iron',
  },
  {
    aliases: ['clothes', 'cloths', 'garments', 'kapde', 'thuni', 'battalu', 'batte'],
    singular: 'Clothes',
    plural: 'Clothes',
    rateKey: 'shirt',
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
  const cleaned = rawTranscript.trim().toLowerCase().replace(/[.!,?।]/g, '').replace(/\s+/g, ' ');
  return /^(?:save|save\s+order|confirm|confirm\s+order|yes\s+save|ok\s+save|okay\s+save|haan|haa|haan\s+save|haan\s+ji|sari|seri|sare|save\s+pannunga|save\s+karo|சரி|சேவ்|சரி\s+சேவ்|சேவ்\s+பண்ணுங்க|சேவ்\s+பண்ணு|ஆமா|हाँ|हां|सेव|हाँ\s+सेव|हां\s+सेव|सेव\s+करो|ठीक\s+है|సరే|సేవ్|సేవ్\s+చేయి|అవును|ശരി|സേവ്|സേവ്\s+ചെയ്യൂ|അതെ|ಸರಿ|ಸೇವ್|ಸೇವ್\s+ಮಾಡಿ|ಹೌದು)$/iu.test(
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

  if (
    result.intent === 'CREATE_ORDER' ||
    result.intent === 'UPDATE_ORDER' ||
    result.intent === 'RECORD_PAYMENT'
  ) {
    if (!result.data.amount || result.data.amount <= 0 || result.missingFields.includes('amount')) {
      return false;
    }
  }

  return true;
}

function collapseCompoundSpokenNumbers(input: string): string {
  let out = input;
  // "1 100 20" (एक सौ बीस) -> "120", "2 100 50" (दो सौ पचास) -> "250"
  out = out.replace(/\b([1-9])\s+100\s+([1-9]\d?)\b/g, (_, h, r) =>
    String(Number(h) * 100 + Number(r))
  );
  // "2 100" (दो सौ / இரண்டு நூறு) -> "200"
  out = out.replace(/\b([1-9])\s+100\b/g, (_, h) => String(Number(h) * 100));
  // "100 20" (सौ बीस / நூத்தி இருபது) -> "120"
  out = out.replace(/\b100\s+([1-9]\d?)\b/g, (_, r) => String(100 + Number(r)));
  // "20 5" (twenty five / இருபத்தி ஐந்து) -> "25"
  out = out.replace(/\b(20|30|40|50|60|70|80|90)\s+([1-9])\b/g, (_, t, u) =>
    String(Number(t) + Number(u))
  );
  return out;
}

export function cleanAndNormalizeSpeech(rawInput: string): {
  cleaned: string;
  phoneticFixes: string[];
} {
  const phoneticFixes: string[] = [];

  // 1. Convert native Indic numerals to ASCII digits
  let text = rawInput
    .replace(/[।]/g, ' ')
    .replace(/[०-९௦-௯౦-౯൦-൯೦-೯]/g, (ch) => SCRIPT_DIGIT_MAP[ch] ?? ch);

  // 2. Apply native Indic script phrase & domain lexicon rules
  for (const rule of NATIVE_SCRIPT_RULES) {
    if (rule.pattern.test(text)) {
      if (rule.fixLabel && !phoneticFixes.includes(rule.fixLabel)) {
        phoneticFixes.push(rule.fixLabel);
      }
      text = text.replace(rule.pattern, rule.replacement);
    }
  }

  // 3. Apply English / Tanglish / Hinglish phonetic STT corrections
  for (const rule of PHONETIC_CORRECTIONS) {
    if (rule.pattern.test(text)) {
      phoneticFixes.push(rule.label);
      text = text.replace(rule.pattern, rule.replacement);
    }
  }

  // 4. Convert 6-language number words (native + Romanized) to digits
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

  // 5. Collapse compound spoken numbers (e.g. "एक सौ बीस" -> "1 100 20" -> "120")
  text = collapseCompoundSpokenNumbers(text);

  // 6. Strip leftover native grammatical particles & phonetically transliterate any unknown Indic names
  const tokens = text.split(/\s+/).filter(Boolean);
  const normalizedTokens: string[] = [];
  for (const tok of tokens) {
    const cleanTok = tok.replace(/^[,.;:!?]+|[,.;:!?]+$/g, '');
    if (!cleanTok || GRAMMATICAL_PARTICLES.has(cleanTok)) {
      continue;
    }
    if (/[\u0900-\u097F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F]/u.test(cleanTok)) {
      const translit = transliterateIndicWordToEnglish(cleanTok);
      if (translit.length >= 2) {
        phoneticFixes.push(`'${cleanTok}' → ${translit}`);
        normalizedTokens.push(translit);
      }
    } else {
      normalizedTokens.push(tok);
    }
  }

  return { cleaned: normalizedTokens.join(' ').replace(/\s+/g, ' ').trim(), phoneticFixes };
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

const NAME_STOPWORDS = new Set([
  'add', 'added', 'also', 'new', 'mark', 'paid', 'send', 'play', 'open', 'actually', 'order',
  'deliver', 'delivery', 'flat', 'villa', 'door', 'house', 'room', 'apt', 'block', 'plot',
  'how', 'much', 'whatsapp', 'remind', 'reminder', 'update', 'today', 'tomorrow', 'morning',
  'evening', 'cash', 'upi', 'iron', 'steam', 'starch', 'shirt', 'shirts', 'saree', 'sarees',
  'pant', 'pants', 'kurta', 'kurtas', 'churidar', 'suit', 'suits', 'curtain', 'veshti',
  'dhoti', 'clothes', 'rupees', 'baaki', 'pending', 'payment_received', 'gave_paid',
  'override_total', 'daily', 'briefing', 'ne', 'ko', 'ka', 'ke', 'ki', 'ku',
]);

function extractSpokenCustomerName(
  unmaskedText: string,
  maskedText: string,
  existing?: Customer
): string | undefined {
  if (existing) return existing.name;

  const drMatch = maskedText.match(/\b(Dr\.?\s+[A-Za-z]+(?:\s+[A-Za-z]+)?)\b/i);
  if (drMatch) {
    return titleCase(drMatch[1].replace(/^dr\.?/i, 'Dr.'));
  }

  const honGroup = HONORIFIC_LIST.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const honRegex = new RegExp(`\\b([A-Za-z]{3,18})\\s+(${honGroup})\\b`, 'i');
  const match = maskedText.match(honRegex);
  if (match && !NAME_STOPWORDS.has(match[1].toLowerCase())) {
    return `${titleCase(match[1])} ${titleCase(match[2])}`;
  }

  const beforeFlat = unmaskedText.match(
    /(?:^|\bfor\s+|\bto\s+)([A-Za-z]{3,18}(?:\s+[A-Za-z]{3,18})?)(?=\s+(?:flat|villa|door|house|room|apt|\d{1,3}[A-HJ-Z]\b))/i
  );
  if (beforeFlat) {
    const nameTokens = beforeFlat[1]
      .trim()
      .split(/\s+/)
      .filter((t) => !NAME_STOPWORDS.has(t.toLowerCase()));
    if (nameTokens.length > 0) {
      return titleCase(nameTokens.join(' '));
    }
  }

  // Leading customer name before Hindi/Tanglish postposition or quantity/payment (e.g. "Priya 2 saree 80 rupees", "Karthik 100 rupees UPI paid")
  const leadingName = maskedText.match(
    /^([A-Za-z]{3,18})(?:\s+(?:ne|ko|ka|ke|ku))?\s+(?:\d{1,4}\b|whatsapp\b|send\b|how\b|mark\b|payment_received\b|paid\b)/i
  );
  if (leadingName && !NAME_STOPWORDS.has(leadingName[1].toLowerCase())) {
    return titleCase(leadingName[1]);
  }

  return undefined;
}

function detectAmountMode(lower: string): 'additive' | 'override' {
  if (
    /\b(?:make\s+it|set\s+(?:it\s+)?to|total(?:\s+is)?|change\s+(?:amount\s+|total\s+)?to|overall|override_total|kar\s+do|kardo|aakku|aakkunga|motham|kul)\b/i.test(
      lower
    )
  ) {
    return 'override';
  }
  return 'additive';
}

function hasAnyGarmentMention(lower: string): boolean {
  return GARMENT_DICTIONARY.some((spec) =>
    spec.aliases.some((alias) => new RegExp(`\\b${alias.replace(/\s+/g, '\\s+')}\\b`, 'i').test(lower))
  );
}

function classifyVoiceIntent(lower: string): VoiceIntentType {
  if (
    /\b(?:daily\s+briefing|morning\s+briefing|morning\s+route|play\s+briefing|route\s+batao|today'?s?\s+summary|aaj\s+ka\s+hisab|aaj\s+ka\s+kaam|subah\s+ka\s+route|kalai\s+route|inniku\s+velai|inniku\s+delivery)\b/iu.test(
      lower
    ) ||
    /^(?:today|today\s+delivery|today\s+orders?|today\s+route)$/i.test(lower.trim())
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
    /\b(?:how\s+much|kitna\s+baaki|kitna\s+baki|evlo\s+baaki|evalo\s+baaki|balance\s+of|owe|owes|udhar\s+kitna)\b/iu.test(
      lower
    ) ||
    (/\b(?:baaki|baki|udhar|balance)\b/i.test(lower) &&
      !/\d/.test(lower) &&
      !hasAnyGarmentMention(lower))
  ) {
    return 'QUERY_BUSINESS';
  }

  const hasPendingCue = /\b(?:pending|udhar|baaki|baki|unpaid|credit)\b/i.test(lower);
  const hasGarments = hasAnyGarmentMention(lower);
  const hasExplicitPaymentCue =
    /\b(?:paid|received|collected|settled|payment_received|payment\s+received|cash\s+received|upi\s+received|payment\s+mila|payment\s+kiya|mil\s+gaya|panam\s+kuduthanga|panam\s+koduthaanga)\b/i.test(
      lower
    );
  const hasGaveVerb =
    /\b(?:gave_paid|kuduthutaanga|koduthaanga|kuduthanga|koduthanga|koduthachu|de\s+diya|de\s+diye|diye|diya|icharu|kitti|sikthu)\b/i.test(
      lower
    );
  const hasPaymentMode = /\b(?:upi|cash|online)\b/i.test(lower);

  if (!hasPendingCue && (hasExplicitPaymentCue || (hasGaveVerb && (!hasGarments || hasPaymentMode)))) {
    return 'RECORD_PAYMENT';
  }

  if (
    /\b(?:mark\s+(?:as\s+)?(?:ready|delivered|complete|completed|done)|order\s+ready|delivered\s+to|hand\s+over|deliver\s+panniyachu|mudinjathu|mudinjadhu|pahuncha\s+diya|tayyar(?:\s+hai)?|ho\s+gaya)\b/iu.test(
      lower
    )
  ) {
    return 'MARK_COMPLETE';
  }

  // Multi-turn or existing order edits ("actually ... added a saree, make it 80", "add pannunga", "aur jodo")
  if (
    /\b(?:actually|added|also\s+add|add\s+pannunga|add\s+karo|update\s+order|change\s+delivery|change\s+amount|make\s+it\s+\d+|override_total|aur\s+jodo|sethukonga|extra|add\s+(?:\d+|a|an))\b/iu.test(
      lower
    )
  ) {
    return 'UPDATE_ORDER';
  }

  return 'CREATE_ORDER';
}

function extractRupeeAmount(text: string): { amount?: number; masked: string } {
  const working = text;

  // Match "make it 80 rupees" or "make it 80"
  const makeIt = working.match(
    /\b(?:make\s+it|set\s+(?:it\s+)?to|change\s+(?:amount\s+)?to|override_total)\s*(?:₹|\brs\.?\s*)?(\d{1,5})\s*(?:rupees?|rs\.?|inr|ruba|rooba|rupaye|rupaayalu|roopa|roopayi)?\b/iu
  );
  if (makeIt) {
    return {
      amount: Number(makeIt[1]),
      masked: working.replace(makeIt[0], ' '),
    };
  }

  const suffix = working.match(
    /\b(\d{1,5})\s*(?:rupees?|rs\.?|inr|ruba|rooba|rupaye|rupaayalu|roopa|roopayi)(?:\s+override_total)?\b/iu
  );
  if (suffix) {
    return {
      amount: Number(suffix[1]),
      masked: working.replace(suffix[0], ' '),
    };
  }

  const beforeOverride = working.match(/\b(\d{1,5})\s+override_total\b/i);
  if (beforeOverride) {
    return {
      amount: Number(beforeOverride[1]),
      masked: working.replace(beforeOverride[0], ' '),
    };
  }

  const prefix = working.match(/(?:₹|\brs\.?\s*)(\d{1,5})\b/i);
  if (prefix) {
    return {
      amount: Number(prefix[1]),
      masked: working.replace(prefix[0], ' '),
    };
  }

  const afterVerb = working.match(
    /\b(?:paid|received|collected|payment_received|amount|for)\s+(\d{1,5})\b/i
  );
  if (afterVerb) {
    return {
      amount: Number(afterVerb[1]),
      masked: working.replace(afterVerb[1], ' '),
    };
  }

  const beforePaymentWord = working.match(
    /\b(\d{1,5})\s+(?:upi|cash|paid|payment_received|gave_paid)\b/i
  );
  if (beforePaymentWord) {
    return {
      amount: Number(beforePaymentWord[1]),
      masked: working.replace(beforePaymentWord[1], ' '),
    };
  }

  return { amount: undefined, masked: working };
}

function extractDeliverySchedule(text: string): {
  dueDate?: 'today' | 'tomorrow';
  dueTimeLabel?: string;
  masked: string;
} {
  const working = text;
  const hasTomorrow = /\b(?:tomorrow|kal|naalaiku|repu|nale|naale)\b/iu.test(working);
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
  const customerName = extractSpokenCustomerName(cleaned, flatRes.masked, matchedCustomer);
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
    const targetOrderStatus: OrderStatus = /\b(?:ready|tayyar)\b/i.test(lower)
      ? 'ready'
      : 'delivered';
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

  // Check if this utterance is an explicit follow-up edit to the staged card
  const isFollowUpCue =
    /\b(?:actually|also|added|add|extra|plus|make\s+it|override_total|kar\s+do|aakku|change|instead|set\s+to|aur\s+jodo|pannunga|sethukonga)\b/i.test(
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

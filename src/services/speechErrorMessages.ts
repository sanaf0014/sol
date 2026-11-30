import { SpokenLanguageCode } from '../types/sol';
import { toUiLanguage } from './i18n';

export type SpeechFailureKind =
  | 'no-speech'
  | 'empty'
  | 'noise'
  | 'audio-capture'
  | 'network'
  | 'not-allowed'
  | 'language-not-supported'
  | 'unsupported-browser'
  | 'start-failed'
  | 'unknown';

export interface SpeechFailureInfo {
  kind: SpeechFailureKind;
  message: string;
  isEnvironmentIssue: boolean;
}

/** Maps Web Speech API error codes and empty-transcript states to accurate user messages. */
export function describeSpeechFailure(code: string, lang: SpokenLanguageCode): SpeechFailureInfo {
  const uiLang = toUiLanguage(lang);

  switch (code) {
    case 'no-speech':
      return {
        kind: 'no-speech',
        message:
          uiLang === 'ta-IN'
            ? 'குரல் கேட்கவில்லை. மைக்கைத் தட்டி அருகில் பேசவும்.'
            : uiLang === 'hi-IN'
              ? 'आवाज़ सुनाई नहीं दी। माइक दबाकर थोड़ा पास से बोलें।'
              : "Didn't hear anything. Tap the mic and speak a little closer.",
        isEnvironmentIssue: false,
      };
    case 'empty':
      return {
        kind: 'empty',
        message:
          uiLang === 'ta-IN'
            ? 'குரல் கேட்கவில்லை. மைக்கைத் தட்டி அருகில் பேசவும்.'
            : uiLang === 'hi-IN'
              ? 'आवाज़ सुनाई नहीं दी। माइक दबाकर थोड़ा पास से बोलें।'
              : "Didn't hear anything. Tap the mic and speak a little closer.",
        isEnvironmentIssue: false,
      };
    case 'noise':
      return {
        kind: 'noise',
        message:
          uiLang === 'ta-IN'
            ? 'அதிக இரைச்சல் உள்ளது, மீண்டும் சொல்லவும்.'
            : uiLang === 'hi-IN'
              ? 'बहुत शोर है, कृपया फिर से बोलें।'
              : 'Too much noise, please repeat.',
        isEnvironmentIssue: false,
      };
    case 'audio-capture':
      return {
        kind: 'audio-capture',
        message:
          uiLang === 'ta-IN'
            ? 'மைக்ரோஃபோன் கிடைக்கவில்லை. கீழே தட்டச்சு செய்யவும்.'
            : uiLang === 'hi-IN'
              ? 'माइक्रोफ़ोन नहीं मिला। अपना माइक जांचें या नीचे टाइप करें।'
              : 'No microphone detected. Check your mic, or type the command below.',
        isEnvironmentIssue: true,
      };
    case 'network':
      return {
        kind: 'network',
        message:
          uiLang === 'ta-IN'
            ? 'பேச்சு சேவை கிடைக்கவில்லை. இணையம் மற்றும் Google Chrome தேவை. கீழே தட்டச்சு செய்யவும்.'
            : uiLang === 'hi-IN'
              ? 'स्पीच सेवा उपलब्ध नहीं है। इंटरनेट और Google Chrome चाहिए। नीचे टाइप करें।'
              : 'Speech service unreachable. Live voice needs internet and Google Chrome (desktop/Android). Type the command below instead.',
        isEnvironmentIssue: true,
      };
    case 'not-allowed':
    case 'service-not-allowed':
      return {
        kind: 'not-allowed',
        message:
          uiLang === 'ta-IN'
            ? 'மைக் அனுமதி தடுக்கப்பட்டுள்ளது. அனுமதி வழங்கவும் அல்லது கீழே தட்டச்சு செய்யவும்.'
            : uiLang === 'hi-IN'
              ? 'माइक की अनुमति ब्लॉक है। अनुमति दें या नीचे टाइप करें।'
              : 'Microphone access blocked. Allow mic permission or type the command below.',
        isEnvironmentIssue: true,
      };
    case 'language-not-supported':
      return {
        kind: 'language-not-supported',
        message:
          uiLang === 'ta-IN'
            ? `${lang} மொழியை இந்த உலாவி ஆதரிக்கவில்லை. Google Chrome பயன்படுத்தவும் அல்லது கீழே தட்டச்சு செய்யவும்.`
            : uiLang === 'hi-IN'
              ? `यह ब्राउज़र ${lang} को नहीं पहचानता। Google Chrome आज़माएं या नीचे टाइप करें।`
              : `This browser can't recognise ${lang}. Try Google Chrome or type the command below.`,
        isEnvironmentIssue: true,
      };
    case 'unsupported-browser':
      return {
        kind: 'unsupported-browser',
        message:
          uiLang === 'ta-IN'
            ? 'இந்த உலாவியில் நேரடி குரல் வசதி இல்லை. Google Chrome பயன்படுத்தவும் அல்லது கீழே தட்டச்சு செய்யவும்.'
            : uiLang === 'hi-IN'
              ? 'इस ब्राउज़र में लाइव आवाज़ उपलब्ध नहीं है। Google Chrome का उपयोग करें या नीचे टाइप करें।'
              : "Live voice isn't available in this browser. Use Google Chrome, or type a command below.",
        isEnvironmentIssue: true,
      };
    case 'start-failed':
      return {
        kind: 'start-failed',
        message:
          uiLang === 'ta-IN'
            ? 'மைக்கைத் தொடங்க முடியவில்லை. மீண்டும் தட்டவும்.'
            : uiLang === 'hi-IN'
              ? 'माइक शुरू नहीं हो सका। फिर से टैप करें।'
              : "Couldn't start the microphone. Tap the mic again.",
        isEnvironmentIssue: false,
      };
    default:
      return {
        kind: 'unknown',
        message:
          uiLang === 'ta-IN'
            ? `குரல் பிழை (${code}). மீண்டும் முயற்சிக்கவும்.`
            : uiLang === 'hi-IN'
              ? `वॉयस त्रुटि (${code})। फिर से प्रयास करें।`
              : `Voice recognition error (${code}). Tap the mic to retry.`,
        isEnvironmentIssue: false,
      };
  }
}

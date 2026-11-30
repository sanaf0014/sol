import { SpokenLanguageCode } from '../types/sol';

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
  switch (code) {
    case 'no-speech':
      return {
        kind: 'no-speech',
        message: "Didn't hear anything. Tap the mic and speak a little closer.",
        isEnvironmentIssue: false,
      };
    case 'empty':
      return {
        kind: 'empty',
        message: "Didn't hear anything. Tap the mic and speak a little closer.",
        isEnvironmentIssue: false,
      };
    case 'noise':
      return {
        kind: 'noise',
        message: 'Too much noise, please repeat.',
        isEnvironmentIssue: false,
      };
    case 'audio-capture':
      return {
        kind: 'audio-capture',
        message: 'No microphone detected. Check your mic, or type the command below.',
        isEnvironmentIssue: true,
      };
    case 'network':
      return {
        kind: 'network',
        message:
          'Speech service unreachable. Live voice needs internet and Google Chrome (desktop/Android). Type the command below instead.',
        isEnvironmentIssue: true,
      };
    case 'not-allowed':
    case 'service-not-allowed':
      return {
        kind: 'not-allowed',
        message: 'Microphone access blocked. Allow mic permission or type the command below.',
        isEnvironmentIssue: true,
      };
    case 'language-not-supported':
      return {
        kind: 'language-not-supported',
        message: `This browser can't recognise ${lang}. Try Google Chrome or type the command below.`,
        isEnvironmentIssue: true,
      };
    case 'unsupported-browser':
      return {
        kind: 'unsupported-browser',
        message:
          "Live voice isn't available in this browser. Use Google Chrome, or type a command below.",
        isEnvironmentIssue: true,
      };
    case 'start-failed':
      return {
        kind: 'start-failed',
        message: "Couldn't start the microphone. Tap the mic again.",
        isEnvironmentIssue: false,
      };
    default:
      return {
        kind: 'unknown',
        message: `Voice recognition error (${code}). Tap the mic to retry.`,
        isEnvironmentIssue: false,
      };
  }
}

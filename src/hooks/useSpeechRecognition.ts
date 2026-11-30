import { useCallback, useEffect, useRef, useState } from 'react';
import { SpokenLanguageCode } from '../types/sol';

interface SpeechRecognitionResultItem {
  isFinal: boolean;
  0: { transcript: string; confidence?: number };
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultItem>;
}

interface SpeechRecognitionErrorLike {
  error: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechCtor = new () => BrowserSpeechRecognition;

interface RecognitionCallbacks {
  onFinalTranscript: (transcript: string) => void;
  onNoiseOrEmpty: (reason: string) => void;
}

const VALID_BCP47_LOCALES = new Set<SpokenLanguageCode>([
  'en-IN',
  'ta-IN',
  'hi-IN',
  'te-IN',
  'ml-IN',
  'kn-IN',
]);

function normalizeBcp47Locale(lang: SpokenLanguageCode): SpokenLanguageCode {
  return VALID_BCP47_LOCALES.has(lang) ? lang : 'en-IN';
}

function getSpeechCtor(): SpeechCtor | undefined {
  if (typeof window === 'undefined') return undefined;
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition;
}

export function useSpeechRecognition(activeLanguage: SpokenLanguageCode = 'en-IN') {
  const normalizedActiveLang = normalizeBcp47Locale(activeLanguage);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [recognizerLocale, setRecognizerLocale] =
    useState<SpokenLanguageCode>(normalizedActiveLang);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const suppressLifecycleRef = useRef<WeakSet<BrowserSpeechRecognition>>(new WeakSet());
  const isListeningRef = useRef(false);
  const activeLangRef = useRef<SpokenLanguageCode>(normalizedActiveLang);
  const callbacksRef = useRef<RecognitionCallbacks | null>(null);

  const isSupported = Boolean(getSpeechCtor());

  const abortCurrentSession = useCallback(() => {
    const current = recognitionRef.current;
    if (!current) return;
    suppressLifecycleRef.current.add(current);
    recognitionRef.current = null;
    try {
      current.abort();
    } catch {
      // Ignore already-stopped instance
    }
  }, []);

  const stopListening = useCallback(() => {
    const current = recognitionRef.current;
    if (current) {
      suppressLifecycleRef.current.add(current);
      recognitionRef.current = null;
      try {
        current.stop();
      } catch {
        // Ignore already stopped
      }
    }
    isListeningRef.current = false;
    setIsListening(false);
  }, []);

  const bootSession = useCallback(
    (targetLang: SpokenLanguageCode, callbacks: RecognitionCallbacks) => {
      const Ctor = getSpeechCtor();
      const bcp47 = normalizeBcp47Locale(targetLang);
      setRecognizerLocale(bcp47);

      if (!Ctor) {
        isListeningRef.current = false;
        setIsListening(false);
        callbacks.onNoiseOrEmpty(
          'Live microphone capture is unavailable in this browser. Tap a Sample Voice Command chip below.'
        );
        return;
      }

      abortCurrentSession();

      const rec = new Ctor();
      recognitionRef.current = rec;
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      let heardFinal = false;
      let latestInterim = '';
      let hadError = false;

      setInterimTranscript('');
      isListeningRef.current = true;
      setIsListening(true);

      rec.onresult = (event: SpeechRecognitionEventLike) => {
        if (suppressLifecycleRef.current.has(rec)) return;
        let interim = '';
        let finalStr = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const item = event.results[i];
          const text = item?.[0]?.transcript ?? '';
          if (item.isFinal) {
            finalStr += text;
          } else {
            interim += text;
          }
        }

        if (interim.trim()) {
          latestInterim = interim.trim();
          setInterimTranscript(latestInterim);
        }

        if (finalStr.trim()) {
          heardFinal = true;
          const cleaned = finalStr.trim();
          setInterimTranscript(cleaned);
          if (cleaned.length < 2) {
            callbacks.onNoiseOrEmpty('Too much noise, please repeat.');
          } else {
            callbacks.onFinalTranscript(cleaned);
          }
        }
      };

      rec.onerror = (event: SpeechRecognitionErrorLike) => {
        if (suppressLifecycleRef.current.has(rec)) return;
        hadError = true;
        isListeningRef.current = false;
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          callbacks.onNoiseOrEmpty(
            'Microphone access blocked. Allow mic permission or tap a Sample Voice Command below.'
          );
        } else if (event.error !== 'aborted') {
          callbacks.onNoiseOrEmpty('Too much noise, please repeat.');
        }
      };

      rec.onend = () => {
        if (suppressLifecycleRef.current.has(rec)) return;
        isListeningRef.current = false;
        setIsListening(false);
        if (!heardFinal && !hadError) {
          if (latestInterim.length >= 2) {
            callbacks.onFinalTranscript(latestInterim);
          } else {
            callbacks.onNoiseOrEmpty('Too much noise, please repeat.');
          }
        }
      };

      try {
        // Explicitly set exact BCP-47 locale immediately prior to starting capture
        rec.lang = bcp47;
        rec.start();
      } catch {
        isListeningRef.current = false;
        setIsListening(false);
        callbacks.onNoiseOrEmpty('Too much noise, please repeat.');
      }
    },
    [abortCurrentSession]
  );

  // Syncrecognizer locale & seamlessly restart SpeechRecognition if user switches language mid-listen
  useEffect(() => {
    const prevLang = activeLangRef.current;
    activeLangRef.current = normalizedActiveLang;
    setRecognizerLocale(normalizedActiveLang);

    if (prevLang !== normalizedActiveLang && isListeningRef.current && callbacksRef.current) {
      bootSession(normalizedActiveLang, callbacksRef.current);
    }
  }, [normalizedActiveLang, bootSession]);

  useEffect(() => {
    return () => {
      abortCurrentSession();
    };
  }, [abortCurrentSession]);

  const startListening = useCallback(
    (language: SpokenLanguageCode, callbacks: RecognitionCallbacks) => {
      callbacksRef.current = callbacks;
      const bcp47 = normalizeBcp47Locale(language || activeLangRef.current);
      activeLangRef.current = bcp47;
      bootSession(bcp47, callbacks);
    },
    [bootSession]
  );

  return {
    isSupported,
    isListening,
    recognizerLocale,
    interimTranscript,
    setInterimTranscript,
    startListening,
    stopListening,
  };
}

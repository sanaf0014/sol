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

function getSpeechCtor(): SpeechCtor | undefined {
  if (typeof window === 'undefined') return undefined;
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition;
}

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const isSupported = Boolean(getSpeechCtor());

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore already stopped
    }
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore unmount cleanup error
      }
    };
  }, []);

  const startListening = useCallback(
    (
      language: SpokenLanguageCode,
      callbacks: {
        onFinalTranscript: (transcript: string) => void;
        onNoiseOrEmpty: (reason: string) => void;
      }
    ) => {
      const Ctor = getSpeechCtor();
      if (!Ctor) {
        callbacks.onNoiseOrEmpty(
          'Live microphone capture is unavailable in this browser. Tap a Sample Voice Command chip below.'
        );
        return;
      }

      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore
      }

      const rec = new Ctor();
      recognitionRef.current = rec;
      rec.lang = language;
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      let heardFinal = false;
      let latestInterim = '';
      let hadError = false;

      setInterimTranscript('');
      setIsListening(true);

      rec.onresult = (event: SpeechRecognitionEventLike) => {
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
        hadError = true;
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
        setIsListening(false);
        if (!heardFinal && !hadError) {
          if (latestInterim.length >= 3) {
            callbacks.onFinalTranscript(latestInterim);
          } else {
            callbacks.onNoiseOrEmpty('Too much noise, please repeat.');
          }
        }
      };

      try {
        rec.start();
      } catch {
        setIsListening(false);
        callbacks.onNoiseOrEmpty('Too much noise, please repeat.');
      }
    },
    []
  );

  return {
    isSupported,
    isListening,
    interimTranscript,
    setInterimTranscript,
    startListening,
    stopListening,
  };
}

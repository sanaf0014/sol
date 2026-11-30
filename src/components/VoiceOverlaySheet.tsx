import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Delete,
  Edit3,
  Mic,
  MicOff,
  Send,
  Volume2,
  X,
} from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { SAMPLE_VOICE_COMMANDS, SUPPORTED_LANGUAGES } from '../services/demoSeed';
import { isGeminiConfigured, parseMultilingualVoiceIntent } from '../services/geminiVoiceService';
import {
  getTranslations,
  translateDueTimeLabel,
  translateGarmentName,
  translatePaymentMethod,
} from '../services/i18n';
import {
  applyMultiTurnVoiceEdit,
  canCommitVoiceIntent,
  isSpokenConfirmPhrase,
} from '../services/localVoiceParser';
import { describeSpeechFailure, SpeechFailureInfo } from '../services/speechErrorMessages';
import {
  BusinessProfile,
  Customer,
  Order,
  OrderItem,
  SpokenLanguageCode,
  VoiceIntentResult,
} from '../types/sol';

interface VoiceOverlaySheetProps {
  isOpen: boolean;
  onClose: () => void;
  profile: BusinessProfile;
  customers: Customer[];
  orders: Order[];
  prefillCustomer?: string | null;
  onSelectLanguage: (lang: SpokenLanguageCode) => void;
  onCommitIntent: (result: VoiceIntentResult) => void;
  onSpeakEnglish: (text: string, force?: boolean) => void;
}

export const VoiceOverlaySheet: React.FC<VoiceOverlaySheetProps> = ({
  isOpen,
  onClose,
  profile,
  customers,
  orders,
  prefillCustomer,
  onSelectLanguage,
  onCommitIntent,
  onSpeakEnglish,
}) => {
  const {
    isListening,
    recognizerLocale,
    interimTranscript,
    setInterimTranscript,
    startListening,
    stopListening,
  } = useSpeechRecognition(profile.defaultLanguage);

  const [parsedResult, setParsedResult] = useState<VoiceIntentResult | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [noiseAlert, setNoiseAlert] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [showNumberPad, setShowNumberPad] = useState(false);
  const [numpadBuffer, setNumpadBuffer] = useState('');
  const [isEditingFields, setIsEditingFields] = useState(false);
  const [customTestPhrase, setCustomTestPhrase] = useState('');
  const [cardPulseKey, setCardPulseKey] = useState(0);

  const geminiReady = isGeminiConfigured();
  const t = getTranslations(profile.defaultLanguage);
  const currentLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === profile.defaultLanguage) ?? SUPPORTED_LANGUAGES[0];

  const handleProcessTranscript = useCallback(
    async (
      transcript: string,
      langOverride?: SpokenLanguageCode,
      turnMode: 'auto' | 'fresh' | 'followup' = 'auto'
    ) => {
      setNoiseAlert(null);

      if (parsedResult && turnMode === 'auto' && isSpokenConfirmPhrase(transcript)) {
        if (canCommitVoiceIntent(parsedResult)) {
          onCommitIntent(parsedResult);
          return;
        }
        onSpeakEnglish('Please complete the highlighted fields first.', true);
        return;
      }

      if (
        parsedResult &&
        turnMode !== 'fresh' &&
        (turnMode === 'followup' ||
          parsedResult.intent === 'CREATE_ORDER' ||
          parsedResult.intent === 'UPDATE_ORDER')
      ) {
        const multiEdited = applyMultiTurnVoiceEdit(parsedResult, transcript, {
          customers,
          orders,
          profile,
        });
        if (multiEdited) {
          setInterimTranscript(transcript);
          setParsedResult(multiEdited);
          setCardPulseKey((k) => k + 1);
          onSpeakEnglish(multiEdited.spokenReply, true);
          return;
        }
      }

      setIsParsing(true);
      setInterimTranscript(transcript);

      try {
        const result = await parseMultilingualVoiceIntent(
          transcript,
          langOverride ?? profile.defaultLanguage,
          { customers, orders, profile }
        );

        if (prefillCustomer && !result.data.customerName) {
          const preCust = customers.find((c) => c.name === prefillCustomer);
          if (preCust) {
            result.data.customerName = preCust.name;
            result.data.flat = preCust.flat;
            result.missingFields = result.missingFields.filter((f) => f !== 'customerName');
          }
        }

        setParsedResult(result);
        setCardPulseKey((k) => k + 1);

        if (result.needsClarification && result.clarificationQuestion) {
          setFailedAttempts((prev) => {
            const next = prev + 1;
            if (next >= 2) {
              setShowNumberPad(true);
            }
            return next;
          });
          onSpeakEnglish(result.clarificationQuestion, true);
        }
      } finally {
        setIsParsing(false);
      }
    },
    [
      parsedResult,
      customers,
      orders,
      profile,
      prefillCustomer,
      setInterimTranscript,
      onCommitIntent,
      onSpeakEnglish,
    ]
  );

  useEffect(() => {
    if (isOpen && !parsedResult && !isListening) {
      const defaultSample = prefillCustomer
        ? `${prefillCustomer} 5 shirts iron 50 rupees pending deliver tomorrow 6 PM`
        : SAMPLE_VOICE_COMMANDS[0].transcript;
      void handleProcessTranscript(defaultSample, undefined, 'fresh');
    }
    if (!isOpen) {
      stopListening();
      setNoiseAlert(null);
      setFailedAttempts(0);
      setShowNumberPad(false);
      setNumpadBuffer('');
      setIsEditingFields(false);
      setCustomTestPhrase('');
      setParsedResult(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const triggerNoiseError = useCallback(
    (info: SpeechFailureInfo) => {
      const bracketLabel =
        info.kind === 'noise'
          ? '[Unintelligible street noise]'
          : info.kind === 'no-speech' || info.kind === 'empty'
            ? '[No speech detected]'
            : '[Live voice unavailable]';

      setNoiseAlert(info.message);
      setInterimTranscript(bracketLabel);
      setParsedResult({
        intent: 'CLARIFY',
        confidence: 0,
        source: 'local-parser',
        rawTranscript: bracketLabel,
        normalizedEnglishTranscript: '',
        phoneticFixes: [],
        spokenReply: info.message,
        needsClarification: true,
        clarificationQuestion: info.message,
        missingFields: ['customerName', 'items', 'amount'],
        data: { items: [] },
      });

      if (info.isEnvironmentIssue) {
        setFailedAttempts(2);
        setShowNumberPad(true);
      } else {
        setFailedAttempts((prev) => {
          const next = prev + 1;
          if (next >= 2) {
            setShowNumberPad(true);
          }
          return next;
        });
      }

      onSpeakEnglish(info.message, true);
    },
    [onSpeakEnglish, setInterimTranscript]
  );

  const handleTapMic = () => {
    if (isListening) {
      stopListening();
      return;
    }
    setNoiseAlert(null);
    startListening(profile.defaultLanguage, {
      onFinalTranscript: (transcript) => {
        void handleProcessTranscript(transcript);
      },
      onNoiseOrEmpty: (info) => {
        triggerNoiseError(info);
      },
    });
  };

  const patchIntentData = (updater: (current: VoiceIntentResult) => VoiceIntentResult) => {
    setParsedResult((prev) => {
      if (!prev) return prev;
      const updated = updater(prev);
      if (updated.intent === 'CLARIFY' && updated.data.customerName && (updated.data.amount ?? 0) > 0) {
        updated.intent = 'CREATE_ORDER';
      }
      const who = updated.data.customerName || updated.data.flat || 'Customer';
      const amt = updated.data.amount ?? 0;
      const term = updated.data.markPaidNow ? 'paid' : 'pending';
      updated.spokenReply =
        updated.intent === 'RECORD_PAYMENT'
          ? `Recorded ${amt} rupees ${updated.data.paymentMethod ?? 'Cash'} payment from ${who}.`
          : `Saved. ${who}${updated.data.flat ? `, ${updated.data.flat}` : ''}, ${amt} rupees ${term}.`;
      return { ...updated };
    });
    setCardPulseKey((k) => k + 1);
  };

  const applyAmountValue = (amount: number) => {
    patchIntentData((curr) => ({
      ...curr,
      needsClarification: curr.missingFields.includes('customerName'),
      missingFields:
        amount > 0
          ? curr.missingFields.filter((f) => f !== 'amount')
          : curr.missingFields,
      data: {
        ...curr.data,
        amount,
      },
    }));
  };

  const applyQuickItemPill = (name: string, service: string, qty: number, unitPrice: number) => {
    patchIntentData((curr) => {
      const addedSubtotal = qty * unitPrice;
      const newItem: OrderItem = {
        id: `itm-quick-${Date.now()}`,
        name,
        service,
        quantity: qty,
        unitPrice,
        subtotal: addedSubtotal,
      };
      const nextItems = [...curr.data.items, newItem];
      const nextAmount = (curr.data.amount ?? 0) + addedSubtotal;
      return {
        ...curr,
        intent: curr.intent === 'CLARIFY' ? 'CREATE_ORDER' : curr.intent,
        missingFields: curr.missingFields.filter((f) => f !== 'items' && f !== 'amount'),
        needsClarification: curr.missingFields.includes('customerName'),
        data: {
          ...curr.data,
          items: nextItems,
          amount: nextAmount,
        },
      };
    });
  };

  const applyQuickFlatPill = (flatCode: string, defaultName: string) => {
    patchIntentData((curr) => ({
      ...curr,
      intent: curr.intent === 'CLARIFY' ? 'CREATE_ORDER' : curr.intent,
      missingFields: curr.missingFields.filter((f) => f !== 'customerName'),
      needsClarification: curr.missingFields.includes('amount'),
      data: {
        ...curr.data,
        customerName: curr.data.customerName || defaultName,
        flat: flatCode,
      },
    }));
  };

  const applyQuickTime = (dueDate: 'today' | 'tomorrow', dueTimeLabel: string) => {
    patchIntentData((curr) => ({
      ...curr,
      missingFields: curr.missingFields.filter((f) => f !== 'dueTimeLabel'),
      data: {
        ...curr.data,
        dueDate,
        dueTimeLabel,
      },
    }));
  };

  const handleNumpadDigit = (digit: string) => {
    const next = (numpadBuffer + digit).slice(0, 5);
    setNumpadBuffer(next);
    const val = Number(next);
    if (val > 0) {
      applyAmountValue(val);
    }
  };

  const handleNumpadBackspace = () => {
    const next = numpadBuffer.slice(0, -1);
    setNumpadBuffer(next);
    const val = Number(next);
    applyAmountValue(val > 0 ? val : 0);
  };

  const handleCustomTestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTestPhrase.trim()) return;
    const phrase = customTestPhrase.trim();
    setCustomTestPhrase('');
    void handleProcessTranscript(phrase);
  };

  if (!isOpen) return null;

  const missingAmount = parsedResult?.missingFields.includes('amount') ?? false;
  const missingTime = parsedResult?.missingFields.includes('dueTimeLabel') ?? false;
  const missingCustomer = parsedResult?.missingFields.includes('customerName') ?? false;
  const isCommittable = canCommitVoiceIntent(parsedResult);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sol Global Voice Sheet"
      className="fixed inset-0 z-50 flex items-end justify-center"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-[#0F2942]/35"
      />

      <div className="relative z-10 w-full max-w-[420px] max-h-[92dvh] bg-white rounded-t-2xl border-t border-x border-[#E6E4E0] flex flex-col overflow-hidden pb-safe">
        {/* Clean Sheet Header */}
        <div className="px-4 pt-2.5 pb-3 border-b border-[#E6E4E0] bg-white shrink-0">
          <div className="w-9 h-1 bg-[#E6E4E0] rounded-full mx-auto mb-2.5" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleTapMic}
                aria-label={isListening ? 'Stop microphone' : 'Start microphone'}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                  isListening
                    ? 'bg-[#0D7377] text-white'
                    : 'bg-[#E8F5F5] text-[#0D7377] hover:bg-[#0D7377] hover:text-white'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <div>
                <h2 className="text-[15px] font-semibold text-[#0F2942] leading-tight">
                  {t.voice.title}
                </h2>
                <p
                  data-testid="active-recognizer-locale"
                  className="text-[12px] text-[#64748B] mt-0.5"
                >
                  {isListening
                    ? t.voice.listeningIn(currentLang.nativeName, recognizerLocale)
                    : isParsing
                      ? t.voice.parsingIn(currentLang.nativeName, recognizerLocale)
                      : t.voice.readyIn(currentLang.nativeName, recognizerLocale)}
                  {!geminiReady ? t.voice.localMode : ''}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close voice sheet"
              className="w-8 h-8 rounded-lg bg-[#FAF9F7] border border-[#E6E4E0] flex items-center justify-center text-[#64748B] hover:text-[#0F2942]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 3 Spoken & UI Languages */}
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const active = lang.code === profile.defaultLanguage;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onSelectLanguage(lang.code)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors border ${
                    active
                      ? 'bg-[#0D7377] text-white border-[#0D7377]'
                      : 'bg-white text-[#64748B] border-[#E6E4E0] hover:text-[#0F2942]'
                  }`}
                >
                  {lang.code === 'en-IN' ? lang.englishName : `${lang.englishName} (${lang.nativeName})`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Sheet Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {/* Subtle Muted Noise Alert */}
          {noiseAlert && (
            <div
              role="alert"
              className="bg-white border border-[#E6E4E0] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#B91C1C] shrink-0" />
                <span className="text-[13px] font-medium text-[#B91C1C]">{noiseAlert}</span>
              </div>
              <button
                type="button"
                onClick={handleTapMic}
                className="px-2.5 py-1 rounded-md bg-[#FAF9F7] text-[11px] font-semibold text-[#0F2942] border border-[#E6E4E0] shrink-0"
              >
                {t.voice.retry}
              </button>
            </div>
          )}

          {/* Live Captions + Subtle Teal Waveform */}
          <div className="bg-[#FAF9F7] rounded-xl p-4 border border-[#E6E4E0] flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handleTapMic}
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0D7377] hover:underline"
              >
                <Mic className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isListening
                    ? t.voice.tapToFinish(currentLang.nativeName, recognizerLocale)
                    : t.voice.tapToSpeak(currentLang.nativeName, recognizerLocale)}
                </span>
              </button>

              <div className="flex items-center justify-center gap-1 h-4 shrink-0" aria-hidden="true">
                {[0, 120, 240, 80, 200, 150].map((delay, i) => (
                  <span
                    key={i}
                    style={{ animationDelay: `${delay}ms` }}
                    className={`w-1 bg-[#0D7377] rounded-full ${
                      isListening ? 'h-4 animate-sol-wave' : 'h-2 opacity-40'
                    }`}
                  />
                ))}
              </div>
            </div>

            <p className="font-serif italic text-[18px] leading-snug text-[#0F2942] text-center px-1">
              “{interimTranscript || parsedResult?.rawTranscript || t.voice.emptyTranscript}”
            </p>

            {parsedResult && parsedResult.phoneticFixes.length > 0 && (
              <p className="text-[11px] text-[#64748B] text-center">
                {t.voice.normalized}{' '}
                <span className="text-[#0F2942] font-medium">
                  {parsedResult.phoneticFixes.join(', ')}
                </span>
              </p>
            )}
          </div>

          {/* Uncluttered Confirmation Card */}
          {parsedResult && (
            <div
              key={cardPulseKey}
              className="bg-white rounded-xl p-4 border border-[#E6E4E0] space-y-3 animate-kpi-pulse"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  {parsedResult.isMultiTurnUpdate
                    ? t.voice.updatedConfirmation
                    : `${t.voice.confirmation} · ${parsedResult.intent.replace('_', ' ')}`}
                </span>

                <button
                  type="button"
                  onClick={() => setIsEditingFields((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FAF9F7] border border-[#E6E4E0] text-[11px] font-semibold text-[#0F2942]"
                >
                  <Edit3 className="w-3 h-3 text-[#0D7377]" />
                  <span>{isEditingFields ? t.voice.done : t.voice.edit}</span>
                </button>
              </div>

              {parsedResult.clarificationQuestion && parsedResult.missingFields.length > 0 && (
                <div className="bg-[#FFFBEB] border border-[#F59E0B]/50 rounded-lg px-3 py-2 flex items-center gap-2 text-[12px] text-[#92400E]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B45309] shrink-0" />
                  <span>{parsedResult.clarificationQuestion}</span>
                </div>
              )}

              {parsedResult.intent === 'DAILY_BRIEFING' ||
              parsedResult.intent === 'QUERY_BUSINESS' ? (
                <div className="bg-[#FAF9F7] border border-[#E6E4E0] rounded-lg p-3.5 text-[13px] text-[#0F2942]">
                  {parsedResult.spokenReply}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 pt-0.5">
                  {/* Customer */}
                  <div
                    className={`p-3 rounded-lg border ${
                      missingCustomer
                        ? 'bg-[#FFFBEB] border-[#F59E0B]/60'
                        : 'bg-[#FAF9F7] border-[#E6E4E0]'
                    }`}
                  >
                    <span className="text-[11px] text-[#64748B] block">{t.voice.customer}</span>
                    {isEditingFields ? (
                      <input
                        type="text"
                        value={parsedResult.data.customerName ?? ''}
                        onChange={(e) =>
                          patchIntentData((c) => ({
                            ...c,
                            missingFields: e.target.value.trim()
                              ? c.missingFields.filter((f) => f !== 'customerName')
                              : c.missingFields,
                            data: { ...c.data, customerName: e.target.value },
                          }))
                        }
                        placeholder={t.voice.selectCustomer}
                        className="mt-1 w-full px-2 py-1 rounded bg-white border border-[#E6E4E0] text-[12px] text-[#0F2942]"
                      />
                    ) : (
                      <span className="text-[14px] font-semibold text-[#0F2942] mt-0.5 block truncate">
                        {parsedResult.data.customerName || t.voice.selectCustomer}
                      </span>
                    )}
                    <span className="text-[11px] text-[#64748B] block truncate mt-0.5">
                      {parsedResult.data.flat || t.voice.selectFlat}
                    </span>
                  </div>

                  {/* Items */}
                  <div className="bg-[#FAF9F7] border border-[#E6E4E0] p-3 rounded-lg">
                    <span className="text-[11px] text-[#64748B] block">
                      {parsedResult.intent === 'RECORD_PAYMENT'
                        ? t.voice.method
                        : parsedResult.intent === 'SEND_REMINDER'
                          ? t.voice.action
                          : t.voice.items}
                    </span>
                    <span className="text-[13px] font-semibold text-[#0F2942] mt-0.5 line-clamp-2">
                      {parsedResult.intent === 'RECORD_PAYMENT'
                        ? t.voice.paymentLabel(
                            translatePaymentMethod(
                              parsedResult.data.paymentMethod ?? 'Cash',
                              profile.defaultLanguage
                            )
                          )
                        : parsedResult.intent === 'SEND_REMINDER'
                          ? t.voice.whatsappUpiQr
                          : parsedResult.data.items.length > 0
                            ? parsedResult.data.items
                                .map(
                                  (i) =>
                                    `${i.quantity} × ${translateGarmentName(
                                      i.name,
                                      profile.defaultLanguage
                                    )}`
                                )
                                .join(', ')
                            : t.voice.selectItemsBelow}
                    </span>
                  </div>

                  {/* Amount */}
                  <div
                    className={`p-3 rounded-lg border ${
                      missingAmount
                        ? 'bg-[#FFFBEB] border-[#F59E0B]/60'
                        : 'bg-[#FAF9F7] border-[#E6E4E0]'
                    }`}
                  >
                    <span className="text-[11px] text-[#64748B] block">
                      {missingAmount ? t.voice.confirmAmount : t.voice.amount}
                    </span>
                    {isEditingFields ? (
                      <input
                        type="number"
                        value={parsedResult.data.amount ?? ''}
                        onChange={(e) => applyAmountValue(Math.max(0, Number(e.target.value)))}
                        placeholder="₹"
                        className="mt-1 w-full px-2 py-1 rounded bg-white border border-[#E6E4E0] text-[12px] text-[#0F2942] tabular-nums"
                      />
                    ) : (
                      <span className="font-serif text-[20px] tracking-tight tabular-nums text-[#0F2942] mt-0.5 block">
                        ₹{parsedResult.data.amount ?? 0}{' '}
                        <span className="font-sans text-[11px] font-medium text-[#64748B]">
                          {parsedResult.intent === 'RECORD_PAYMENT'
                            ? t.voice.received
                            : parsedResult.data.markPaidNow
                              ? t.voice.paid
                              : t.voice.due}
                        </span>
                      </span>
                    )}
                  </div>

                  {/* Ready By */}
                  <div
                    className={`p-3 rounded-lg border ${
                      missingTime
                        ? 'bg-[#FFFBEB] border-[#F59E0B]/60'
                        : 'bg-[#FAF9F7] border-[#E6E4E0]'
                    }`}
                  >
                    <span className="text-[11px] text-[#64748B] block">{t.voice.delivery}</span>
                    <span className="text-[13px] font-semibold text-[#0F2942] mt-0.5 block truncate">
                      {translateDueTimeLabel(
                        parsedResult.data.dueTimeLabel || 'Tomorrow, 6:00 PM',
                        profile.defaultLanguage
                      )}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Sample Voice Commands & Custom Test Input */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                {t.voice.trySample}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onSelectLanguage('ta-IN');
                    void handleProcessTranscript(
                      'லட்சுமி அம்மா பிளாட் 3B ஐந்து சட்டை 50 ரூபாய் அயர்ன்',
                      'ta-IN',
                      'fresh'
                    );
                  }}
                  className="text-[11px] font-medium px-2 py-0.5 rounded bg-white border border-[#E6E4E0] text-[#0D7377] hover:bg-[#E8F5F5]"
                >
                  தமிழ்
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectLanguage('hi-IN');
                    void handleProcessTranscript(
                      'लक्ष्मी अम्मा फ्लैट 3B पांच शर्ट पचास रुपये इस्त्री',
                      'hi-IN',
                      'fresh'
                    );
                  }}
                  className="text-[11px] font-medium px-2 py-0.5 rounded bg-white border border-[#E6E4E0] text-[#0D7377] hover:bg-[#E8F5F5]"
                >
                  हिंदी
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void handleProcessTranscript('Ramesh Flat 4C 3 shirts iron', undefined, 'fresh')
                  }
                  className="text-[11px] font-medium px-2 py-0.5 rounded bg-white border border-[#E6E4E0] text-[#B45309]"
                >
                  {t.voice.missingAmount}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerNoiseError(describeSpeechFailure('noise', profile.defaultLanguage))
                  }
                  className="text-[11px] font-medium px-2 py-0.5 rounded bg-white border border-[#E6E4E0] text-[#64748B] hover:text-[#0F2942]"
                >
                  {t.voice.streetNoise} ({failedAttempts}/2)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {SAMPLE_VOICE_COMMANDS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => {
                    onSelectLanguage(chip.language);
                    void handleProcessTranscript(
                      chip.transcript,
                      chip.language,
                      chip.kind === 'followup' ? 'followup' : 'fresh'
                    );
                  }}
                  className="text-left p-2.5 rounded-lg bg-white hover:bg-[#FAF9F7] border border-[#E6E4E0] transition-colors"
                >
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#0D7377]">
                    {chip.tag}
                  </span>
                  <span className="block text-[12px] font-medium text-[#0F2942] truncate mt-0.5">
                    {chip.title}
                  </span>
                </button>
              ))}
            </div>

            <form onSubmit={handleCustomTestSubmit} className="flex items-center gap-2 pt-0.5">
              <input
                type="text"
                value={customTestPhrase}
                onChange={(e) => setCustomTestPhrase(e.target.value)}
                placeholder={t.voice.customPlaceholder}
                className="flex-1 bg-white border border-[#E6E4E0] rounded-lg px-3 py-2 text-[12px] text-[#0F2942] placeholder:text-[#64748B] focus:outline-none focus:border-[#0D7377]"
              />
              <button
                type="submit"
                disabled={!customTestPhrase.trim()}
                aria-label="Test typed voice command"
                className="px-3 py-2 rounded-lg bg-white hover:bg-[#FAF9F7] disabled:opacity-40 border border-[#E6E4E0] text-[12px] font-semibold text-[#0D7377] inline-flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t.voice.run}</span>
              </button>
            </form>
          </div>

          {/* Two-Try Tap Fallback Pad */}
          <div
            className={`rounded-xl p-3.5 border flex flex-col gap-2.5 ${
              failedAttempts >= 2
                ? 'bg-[#FFFBEB] border-[#F59E0B]/50'
                : 'bg-[#FAF9F7] border-[#E6E4E0]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#0F2942]">
                {failedAttempts >= 2 ? t.voice.twoTriesReached : t.voice.quickTapFallback}
              </span>
              <span className="text-[11px] font-medium text-[#64748B]">
                {t.voice.tryOfTwo(Math.min(2, Math.max(1, failedAttempts || 1)))}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyQuickItemPill('Shirts', 'Iron', 5, profile.rates.shirt)}
                className="bg-white hover:bg-[#E8F5F5] px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-[#0F2942] border border-[#E6E4E0]"
              >
                {t.voice.quickFiveShirts}
              </button>
              <button
                type="button"
                onClick={() => applyQuickItemPill('Sarees', 'Roll Press', 2, profile.rates.saree)}
                className="bg-white hover:bg-[#E8F5F5] px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-[#0F2942] border border-[#E6E4E0]"
              >
                {t.voice.quickTwoSarees}
              </button>
              <button
                type="button"
                onClick={() => applyQuickFlatPill('Flat 3B', 'Lakshmi Amma')}
                className="bg-white hover:bg-[#E8F5F5] px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-[#0F2942] border border-[#E6E4E0]"
              >
                Flat 3B
              </button>
              <button
                type="button"
                onClick={() => applyQuickTime('today', 'Today Evening, 6:00 PM')}
                className="bg-white hover:bg-[#E8F5F5] px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-[#0F2942] border border-[#E6E4E0]"
              >
                {t.voice.quickTodayEvening}
              </button>
              <button
                type="button"
                onClick={() => applyQuickTime('tomorrow', 'Tomorrow Morning, 9:00 AM')}
                className="bg-white hover:bg-[#E8F5F5] px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-[#0F2942] border border-[#E6E4E0]"
              >
                {t.voice.quickTomorrowMorning}
              </button>
              <button
                type="button"
                onClick={() =>
                  patchIntentData((curr) => ({
                    ...curr,
                    data: { ...curr.data, markPaidNow: true, paymentMethod: 'Cash' },
                  }))
                }
                className="bg-white hover:bg-[#E8F5F5] px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-[#0D7377] border border-[#E6E4E0]"
              >
                {t.voice.cashPaid}
              </button>
              <button
                type="button"
                onClick={() =>
                  patchIntentData((curr) => ({
                    ...curr,
                    data: { ...curr.data, markPaidNow: false },
                  }))
                }
                className="bg-white hover:bg-[#E8F5F5] px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-[#0F2942] border border-[#E6E4E0]"
              >
                {t.voice.markUdhar}
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {[30, 50, 100].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setNumpadBuffer(String(val));
                    applyAmountValue(val);
                  }}
                  className={`h-9 rounded-lg tabular-nums text-[13px] font-semibold border ${
                    parsedResult?.data.amount === val
                      ? 'bg-[#E8F5F5] text-[#0D7377] border-[#0D7377]'
                      : 'bg-white text-[#0F2942] border-[#E6E4E0]'
                  }`}
                >
                  ₹{val}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowNumberPad((prev) => !prev)}
                className="h-9 rounded-lg bg-white border border-[#E6E4E0] text-[12px] font-medium text-[#64748B] hover:text-[#0F2942] flex items-center justify-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{t.voice.pad}</span>
              </button>
            </div>

            {showNumberPad && (
              <div className="pt-1 space-y-1.5">
                <div className="flex items-center justify-between bg-white border border-[#E6E4E0] rounded-lg px-3 py-1.5">
                  <span className="text-[11px] font-medium uppercase text-[#64748B]">
                    {t.voice.amount} (₹)
                  </span>
                  <span className="font-serif text-[18px] font-semibold text-[#0F2942] tabular-nums">
                    ₹{numpadBuffer || parsedResult?.data.amount || 0}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => handleNumpadDigit(d)}
                      className="h-9 rounded-lg bg-white hover:bg-[#FAF9F7] border border-[#E6E4E0] font-semibold text-[14px] tabular-nums text-[#0F2942] active:scale-95"
                    >
                      {d}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleNumpadBackspace}
                    aria-label="Backspace digit"
                    className="h-9 rounded-lg bg-white hover:bg-[#FAF9F7] border border-[#E6E4E0] flex items-center justify-center text-[#0F2942]"
                  >
                    <Delete className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {parsedResult && (
            <div className="flex items-center gap-1.5 px-1">
              <Volume2 className="w-4 h-4 text-[#64748B] shrink-0" />
              <p className="text-[12px] text-[#64748B] italic truncate">
                {t.voice.willSpeak} “{parsedResult.spokenReply}”
              </p>
            </div>
          )}
        </div>

        {/* Bottom CTA Bar */}
        <div className="px-4 py-3 border-t border-[#E6E4E0] bg-white space-y-2 shrink-0">
          <button
            type="button"
            disabled={!isCommittable}
            onClick={() => parsedResult && isCommittable && onCommitIntent(parsedResult)}
            className="w-full h-11 bg-[#0D7377] hover:bg-[#0A5C5F] disabled:bg-[#F1F0ED] disabled:text-[#64748B] text-white rounded-lg font-semibold text-[14px] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>
              {!isCommittable
                ? t.voice.completeFields
                : parsedResult?.intent === 'SEND_REMINDER'
                  ? t.voice.previewWhatsApp
                  : parsedResult?.intent === 'DAILY_BRIEFING'
                    ? t.voice.playDailyBriefing
                    : t.voice.confirmAndSave}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleTapMic}
              className="h-10 bg-white hover:bg-[#FAF9F7] border border-[#E6E4E0] text-[#0F2942] rounded-lg font-medium text-[13px] flex items-center justify-center gap-1.5 transition-colors"
            >
              <Mic className="w-4 h-4 text-[#0D7377]" />
              <span>{t.voice.respeak}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-10 bg-white hover:bg-[#FAF9F7] border border-[#E6E4E0] text-[#64748B] hover:text-[#0F2942] rounded-lg font-medium text-[13px] flex items-center justify-center transition-colors"
            >
              {t.voice.cancel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

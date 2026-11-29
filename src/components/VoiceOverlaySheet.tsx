import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  AudioWaveform,
  Check,
  CheckCircle2,
  Delete,
  Edit3,
  Info,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { SAMPLE_VOICE_COMMANDS, SUPPORTED_LANGUAGES } from '../services/demoSeed';
import { isGeminiConfigured, parseMultilingualVoiceIntent } from '../services/geminiVoiceService';
import {
  applyMultiTurnVoiceEdit,
  canCommitVoiceIntent,
  isSpokenConfirmPhrase,
} from '../services/localVoiceParser';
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
    interimTranscript,
    setInterimTranscript,
    startListening,
    stopListening,
  } = useSpeechRecognition();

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
  const currentLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === profile.defaultLanguage) ?? SUPPORTED_LANGUAGES[0];

  const handleProcessTranscript = useCallback(
    async (
      transcript: string,
      langOverride?: SpokenLanguageCode,
      forceMultiTurn = false
    ) => {
      setNoiseAlert(null);

      // Hands-free spoken "Save" / "Confirm" / "Haan" / "Sari" when a valid card is staged
      if (parsedResult && isSpokenConfirmPhrase(transcript)) {
        if (canCommitVoiceIntent(parsedResult)) {
          onCommitIntent(parsedResult);
          return;
        }
        onSpeakEnglish('Please complete the yellow highlighted fields first.', true);
        return;
      }

      // Multi-turn stateful edit on an already staged order Confirmation Card
      if (parsedResult && (forceMultiTurn || parsedResult.intent === 'CREATE_ORDER' || parsedResult.intent === 'UPDATE_ORDER')) {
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
      void handleProcessTranscript(defaultSample);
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
    (msg = 'Too much noise, please repeat.') => {
      setNoiseAlert(msg);
      setFailedAttempts((prev) => {
        const next = prev + 1;
        if (next >= 2) {
          setShowNumberPad(true);
        }
        return next;
      });
      onSpeakEnglish('Too much noise, please repeat.', true);
    },
    [onSpeakEnglish]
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
      onNoiseOrEmpty: (reason) => {
        triggerNoiseError(reason);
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
        className="fixed inset-0 bg-[#1A1C1A]/40"
      />

      <div className="relative z-10 w-full max-w-[420px] max-h-[92dvh] bg-white rounded-t-2xl border-t border-x border-[#E7E4DF] flex flex-col overflow-hidden pb-safe">
        {/* Header */}
        <div className="px-4 pt-2.5 pb-2.5 border-b border-[#E7E4DF] bg-white shrink-0">
          <div className="w-9 h-1 bg-[#E2DFD9] rounded-full mx-auto mb-2.5" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleTapMic}
                aria-label={isListening ? 'Stop microphone' : 'Start microphone'}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                  isListening
                    ? 'bg-primary text-white'
                    : 'bg-primary-fixed text-primary hover:bg-primary-fixed-dim'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <div>
                <h2 className="text-[15px] font-semibold text-on-surface leading-tight">
                  Sol Voice Sheet
                </h2>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="inline-flex items-center gap-1 bg-primary-fixed text-primary px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide">
                    <span
                      className={`w-1.5 h-1.5 rounded-full bg-primary ${
                        isListening ? 'animate-ping' : ''
                      }`}
                    />
                    {isListening ? 'Listening…' : isParsing ? 'Parsing…' : 'Ready'}
                  </span>
                  <span className="text-[12px] text-secondary">
                    · {currentLang.englishName} → English
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close voice sheet"
              className="w-8 h-8 rounded-lg bg-[#F9F8F6] border border-[#E7E4DF] flex items-center justify-center text-secondary hover:text-on-surface"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!geminiReady && (
            <div className="mt-2 px-2.5 py-1 rounded-lg bg-[#F9F8F6] border border-[#E7E4DF] flex items-center gap-1.5 text-[11px] text-secondary">
              <Info className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>Gemini API key not set — running in Local Voice Mode</span>
            </div>
          )}

          {/* 6 Spoken Input Languages */}
          <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const active = lang.code === profile.defaultLanguage;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onSelectLanguage(lang.code)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors border ${
                    active
                      ? 'bg-on-surface text-white border-on-surface'
                      : 'bg-[#F9F8F6] text-secondary border-[#E7E4DF] hover:text-on-surface'
                  }`}
                >
                  {lang.englishName} ({lang.nativeName})
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Sheet Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {noiseAlert && (
            <div
              role="alert"
              className="bg-error-container border border-error/25 rounded-xl p-3 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-error shrink-0" />
                <span className="text-[13px] font-semibold text-on-error-container">
                  {noiseAlert}
                </span>
              </div>
              <button
                type="button"
                onClick={handleTapMic}
                className="px-2.5 py-1 rounded-md bg-white text-[11px] font-semibold text-on-surface border border-[#E7E4DF]"
              >
                Retry
              </button>
            </div>
          )}

          {/* Live Captions + Lightweight CSS Waveform */}
          <div className="bg-[#F9F8F6] rounded-xl p-4 border border-[#E7E4DF] flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handleTapMic}
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary hover:underline"
              >
                <Mic className="w-3.5 h-3.5" />
                <span>{isListening ? 'Tap to finish speaking' : 'Tap to speak (or say “Save”)'}</span>
              </button>

              <div className="flex items-center justify-center gap-1 h-5" aria-hidden="true">
                {[0, 120, 240, 80, 200, 150].map((delay, i) => (
                  <span
                    key={i}
                    style={{ animationDelay: `${delay}ms` }}
                    className={`w-1 bg-primary rounded-full ${
                      isListening ? 'h-4 animate-sol-wave' : 'h-2 opacity-50'
                    }`}
                  />
                ))}
              </div>
            </div>

            <p className="font-serif italic text-[19px] leading-snug text-on-surface text-center px-1">
              “{interimTranscript || parsedResult?.rawTranscript || 'Tap mic or select a sample voice command…'}”
            </p>

            {parsedResult && parsedResult.phoneticFixes.length > 0 && (
              <div className="flex items-center justify-center pt-0.5">
                <div className="inline-flex items-center gap-1.5 bg-white border border-[#E7E4DF] px-2.5 py-1 rounded-md text-[11px] text-secondary">
                  <CheckCircle2 className="w-3.5 h-3.5 text-tertiary shrink-0" />
                  <span>
                    Phonetic &amp; regional fix:{' '}
                    <strong className="text-on-surface">
                      {parsedResult.phoneticFixes.join(', ')}
                    </strong>
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* English Confirmation Card */}
          {parsedResult && (
            <div
              key={cardPulseKey}
              className="bg-white rounded-xl p-4 border border-[#E7E4DF] space-y-3 animate-kpi-pulse"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
                    {parsedResult.isMultiTurnUpdate
                      ? 'Multi-Turn Updated Card'
                      : `Confirmation · ${parsedResult.intent.replace('_', ' ')}`}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsEditingFields((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F9F8F6] border border-[#E7E4DF] text-[11px] font-semibold text-on-surface"
                  >
                    <Edit3 className="w-3 h-3 text-primary" />
                    <span>{isEditingFields ? 'Done' : 'Edit'}</span>
                  </button>
                  <span className="inline-flex items-center bg-tertiary-fixed text-tertiary px-2 py-0.5 rounded text-[11px] font-semibold tabular-nums">
                    {Math.round(parsedResult.confidence * 100)}% Match
                  </span>
                </div>
              </div>

              {parsedResult.clarificationQuestion && parsedResult.missingFields.length > 0 && (
                <div className="bg-[#FEF3C7] border border-[#F59E0B] rounded-lg px-3 py-2 flex items-center gap-2 text-[12px] font-medium text-[#92400E]">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-[#B45309]" />
                  <span>{parsedResult.clarificationQuestion}</span>
                </div>
              )}

              {parsedResult.intent === 'DAILY_BRIEFING' ||
              parsedResult.intent === 'QUERY_BUSINESS' ? (
                <div className="bg-[#F9F8F6] border border-[#E7E4DF] rounded-lg p-3 text-[13px] text-on-surface">
                  {parsedResult.spokenReply}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {/* Customer */}
                  <div
                    className={`p-3 rounded-lg flex flex-col ${
                      missingCustomer
                        ? 'bg-[#FEF3C7] border border-[#F59E0B]'
                        : 'bg-[#F9F8F6] border border-[#E7E4DF]'
                    }`}
                  >
                    <span className="text-[11px] text-secondary">Customer</span>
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
                        placeholder="Customer name"
                        className="mt-1 px-2 py-1 rounded bg-white border border-[#E7E4DF] text-[12px] text-on-surface"
                      />
                    ) : (
                      <span className="text-[13px] font-semibold text-on-surface mt-0.5 truncate">
                        {parsedResult.data.customerName || 'Missing — tap Flat 3B or Edit'}
                      </span>
                    )}
                    <span className="text-[11px] text-secondary truncate mt-0.5">
                      {parsedResult.data.flat || 'Select flat'} ·{' '}
                      {parsedResult.data.apartment || 'Shanti Nilayam'}
                    </span>
                  </div>

                  {/* Items & Service */}
                  <div className="bg-[#F9F8F6] border border-[#E7E4DF] p-3 rounded-lg flex flex-col">
                    <span className="text-[11px] text-secondary">
                      {parsedResult.intent === 'RECORD_PAYMENT'
                        ? 'Payment Method'
                        : parsedResult.intent === 'SEND_REMINDER'
                          ? 'Channel'
                          : 'Items & Service'}
                    </span>
                    <span className="text-[13px] font-semibold text-on-surface mt-0.5 line-clamp-2">
                      {parsedResult.intent === 'RECORD_PAYMENT'
                        ? `${parsedResult.data.paymentMethod ?? 'Cash'} Settlement`
                        : parsedResult.intent === 'SEND_REMINDER'
                          ? 'WhatsApp + UPI QR'
                          : parsedResult.data.items.length > 0
                            ? parsedResult.data.items
                                .map((i) => `${i.quantity} × ${i.name} (${i.service})`)
                                .join(', ')
                            : 'Tap +5 Shirts or +2 Sarees'}
                    </span>
                  </div>

                  {/* Payment Term / Amount */}
                  <div
                    className={`p-3 rounded-lg flex flex-col ${
                      missingAmount
                        ? 'bg-[#FEF3C7] border border-[#F59E0B]'
                        : 'bg-[#F9F8F6] border border-[#E7E4DF]'
                    }`}
                  >
                    <span className="text-[11px] text-secondary">
                      {missingAmount ? 'Amount (Confirm ₹)' : 'Payment Term'}
                    </span>
                    {isEditingFields ? (
                      <input
                        type="number"
                        value={parsedResult.data.amount ?? ''}
                        onChange={(e) => applyAmountValue(Math.max(0, Number(e.target.value)))}
                        placeholder="₹ Amount"
                        className="mt-1 px-2 py-1 rounded bg-white border border-[#E7E4DF] text-[12px] text-on-surface tabular-nums"
                      />
                    ) : (
                      <span
                        className={`font-serif text-[18px] tracking-tight tabular-nums mt-0.5 ${
                          parsedResult.data.markPaidNow ||
                          parsedResult.intent === 'RECORD_PAYMENT'
                            ? 'text-tertiary font-semibold'
                            : 'text-primary font-semibold'
                        }`}
                      >
                        ₹{parsedResult.data.amount ?? 0}{' '}
                        <span className="font-sans text-[11px] font-medium">
                          {parsedResult.intent === 'RECORD_PAYMENT'
                            ? 'Rec’d'
                            : parsedResult.data.markPaidNow
                              ? 'Paid'
                              : 'Udhar'}
                        </span>
                      </span>
                    )}
                  </div>

                  {/* Ready By */}
                  <div
                    className={`p-3 rounded-lg flex flex-col ${
                      missingTime
                        ? 'bg-[#FEF3C7] border border-[#F59E0B]'
                        : 'bg-[#F9F8F6] border border-[#E7E4DF]'
                    }`}
                  >
                    <span className="text-[11px] text-secondary">Ready By</span>
                    <span className="text-[13px] font-semibold text-on-surface mt-0.5 truncate">
                      {parsedResult.data.dueTimeLabel || 'Tomorrow, 6:00 PM'}
                    </span>
                    <span className="text-[11px] text-secondary mt-0.5">Tap time chip below</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Bharat Street Chaos Sample Voice Chips + Custom Phrase Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                Sample Voice Flows &amp; Street Recovery
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => void handleProcessTranscript('Ramesh Flat 4C 3 shirts iron')}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40"
                >
                  Missing ₹
                </button>
                <button
                  type="button"
                  onClick={() => triggerNoiseError('Too much noise, please repeat.')}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F9F8F6] border border-[#E7E4DF] text-secondary hover:text-on-surface"
                >
                  Street Noise ({failedAttempts}/2)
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
                      chip.kind === 'followup'
                    );
                  }}
                  className="text-left p-2.5 rounded-lg bg-white hover:bg-[#F9F8F6] border border-[#E7E4DF] transition-colors"
                >
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-primary">
                    {chip.tag}
                  </span>
                  <span className="block text-[12px] font-medium text-on-surface truncate mt-0.5">
                    {chip.title}
                  </span>
                </button>
              ))}
            </div>

            {/* Compact Custom Test Phrase Bar for Desktop Judges Without Mic */}
            <form onSubmit={handleCustomTestSubmit} className="flex items-center gap-2 pt-0.5">
              <input
                type="text"
                value={customTestPhrase}
                onChange={(e) => setCustomTestPhrase(e.target.value)}
                placeholder="Or type any 6-language phrase (or 'Save') to test…"
                className="flex-1 bg-[#F9F8F6] border border-[#E7E4DF] rounded-lg px-3 py-2 text-[12px] text-on-surface placeholder:text-secondary focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                disabled={!customTestPhrase.trim()}
                aria-label="Test typed voice command"
                className="px-3 py-2 rounded-lg bg-white hover:bg-[#F9F8F6] disabled:opacity-40 border border-[#E7E4DF] text-[12px] font-semibold text-primary inline-flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Run</span>
              </button>
            </form>
          </div>

          {/* Two-Try Tap Fallback Pad (Garment Pills + Time Chips + Number Pad) */}
          <div
            className={`rounded-xl p-3.5 border flex flex-col gap-2.5 ${
              failedAttempts >= 2
                ? 'bg-[#FEF3C7]/60 border-[#F59E0B]'
                : 'bg-[#F9F8F6] border-[#E7E4DF]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <AudioWaveform className="w-4 h-4 text-secondary" />
                <span className="text-[12px] font-medium text-on-surface">
                  {failedAttempts >= 2
                    ? '2 voice tries reached — tap to complete:'
                    : 'Quick-tap fallback pad:'}
                </span>
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
                Try {Math.min(2, Math.max(1, failedAttempts || 1))} of 2
              </span>
            </div>

            {/* Stitch Garment, Flat, Time & Payment Pills */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyQuickItemPill('Shirts', 'Iron', 5, profile.rates.shirt)}
                className="bg-white hover:bg-surface-container-low px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-on-surface border border-[#E7E4DF]"
              >
                <span className="text-primary font-bold">+</span> 5 Shirts
              </button>
              <button
                type="button"
                onClick={() => applyQuickItemPill('Sarees', 'Roll Press', 2, profile.rates.saree)}
                className="bg-white hover:bg-surface-container-low px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-on-surface border border-[#E7E4DF]"
              >
                <span className="text-primary font-bold">+</span> 2 Sarees
              </button>
              <button
                type="button"
                onClick={() => applyQuickFlatPill('Flat 3B', 'Lakshmi Amma')}
                className="bg-white hover:bg-surface-container-low px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-on-surface border border-[#E7E4DF]"
              >
                Flat 3B
              </button>
              <button
                type="button"
                onClick={() => applyQuickTime('today', 'Today Evening, 6:00 PM')}
                className="bg-white hover:bg-surface-container-low px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-on-surface border border-[#E7E4DF]"
              >
                Today Evening
              </button>
              <button
                type="button"
                onClick={() => applyQuickTime('tomorrow', 'Tomorrow Morning, 9:00 AM')}
                className="bg-white hover:bg-surface-container-low px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-on-surface border border-[#E7E4DF]"
              >
                Tomorrow Morning
              </button>
              <button
                type="button"
                onClick={() =>
                  patchIntentData((curr) => ({
                    ...curr,
                    data: { ...curr.data, markPaidNow: true, paymentMethod: 'Cash' },
                  }))
                }
                className="bg-white hover:bg-surface-container-low px-2.5 py-1.5 rounded-lg text-[12px] font-semibold text-tertiary border border-[#E7E4DF]"
              >
                Cash Paid
              </button>
              <button
                type="button"
                onClick={() =>
                  patchIntentData((curr) => ({
                    ...curr,
                    data: { ...curr.data, markPaidNow: false },
                  }))
                }
                className="bg-primary-fixed text-primary px-2.5 py-1.5 rounded-lg text-[12px] font-semibold border border-primary/20"
              >
                Mark Udhar
              </button>
            </div>

            {/* Quick Rupee Presets + Keypad Toggle */}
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
                      ? 'bg-primary-fixed text-primary border-primary/40'
                      : 'bg-white text-on-surface border-[#E7E4DF]'
                  }`}
                >
                  ₹{val}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowNumberPad((prev) => !prev)}
                className="h-9 rounded-lg bg-white border border-[#E7E4DF] text-[12px] font-semibold text-secondary hover:text-on-surface flex items-center justify-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Pad</span>
              </button>
            </div>

            {showNumberPad && (
              <div className="pt-1 space-y-1.5">
                <div className="flex items-center justify-between bg-white border border-[#E7E4DF] rounded-lg px-3 py-1.5">
                  <span className="text-[11px] font-semibold uppercase text-secondary">
                    Amount (₹)
                  </span>
                  <span className="font-serif text-[18px] font-semibold text-primary tabular-nums">
                    ₹{numpadBuffer || parsedResult?.data.amount || 0}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => handleNumpadDigit(d)}
                      className="h-9 rounded-lg bg-white hover:bg-surface-container-low border border-[#E7E4DF] font-semibold text-[14px] tabular-nums text-on-surface active:scale-95"
                    >
                      {d}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleNumpadBackspace}
                    aria-label="Backspace digit"
                    className="h-9 rounded-lg bg-white hover:bg-surface-container-low border border-[#E7E4DF] flex items-center justify-center text-on-surface"
                  >
                    <Delete className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {parsedResult && (
            <div className="flex items-center gap-1.5 px-1">
              <Volume2 className="w-4 h-4 text-secondary shrink-0" />
              <p className="text-[12px] text-secondary italic truncate">
                Will speak: “{parsedResult.spokenReply}”
              </p>
            </div>
          )}
        </div>

        {/* Bottom CTA Bar (Strictly Guarded on CLARIFY / Missing Required Fields) */}
        <div className="px-4 py-3 border-t border-[#E7E4DF] bg-white space-y-2 shrink-0">
          <button
            type="button"
            disabled={!isCommittable}
            onClick={() => parsedResult && isCommittable && onCommitIntent(parsedResult)}
            className="w-full h-11 bg-primary-container hover:bg-primary disabled:bg-surface-container disabled:text-secondary text-white rounded-lg font-semibold text-[14px] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>
              {!isCommittable
                ? 'Complete Highlighted Fields to Save'
                : parsedResult?.intent === 'SEND_REMINDER'
                  ? 'Preview WhatsApp & UPI QR'
                  : parsedResult?.intent === 'DAILY_BRIEFING'
                    ? 'Play Daily Briefing'
                    : "Confirm & Save (or say 'Save')"}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleTapMic}
              className="h-10 bg-[#F9F8F6] hover:bg-surface-container-low border border-[#E7E4DF] text-on-surface rounded-lg font-semibold text-[13px] flex items-center justify-center gap-1.5 transition-colors"
            >
              <Mic className="w-4 h-4 text-primary" />
              <span>Re-speak</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-10 bg-[#F9F8F6] hover:bg-surface-container-low border border-[#E7E4DF] text-secondary hover:text-on-surface rounded-lg font-semibold text-[13px] flex items-center justify-center transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AudioWaveform,
  CheckCircle2,
  Cloud,
  QrCode,
  Sparkles,
  Store,
  User,
  X,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../services/demoSeed';
import { BusinessProfile, SpokenLanguageCode } from '../types/sol';

interface QuickSetupScreenProps {
  profile: BusinessProfile;
  onSaveAndContinue: (patch: Partial<BusinessProfile>) => void;
  onStartWithDemoData: () => void;
  onClose: () => void;
}

export const QuickSetupScreen: React.FC<QuickSetupScreenProps> = ({
  profile,
  onSaveAndContinue,
  onStartWithDemoData,
  onClose,
}) => {
  const [workerName, setWorkerName] = useState(profile.workerName);
  const [businessName, setBusinessName] = useState(profile.businessName);
  const [upiId, setUpiId] = useState(profile.upiId);
  const [language, setLanguage] = useState<SpokenLanguageCode>(profile.defaultLanguage);
  const [dailyTarget, setDailyTarget] = useState(String(profile.dailyTarget));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveAndContinue({
      workerName: workerName.trim() || 'Murugan K.',
      businessName: businessName.trim() || 'Murugan Iron Works',
      upiId: upiId.trim() || 'murugan@okaxis',
      defaultLanguage: language,
      dailyTarget: Math.max(100, Number(dailyTarget.replace(/\D/g, '')) || 1500),
      onboardingCompleted: true,
    });
    onClose();
  };

  return (
    <div className="min-h-[100dvh] bg-[#F9F8F6] flex flex-col pb-12">
      <header className="sticky top-0 z-40 pt-safe bg-[#F9F8F6]/95 backdrop-blur-sm border-b border-[#E7E4DF]">
        <div className="h-14 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Go back"
              className="min-w-[40px] min-h-[40px] -ml-2 flex items-center justify-center text-on-surface hover:text-primary"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-serif text-[20px] text-on-surface">Quick Setup</h1>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="min-w-[38px] min-h-[38px] flex items-center justify-center text-secondary hover:text-on-surface"
            >
              <X className="w-5 h-5" />
            </button>
            <span className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-white" />
            </span>
          </div>
        </div>
      </header>

      <main className="px-5 pt-4 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-[28px] text-on-surface">Sol</span>
            <span className="text-[13px] text-secondary">Voice Ledger</span>
          </div>
          <span className="text-[12px] text-secondary font-medium">v2.4</span>
        </div>

        <div className="space-y-1">
          <h2 className="font-serif text-[26px] leading-snug text-on-surface">Welcome to Sol.</h2>
          <p className="text-[14px] leading-relaxed text-secondary">
            Set up your ledger in 30 seconds. Speak naturally in your language — Sol records clean
            English checklists and Hisab balances.
          </p>
        </div>

        {/* 1-Tap Start with Demo Data Card */}
        <div className="p-5 rounded-xl bg-white border border-[#E7E4DF] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-on-surface">Instant preview mode</span>
            <span className="text-[12px] text-secondary">1-tap demo</span>
          </div>
          <p className="text-[12px] text-secondary leading-relaxed">
            Pre-populate 5 regular ironing customers, 6 orders, and 2 overdue hisab balances
            without typing.
          </p>
          <button
            type="button"
            onClick={() => {
              onStartWithDemoData();
              onClose();
            }}
            className="w-full py-2.5 px-4 rounded-lg bg-[#F9F8F6] hover:bg-surface-container-low border border-[#E7E4DF] text-primary text-[13px] font-semibold flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Start with Demo Data (Murugan Iron Works)</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-[#E7E4DF]" />
          <span className="text-[12px] text-secondary">or set up manually</span>
          <div className="flex-1 h-px bg-[#E7E4DF]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-on-surface block" htmlFor="qs-worker">
              Worker Name
            </label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 absolute left-3.5 text-secondary" />
              <input
                id="qs-worker"
                type="text"
                value={workerName}
                onChange={(e) => setWorkerName(e.target.value)}
                placeholder="e.g. Murugan K."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#E7E4DF] text-[14px] focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-on-surface block" htmlFor="qs-business">
              Business Name
            </label>
            <div className="relative flex items-center">
              <Store className="w-4 h-4 absolute left-3.5 text-secondary" />
              <input
                id="qs-business"
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Murugan Iron Works"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#E7E4DF] text-[14px] focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-on-surface block" htmlFor="qs-upi">
              UPI ID for settlements
            </label>
            <div className="relative flex items-center">
              <QrCode className="w-4 h-4 absolute left-3.5 text-secondary" />
              <input
                id="qs-upi"
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="e.g. murugan@okaxis"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#E7E4DF] text-[14px] tabular-nums focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-medium text-on-surface">Preferred spoken language</span>
              <span className="text-[11px] text-tertiary font-semibold">English UI Output</span>
            </div>
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-[#EFECE6]">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const active = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLanguage(lang.code)}
                    className={`py-2.5 px-3 rounded-lg text-[13px] font-medium flex items-center justify-between transition-all ${
                      active
                        ? 'bg-white text-primary border border-[#E7E4DF]'
                        : 'text-secondary hover:text-on-surface border border-transparent'
                    }`}
                  >
                    <span>
                      {lang.englishName} ({lang.nativeName})
                    </span>
                    {active && <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-on-surface block" htmlFor="qs-target">
              Daily cash target (₹)
            </label>
            <input
              id="qs-target"
              type="text"
              value={dailyTarget}
              onChange={(e) => setDailyTarget(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-white border border-[#E7E4DF] text-[14px] tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div className="p-4 rounded-xl bg-white border border-[#E7E4DF] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#F9F8F6] border border-[#E7E4DF] flex items-center justify-center text-primary">
                <AudioWaveform className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[13px] font-medium text-on-surface block">
                  On-device speech parser
                </span>
                <span className="text-[11px] text-secondary">
                  English, Tamil, Hindi, Telugu, Malayalam &amp; Kannada
                </span>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-tertiary px-2 py-0.5 rounded bg-tertiary-fixed">
              Active
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-lg bg-primary-container hover:bg-primary text-white text-[15px] font-semibold flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            <span>Start My Ledger</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-center gap-1.5 text-secondary text-[12px]">
            <Cloud className="w-3.5 h-3.5 text-tertiary" />
            <span>Offline-ready · Works with zero API keys</span>
          </div>
        </form>
      </main>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  X,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../services/demoSeed';
import { getTranslations } from '../services/i18n';
import { BusinessProfile, SpokenLanguageCode } from '../types/sol';

interface QuickSetupScreenProps {
  profile: BusinessProfile;
  onSelectLanguage?: (lang: SpokenLanguageCode) => void;
  onSaveAndContinue: (patch: Partial<BusinessProfile>) => void;
  onStartWithDemoData: () => void;
  onClose: () => void;
}

export const QuickSetupScreen: React.FC<QuickSetupScreenProps> = ({
  profile,
  onSelectLanguage,
  onSaveAndContinue,
  onStartWithDemoData,
  onClose,
}) => {
  const [workerName, setWorkerName] = useState(profile.workerName);
  const [businessName, setBusinessName] = useState(profile.businessName);
  const [upiId, setUpiId] = useState(profile.upiId);
  const [language, setLanguage] = useState<SpokenLanguageCode>(profile.defaultLanguage);
  const [dailyTarget, setDailyTarget] = useState(String(profile.dailyTarget));

  useEffect(() => {
    setLanguage(profile.defaultLanguage);
  }, [profile.defaultLanguage]);

  const t = getTranslations(language);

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
    <div className="min-h-[100dvh] bg-[#FAF9F7] flex flex-col pb-12">
      <header className="sticky top-0 z-40 pt-safe bg-white border-b border-[#E6E4E0]">
        <div className="h-14 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Go back"
              className="min-w-[38px] min-h-[38px] -ml-2 flex items-center justify-center text-[#0F2942] hover:text-[#0D7377]"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-serif text-[20px] text-[#0F2942]">{t.quickSetup.title}</h1>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-w-[38px] min-h-[38px] flex items-center justify-center text-[#64748B] hover:text-[#0F2942]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="px-5 pt-5 space-y-5">
        <div className="space-y-1">
          <h2 className="font-serif text-[26px] leading-snug text-[#0F2942]">{t.quickSetup.welcome}</h2>
          <p className="text-[14px] leading-relaxed text-[#64748B]">
            {t.quickSetup.subtitle}
          </p>
        </div>

        {/* 1-Tap Demo Card */}
        <div className="p-5 rounded-xl bg-white border border-[#E6E4E0] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[#0F2942]">{t.quickSetup.instantDemoData}</span>
            <span className="text-[11px] text-[#64748B]">{t.quickSetup.noLogin}</span>
          </div>
          <p className="text-[12px] text-[#64748B] leading-relaxed">
            {t.quickSetup.instantDemoDesc}
          </p>
          <button
            type="button"
            onClick={() => {
              onStartWithDemoData();
              onClose();
            }}
            className="w-full py-2.5 px-4 rounded-lg bg-[#FAF9F7] hover:bg-[#E8F5F5] border border-[#E6E4E0] text-[#0D7377] text-[13px] font-semibold transition-colors"
          >
            {t.quickSetup.startWithDemo}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-[#E6E4E0] p-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[#64748B] block" htmlFor="qs-worker">
              {t.quickSetup.workerName}
            </label>
            <input
              id="qs-worker"
              type="text"
              value={workerName}
              onChange={(e) => setWorkerName(e.target.value)}
              placeholder="e.g. Murugan K."
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E6E4E0] text-[14px] text-[#0F2942] focus:outline-none focus:border-[#0D7377]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[#64748B] block" htmlFor="qs-business">
              {t.quickSetup.businessName}
            </label>
            <input
              id="qs-business"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Murugan Iron Works"
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E6E4E0] text-[14px] text-[#0F2942] focus:outline-none focus:border-[#0D7377]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[#64748B] block" htmlFor="qs-upi">
              {t.quickSetup.upiIdForSettlements}
            </label>
            <input
              id="qs-upi"
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="e.g. murugan@okaxis"
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E6E4E0] text-[14px] text-[#0F2942] tabular-nums focus:outline-none focus:border-[#0D7377]"
            />
          </div>

          <div className="space-y-2">
            <span className="text-[12px] font-medium text-[#64748B] block">
              {t.quickSetup.appLanguage}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const active = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      setLanguage(lang.code);
                      onSelectLanguage?.(lang.code);
                    }}
                    className={`py-2.5 px-2.5 rounded-lg text-[12px] font-medium flex flex-col items-center justify-center gap-0.5 transition-all border ${
                      active
                        ? 'bg-[#E8F5F5] text-[#0D7377] border-[#0D7377]'
                        : 'bg-white text-[#0F2942] border-[#E6E4E0] hover:bg-[#FAF9F7]'
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <span>{lang.englishName}</span>
                      {active && <Check className="w-3 h-3 text-[#0D7377] shrink-0" />}
                    </span>
                    <span className="text-[11px] text-[#64748B]">{lang.nativeName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[#64748B] block" htmlFor="qs-target">
              {t.quickSetup.dailyTarget}
            </label>
            <input
              id="qs-target"
              type="text"
              value={dailyTarget}
              onChange={(e) => setDailyTarget(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E6E4E0] text-[14px] text-[#0F2942] tabular-nums focus:outline-none focus:border-[#0D7377]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 px-5 rounded-lg bg-[#0D7377] hover:bg-[#0A5C5F] text-white text-[14px] font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-all"
          >
            <span>{t.quickSetup.saveAndOpen}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </main>
    </div>
  );
};

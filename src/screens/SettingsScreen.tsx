import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Database,
  Info,
  QrCode,
  Sparkles,
  Store,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../services/demoSeed';
import { isFirebaseConfigured } from '../services/firebaseClient';
import { isGeminiConfigured } from '../services/geminiVoiceService';
import { BusinessProfile, SpokenLanguageCode } from '../types/sol';

interface SettingsScreenProps {
  profile: BusinessProfile;
  onUpdateProfile: (patch: Partial<BusinessProfile>) => void;
  onSelectLanguage: (lang: SpokenLanguageCode) => void;
  onResetDemoData: () => void;
  onClearAllData: () => void;
  onOpenQuickSetup: () => void;
  onClose: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  profile,
  onUpdateProfile,
  onSelectLanguage,
  onResetDemoData,
  onClearAllData,
  onOpenQuickSetup,
  onClose,
}) => {
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingRates, setEditingRates] = useState(false);

  const geminiReady = isGeminiConfigured();
  const firebaseReady = isFirebaseConfigured();

  return (
    <div className="min-h-[100dvh] bg-[#F9F8F6] flex flex-col pb-12">
      {/* Stack Header */}
      <header className="sticky top-0 z-40 pt-safe bg-[#F9F8F6]/95 backdrop-blur-sm border-b border-[#E7E4DF]">
        <div className="h-14 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="min-w-[40px] min-h-[40px] -ml-2 flex items-center justify-center text-on-surface hover:text-primary"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-serif text-[20px] text-on-surface">Settings</h1>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Settings"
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

      <main className="px-4 pt-4 space-y-5">
        {/* Subtle Non-Blocking Zero-Key Status Banner */}
        <div className="bg-white border border-[#E7E4DF] rounded-xl p-4 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <div className="text-[12px]">
            <p className="font-semibold text-on-surface">
              {geminiReady
                ? 'Gemini Developer API Connected'
                : 'Gemini API key not set — running in Local Voice Mode'}
            </p>
            <p className="text-secondary mt-0.5">
              Storage:{' '}
              {firebaseReady
                ? 'Firebase Cloud Firestore + localStorage sync'
                : 'Local-first localStorage (Zero-Key Offline Mode)'}
            </p>
          </div>
        </div>

        {/* Worker Profile Header Card */}
        <div className="bg-white p-4 rounded-xl border border-[#E7E4DF] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center font-serif text-[19px]">
              {profile.workerName[0] || 'M'}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-[16px] font-semibold text-on-surface">{profile.workerName}</h2>
                <BadgeCheck className="w-4 h-4 text-tertiary" />
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded bg-tertiary-fixed text-tertiary text-[10px] font-semibold uppercase mt-0.5">
                Online · Synced
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenQuickSetup}
            className="px-3 py-1.5 rounded-lg bg-[#F9F8F6] hover:bg-surface-container-low border border-[#E7E4DF] text-[12px] font-semibold text-on-surface flex items-center gap-1.5"
          >
            <QrCode className="w-4 h-4 text-primary" />
            <span>Quick Setup</span>
          </button>
        </div>

        {/* Section 1: Business Profile */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11px] font-semibold uppercase text-secondary tracking-wider">
              Business Identity
            </span>
            <button
              type="button"
              onClick={() => setEditingProfile((p) => !p)}
              className="text-[12px] font-semibold text-primary hover:underline"
            >
              {editingProfile ? 'Done' : 'Edit'}
            </button>
          </div>

          <div className="bg-white rounded-xl p-5 border border-[#E7E4DF] space-y-4">
            {editingProfile ? (
              <div className="space-y-3">
                <div>
                  <label className="text-[12px] text-secondary block mb-1">Worker Name</label>
                  <input
                    type="text"
                    value={profile.workerName}
                    onChange={(e) => onUpdateProfile({ workerName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E7E4DF] text-[14px]"
                  />
                </div>
                <div>
                  <label className="text-[12px] text-secondary block mb-1">Business Name</label>
                  <input
                    type="text"
                    value={profile.businessName}
                    onChange={(e) => onUpdateProfile({ businessName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E7E4DF] text-[14px]"
                  />
                </div>
                <div>
                  <label className="text-[12px] text-secondary block mb-1">
                    Customer UPI Settlement ID
                  </label>
                  <input
                    type="text"
                    value={profile.upiId}
                    onChange={(e) => onUpdateProfile({ upiId: e.target.value })}
                    placeholder="murugan@okaxis"
                    className="w-full px-3 py-2 rounded-lg border border-[#E7E4DF] text-[14px] tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-[12px] text-secondary block mb-1">Mobile Number</label>
                  <input
                    type="text"
                    value={profile.phone}
                    onChange={(e) => onUpdateProfile({ phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E7E4DF] text-[14px] tabular-nums"
                  />
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#F9F8F6] border border-[#E7E4DF] flex items-center justify-center text-primary shrink-0">
                    <Store className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[12px] text-secondary">Business Name</div>
                    <div className="text-[15px] font-semibold text-on-surface mt-0.5">
                      {profile.businessName}
                    </div>
                    <div className="text-[12px] text-secondary">{profile.address}</div>
                  </div>
                </div>

                <div className="h-px bg-[#E7E4DF]" />

                <div>
                  <div className="text-[12px] text-secondary">Customer UPI Settlement ID</div>
                  <div className="text-[14px] font-semibold text-on-surface tabular-nums mt-0.5">
                    {profile.upiId || 'Not set'}
                  </div>
                  <p className="text-[12px] text-secondary mt-0.5">
                    Embedded in dynamic UPI QR &amp; WhatsApp payment reminders.
                  </p>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Section 2: 6 Spoken Input Languages (Generous 2-Column Stitch Grid) */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11px] font-semibold uppercase text-secondary tracking-wider">
              Voice &amp; Natural Dialect AI
            </span>
            <span className="text-[11px] font-medium text-tertiary">6 Languages → English</span>
          </div>

          <div className="bg-white rounded-xl p-5 border border-[#E7E4DF] space-y-4">
            <div>
              <label className="text-[13px] font-semibold text-on-surface block mb-2.5">
                Primary Voice Dialect
              </label>
              <div className="grid grid-cols-2 gap-2">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const active = profile.defaultLanguage === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => onSelectLanguage(lang.code)}
                      className={`py-2.5 px-3 rounded-lg text-[13px] font-semibold flex flex-col items-center justify-center transition-colors border ${
                        active
                          ? 'bg-primary text-white border-primary'
                          : 'bg-[#F9F8F6] hover:bg-surface-container-low text-on-surface border-[#E7E4DF]'
                      }`}
                    >
                      <span>{lang.englishName}</span>
                      <span
                        className={`text-[11px] font-normal mt-0.5 ${
                          active ? 'text-white/85' : 'text-secondary'
                        }`}
                      >
                        {lang.nativeName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-[#E7E4DF]" />

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[13px] font-semibold text-on-surface">
                  Voice Confirmation Readout
                </div>
                <p className="text-[12px] text-secondary mt-0.5">
                  Speaks saved confirmations &amp; briefings aloud in Indian English (0.95x)
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={profile.voiceReadbackEnabled}
                onClick={() =>
                  onUpdateProfile({ voiceReadbackEnabled: !profile.voiceReadbackEnabled })
                }
                className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                  profile.voiceReadbackEnabled ? 'bg-primary' : 'bg-[#DFDDD8]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    profile.voiceReadbackEnabled ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Section 3: Daily Target & Unit Rate Card */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11px] font-semibold uppercase text-secondary tracking-wider">
              Targets &amp; Dhobi Rates
            </span>
            <button
              type="button"
              onClick={() => setEditingRates((prev) => !prev)}
              className="text-[12px] font-semibold text-primary hover:underline"
            >
              {editingRates ? 'Done' : 'Update Rate Card'}
            </button>
          </div>

          <div className="bg-white rounded-xl p-5 border border-[#E7E4DF] space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-secondary">Daily Ironing Earning Target</span>
              {editingRates ? (
                <input
                  type="number"
                  value={profile.dailyTarget}
                  onChange={(e) =>
                    onUpdateProfile({ dailyTarget: Math.max(100, Number(e.target.value) || 1000) })
                  }
                  className="w-28 px-2.5 py-1 rounded border border-[#E7E4DF] text-right tabular-nums text-[14px]"
                />
              ) : (
                <span className="font-serif text-[22px] tracking-tight text-on-surface tabular-nums">
                  ₹{profile.dailyTarget.toLocaleString('en-IN')}{' '}
                  <span className="font-sans text-[12px] text-secondary">/ day</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {(
                [
                  { key: 'shirt', label: 'Shirts / Tops' },
                  { key: 'pant', label: 'Pants / Kurtas' },
                  { key: 'saree', label: 'Sarees' },
                  { key: 'suit', label: 'Blazers / Suits' },
                ] as const
              ).map((item) => (
                <div
                  key={item.key}
                  className="bg-[#F9F8F6] border border-[#E7E4DF] p-3 rounded-lg flex items-center justify-between"
                >
                  <span className="text-[12px] text-on-surface">{item.label}</span>
                  {editingRates ? (
                    <input
                      type="number"
                      value={profile.rates[item.key]}
                      onChange={(e) =>
                        onUpdateProfile({
                          rates: {
                            ...profile.rates,
                            [item.key]: Math.max(1, Number(e.target.value) || 10),
                          },
                        })
                      }
                      className="w-14 px-1.5 py-0.5 rounded bg-white border border-[#E7E4DF] text-right text-[12px] tabular-nums"
                    />
                  ) : (
                    <span className="text-[13px] font-semibold tabular-nums">
                      ₹{profile.rates[item.key]}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Hackathon Evaluator Demo Sandbox */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11px] font-semibold uppercase text-secondary tracking-wider flex items-center gap-1">
              Hackathon Evaluator Sandbox <Sparkles className="w-3.5 h-3.5 text-primary" />
            </span>
          </div>

          <div className="bg-white rounded-xl p-5 border border-[#E7E4DF] space-y-3.5">
            <p className="text-[12px] text-secondary leading-relaxed">
              Restore the pre-seeded street ironing shop floor at any time: 5 regular customers, 6
              orders across Pending / Ready / Delivered, and 2 overdue hisab balances.
            </p>

            <div className="space-y-2">
              <button
                type="button"
                onClick={onResetDemoData}
                className="w-full py-2.5 px-4 bg-primary-container hover:bg-primary text-white rounded-lg text-[13px] font-semibold flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                <Database className="w-4 h-4" />
                <span>Reset Demo Data</span>
              </button>

              <button
                type="button"
                onClick={onClearAllData}
                className="w-full py-2.5 px-4 bg-[#F9F8F6] hover:bg-surface-container-low text-secondary hover:text-error border border-[#E7E4DF] rounded-lg text-[13px] font-semibold flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear All Local Data &amp; Start Fresh</span>
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

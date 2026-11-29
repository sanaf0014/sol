import React, { useState } from 'react';
import {
  ArrowLeft,
  Database,
  Trash2,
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
    <div className="min-h-[100dvh] bg-[#FAF9F7] flex flex-col pb-12">
      {/* Pure White Top Bar */}
      <header className="sticky top-0 z-40 pt-safe bg-white border-b border-[#E6E4E0]">
        <div className="h-14 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="min-w-[38px] min-h-[38px] -ml-2 flex items-center justify-center text-[#0F2942] hover:text-[#0D7377]"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-serif text-[20px] text-[#0F2942]">Settings</h1>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="min-w-[38px] min-h-[38px] flex items-center justify-center text-[#64748B] hover:text-[#0F2942]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="px-4 pt-5 space-y-5">
        {/* Subtle API Status Line */}
        <div className="bg-white border border-[#E6E4E0] rounded-xl p-4 flex items-center justify-between gap-3">
          <div className="text-[12px]">
            <p className="font-medium text-[#0F2942]">
              {geminiReady
                ? 'Gemini Developer API Connected'
                : 'Gemini API key not set — running in Local Voice Mode'}
            </p>
            <p className="text-[#64748B] mt-0.5">
              {firebaseReady ? 'Cloud Firestore + localStorage' : 'Local-first localStorage'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenQuickSetup}
            className="px-3 py-1.5 rounded-lg bg-[#FAF9F7] hover:bg-[#E8F5F5] border border-[#E6E4E0] text-[12px] font-medium text-[#0F2942] shrink-0"
          >
            Quick Setup
          </button>
        </div>

        {/* Business Profile */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11px] font-semibold uppercase text-[#64748B] tracking-wider">
              Business Profile
            </span>
            <button
              type="button"
              onClick={() => setEditingProfile((p) => !p)}
              className="text-[12px] font-semibold text-[#0D7377] hover:underline"
            >
              {editingProfile ? 'Done' : 'Edit'}
            </button>
          </div>

          <div className="bg-white rounded-xl p-5 border border-[#E6E4E0] space-y-3.5">
            {editingProfile ? (
              <div className="space-y-3">
                <div>
                  <label className="text-[12px] text-[#64748B] block mb-1">Worker Name</label>
                  <input
                    type="text"
                    value={profile.workerName}
                    onChange={(e) => onUpdateProfile({ workerName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E4E0] text-[14px] text-[#0F2942] focus:outline-none focus:border-[#0D7377]"
                  />
                </div>
                <div>
                  <label className="text-[12px] text-[#64748B] block mb-1">Business Name</label>
                  <input
                    type="text"
                    value={profile.businessName}
                    onChange={(e) => onUpdateProfile({ businessName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E4E0] text-[14px] text-[#0F2942] focus:outline-none focus:border-[#0D7377]"
                  />
                </div>
                <div>
                  <label className="text-[12px] text-[#64748B] block mb-1">UPI ID</label>
                  <input
                    type="text"
                    value={profile.upiId}
                    onChange={(e) => onUpdateProfile({ upiId: e.target.value })}
                    placeholder="murugan@okaxis"
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E4E0] text-[14px] text-[#0F2942] tabular-nums focus:outline-none focus:border-[#0D7377]"
                  />
                </div>
                <div>
                  <label className="text-[12px] text-[#64748B] block mb-1">Mobile Number</label>
                  <input
                    type="text"
                    value={profile.phone}
                    onChange={(e) => onUpdateProfile({ phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E4E0] text-[14px] text-[#0F2942] tabular-nums focus:outline-none focus:border-[#0D7377]"
                  />
                </div>
              </div>
            ) : (
              <div className="divide-y divide-[#E6E4E0]">
                <div className="pb-3">
                  <span className="text-[11px] text-[#64748B] block">Worker &amp; Shop</span>
                  <span className="text-[15px] font-semibold text-[#0F2942] block mt-0.5">
                    {profile.workerName} · {profile.businessName}
                  </span>
                </div>
                <div className="pt-3">
                  <span className="text-[11px] text-[#64748B] block">UPI Settlement ID</span>
                  <span className="text-[14px] font-medium text-[#0F2942] tabular-nums block mt-0.5">
                    {profile.upiId || 'Not set'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Voice Language & Readback */}
        <section className="space-y-2">
          <span className="text-[11px] font-semibold uppercase text-[#64748B] tracking-wider px-0.5 block">
            Voice Input Language (6 Languages → English)
          </span>

          <div className="bg-white rounded-xl p-5 border border-[#E6E4E0] space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const active = profile.defaultLanguage === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => onSelectLanguage(lang.code)}
                    className={`py-2.5 px-3 rounded-lg text-[13px] font-medium flex items-center justify-between transition-colors border ${
                      active
                        ? 'bg-[#0D7377] text-white border-[#0D7377]'
                        : 'bg-white hover:bg-[#FAF9F7] text-[#0F2942] border-[#E6E4E0]'
                    }`}
                  >
                    <span>{lang.englishName}</span>
                    <span className={`text-[11px] ${active ? 'text-white/85' : 'text-[#64748B]'}`}>
                      {lang.nativeName}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3.5 border-t border-[#E6E4E0] flex items-center justify-between gap-3">
              <div>
                <div className="text-[13px] font-medium text-[#0F2942]">
                  Spoken English Confirmation
                </div>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  Reads saved confirmations &amp; briefings aloud (0.95x)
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
                  profile.voiceReadbackEnabled ? 'bg-[#0D7377]' : 'bg-[#CBD5E1]'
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

        {/* Daily Target & Unit Rates */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11px] font-semibold uppercase text-[#64748B] tracking-wider">
              Daily Target &amp; Rate Card
            </span>
            <button
              type="button"
              onClick={() => setEditingRates((prev) => !prev)}
              className="text-[12px] font-semibold text-[#0D7377] hover:underline"
            >
              {editingRates ? 'Done' : 'Edit Rates'}
            </button>
          </div>

          <div className="bg-white rounded-xl p-5 border border-[#E6E4E0] space-y-3.5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6E4E0]">
              <span className="text-[13px] text-[#64748B]">Daily Target</span>
              {editingRates ? (
                <input
                  type="number"
                  value={profile.dailyTarget}
                  onChange={(e) =>
                    onUpdateProfile({ dailyTarget: Math.max(100, Number(e.target.value) || 1000) })
                  }
                  className="w-28 px-2.5 py-1 rounded border border-[#E6E4E0] text-right tabular-nums text-[14px] text-[#0F2942]"
                />
              ) : (
                <span className="font-serif text-[20px] tracking-tight text-[#0F2942] tabular-nums">
                  ₹{profile.dailyTarget.toLocaleString('en-IN')} / day
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { key: 'shirt', label: 'Shirts' },
                  { key: 'pant', label: 'Pants / Kurtas' },
                  { key: 'saree', label: 'Sarees' },
                  { key: 'suit', label: 'Suits' },
                ] as const
              ).map((item) => (
                <div
                  key={item.key}
                  className="bg-[#FAF9F7] border border-[#E6E4E0] px-3 py-2.5 rounded-lg flex items-center justify-between"
                >
                  <span className="text-[12px] text-[#0F2942]">{item.label}</span>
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
                      className="w-14 px-1.5 py-0.5 rounded bg-white border border-[#E6E4E0] text-right text-[12px] tabular-nums text-[#0F2942]"
                    />
                  ) : (
                    <span className="text-[13px] font-semibold text-[#0F2942] tabular-nums">
                      ₹{profile.rates[item.key]}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Demo Data Controls */}
        <section className="space-y-2">
          <span className="text-[11px] font-semibold uppercase text-[#64748B] tracking-wider px-0.5 block">
            Demo Data
          </span>

          <div className="bg-white rounded-xl p-5 border border-[#E6E4E0] space-y-2.5">
            <button
              type="button"
              onClick={onResetDemoData}
              className="w-full py-2.5 px-4 bg-[#0D7377] hover:bg-[#0A5C5F] text-white rounded-lg text-[13px] font-semibold flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              <Database className="w-4 h-4" />
              <span>Reset Demo Data</span>
            </button>

            <button
              type="button"
              onClick={onClearAllData}
              className="w-full py-2.5 px-4 bg-white hover:bg-[#FAF9F7] text-[#64748B] hover:text-[#B91C1C] border border-[#E6E4E0] rounded-lg text-[13px] font-medium flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Local Data</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

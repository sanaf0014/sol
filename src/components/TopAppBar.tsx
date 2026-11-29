import React, { useState } from 'react';
import { ChevronDown, Languages, SlidersHorizontal, User } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../services/demoSeed';
import { AppTab, SpokenLanguageCode } from '../types/sol';

interface TopAppBarProps {
  activeTab: AppTab;
  selectedLanguage: SpokenLanguageCode;
  onSelectLanguage: (lang: SpokenLanguageCode) => void;
  onOpenSettings: () => void;
  onOpenQuickSetup: () => void;
}

const TAB_LABELS: Record<AppTab, string> = {
  home: 'Home',
  orders: 'Orders',
  customers: 'Customers',
  hisab: 'Hisab',
};

export const TopAppBar: React.FC<TopAppBarProps> = ({
  activeTab,
  selectedLanguage,
  onSelectLanguage,
  onOpenSettings,
  onOpenQuickSetup,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const currentLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === selectedLanguage) ?? SUPPORTED_LANGUAGES[0];

  return (
    <header className="sticky top-0 w-full z-40 pt-safe bg-[#F9F8F6]/95 backdrop-blur-sm border-b border-[#E7E4DF]">
      <div className="h-14 px-4 flex items-center justify-between relative">
        <div className="flex items-center gap-2">
          <span className="font-serif italic text-[26px] leading-none text-primary tracking-tight">
            Sol
          </span>
          <span className="text-[11px] font-semibold uppercase text-secondary tracking-widest">
            · {TAB_LABELS[activeTab]}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-label="Select voice input language"
              className="min-h-[36px] px-2.5 py-1 flex items-center gap-1.5 bg-white hover:bg-surface-container-low border border-[#E7E4DF] rounded-lg text-on-surface transition-colors"
            >
              <Languages className="w-3.5 h-3.5 text-secondary" />
              <span className="text-[12px] font-semibold">{currentLang.englishName}</span>
              <ChevronDown className="w-3.5 h-3.5 text-secondary" />
            </button>

            {langMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setLangMenuOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 mt-1.5 w-48 z-50 bg-white border border-[#E7E4DF] rounded-xl py-1.5 shadow-[0_6px_20px_rgba(26,28,26,0.08)]">
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-secondary border-b border-[#E7E4DF]">
                    Voice Input Language
                  </div>
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const isSelected = lang.code === selectedLanguage;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          onSelectLanguage(lang.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full px-3 py-2 text-left text-[13px] flex items-center justify-between hover:bg-[#F9F8F6] transition-colors ${
                          isSelected ? 'text-primary font-semibold bg-primary-fixed/40' : 'text-on-surface'
                        }`}
                      >
                        <span>{lang.englishName}</span>
                        <span className="text-[11px] text-secondary">{lang.nativeName}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-secondary hover:text-on-surface rounded-lg transition-colors"
          >
            <SlidersHorizontal className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={onOpenQuickSetup}
            aria-label="Quick Setup & Profile"
            title="Quick Setup"
            className="min-w-[38px] min-h-[38px] flex items-center justify-center"
          >
            <span className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-white" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

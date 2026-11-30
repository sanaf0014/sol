import React, { useState } from 'react';
import { ChevronDown, Languages, SlidersHorizontal, User } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../services/demoSeed';
import { getTranslations } from '../services/i18n';
import { AppTab, SpokenLanguageCode } from '../types/sol';

interface TopAppBarProps {
  activeTab: AppTab;
  selectedLanguage: SpokenLanguageCode;
  onSelectLanguage: (lang: SpokenLanguageCode) => void;
  onOpenSettings: () => void;
  onOpenQuickSetup: () => void;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  activeTab,
  selectedLanguage,
  onSelectLanguage,
  onOpenSettings,
  onOpenQuickSetup,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const t = getTranslations(selectedLanguage);
  const currentLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === selectedLanguage) ?? SUPPORTED_LANGUAGES[0];

  const tabLabels: Record<AppTab, string> = {
    home: t.tabs.home,
    orders: t.tabs.orders,
    customers: t.tabs.customers,
    hisab: t.tabs.hisab,
  };

  return (
    <header className="sticky top-0 w-full z-40 pt-safe bg-white border-b border-[#E6E4E0]">
      <div className="h-14 px-4 flex items-center justify-between relative">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-serif text-[24px] leading-none text-[#0F2942] tracking-tight font-medium">
            Sol
          </span>
          <span className="text-[11px] font-medium uppercase text-[#64748B] tracking-widest truncate">
            · {tabLabels[activeTab]}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-label="Select voice input language"
              className="min-h-[34px] px-2.5 py-1 flex items-center gap-1.5 bg-white hover:bg-[#FAF9F7] border border-[#E6E4E0] rounded-lg text-[#0F2942] transition-colors"
            >
              <Languages className="w-3.5 h-3.5 text-[#64748B]" />
              <span className="text-[12px] font-medium">
                {currentLang.code === 'en-IN' ? currentLang.englishName : currentLang.nativeName}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
            </button>

            {langMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setLangMenuOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 mt-1.5 w-48 z-50 bg-white border border-[#E6E4E0] rounded-xl py-1">
                  <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B] border-b border-[#E6E4E0]">
                    {t.topBar.languageMenuTitle}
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
                        className={`w-full px-3 py-2 text-left text-[13px] flex items-center justify-between hover:bg-[#FAF9F7] transition-colors ${
                          isSelected
                            ? 'text-[#0D7377] font-semibold bg-[#E8F5F5]'
                            : 'text-[#0F2942]'
                        }`}
                      >
                        <span>{lang.englishName}</span>
                        <span className="text-[11px] text-[#64748B]">{lang.nativeName}</span>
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
            aria-label={t.topBar.settings}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center text-[#64748B] hover:text-[#0F2942] rounded-lg transition-colors"
          >
            <SlidersHorizontal className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={onOpenQuickSetup}
            aria-label={t.topBar.quickSetup}
            title={t.topBar.quickSetup}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center"
          >
            <span className="w-7 h-7 rounded-full border border-[#E6E4E0] bg-[#FAF9F7] flex items-center justify-center text-[#0F2942] hover:border-[#0D7377]">
              <User className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

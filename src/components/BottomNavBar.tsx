import React from 'react';
import { Mic, ReceiptText, Shirt, Store, Users } from 'lucide-react';
import { getTranslations } from '../services/i18n';
import { AppTab, SpokenLanguageCode } from '../types/sol';

interface BottomNavBarProps {
  activeTab: AppTab;
  language: SpokenLanguageCode;
  onSelectTab: (tab: AppTab) => void;
  onOpenVoiceSheet: () => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab,
  language,
  onSelectTab,
  onOpenVoiceSheet,
}) => {
  const t = getTranslations(language);

  const navBtnClass = (tab: AppTab) =>
    `flex flex-col items-center justify-center min-w-[48px] min-h-[48px] flex-1 transition-colors gap-1 relative ${
      activeTab === tab ? 'text-[#0D7377] font-semibold' : 'text-[#64748B] hover:text-[#0F2942]'
    }`;

  return (
    <nav
      aria-label="Primary Bottom Navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[420px] z-40 pb-safe bg-white border-t border-[#E6E4E0]"
    >
      <div className="flex justify-around items-center h-16 px-1 relative">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          aria-current={activeTab === 'home' ? 'page' : undefined}
          className={navBtnClass('home')}
        >
          {activeTab === 'home' && (
            <span className="absolute top-0 w-6 h-[2px] bg-[#0D7377] rounded-full" />
          )}
          <Store className="w-[19px] h-[19px]" strokeWidth={activeTab === 'home' ? 2.1 : 1.75} />
          <span className="text-[10px] tracking-tight truncate max-w-full px-0.5">{t.tabs.home}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('orders')}
          aria-current={activeTab === 'orders' ? 'page' : undefined}
          className={navBtnClass('orders')}
        >
          {activeTab === 'orders' && (
            <span className="absolute top-0 w-6 h-[2px] bg-[#0D7377] rounded-full" />
          )}
          <Shirt className="w-[19px] h-[19px]" strokeWidth={activeTab === 'orders' ? 2.1 : 1.75} />
          <span className="text-[10px] tracking-tight truncate max-w-full px-0.5">{t.tabs.orders}</span>
        </button>

        {/* Single Signature Teal Focal Point: Floating Mic Button */}
        <div className="flex flex-col items-center justify-center -mt-5 px-2">
          <button
            type="button"
            onClick={onOpenVoiceSheet}
            aria-label="Tap to Talk Voice Assistant"
            className="w-[52px] h-[52px] rounded-full bg-[#0D7377] hover:bg-[#0A5C5F] text-white flex items-center justify-center border-4 border-white active:scale-95 transition-all"
          >
            <Mic className="w-6 h-6 text-white" strokeWidth={2} />
          </button>
          <span className="text-[10px] text-[#0D7377] font-semibold mt-0.5 leading-none">
            {t.tabs.speak}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab('customers')}
          aria-current={activeTab === 'customers' ? 'page' : undefined}
          className={navBtnClass('customers')}
        >
          {activeTab === 'customers' && (
            <span className="absolute top-0 w-6 h-[2px] bg-[#0D7377] rounded-full" />
          )}
          <Users className="w-[19px] h-[19px]" strokeWidth={activeTab === 'customers' ? 2.1 : 1.75} />
          <span className="text-[10px] tracking-tight truncate max-w-full px-0.5">{t.tabs.customers}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('hisab')}
          aria-current={activeTab === 'hisab' ? 'page' : undefined}
          className={navBtnClass('hisab')}
        >
          {activeTab === 'hisab' && (
            <span className="absolute top-0 w-6 h-[2px] bg-[#0D7377] rounded-full" />
          )}
          <ReceiptText className="w-[19px] h-[19px]" strokeWidth={activeTab === 'hisab' ? 2.1 : 1.75} />
          <span className="text-[10px] tracking-tight truncate max-w-full px-0.5">{t.tabs.hisab}</span>
        </button>
      </div>
    </nav>
  );
};

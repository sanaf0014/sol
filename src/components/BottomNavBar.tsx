import React from 'react';
import { Mic, ReceiptText, Shirt, Store, Users } from 'lucide-react';
import { AppTab } from '../types/sol';

interface BottomNavBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenVoiceSheet: () => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab,
  onSelectTab,
  onOpenVoiceSheet,
}) => {
  const navBtnClass = (tab: AppTab) =>
    `flex flex-col items-center justify-center min-w-[48px] min-h-[48px] flex-1 transition-colors gap-1 ${
      activeTab === tab ? 'text-primary font-semibold' : 'text-secondary hover:text-on-surface'
    }`;

  return (
    <nav
      aria-label="Primary Bottom Navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[420px] z-40 pb-safe bg-[#F9F8F6]/95 backdrop-blur-sm border-t border-[#E7E4DF]"
    >
      <div className="flex justify-around items-center h-16 px-1 relative">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          aria-current={activeTab === 'home' ? 'page' : undefined}
          className={navBtnClass('home')}
        >
          <Store className="w-[19px] h-[19px]" strokeWidth={activeTab === 'home' ? 2.1 : 1.75} />
          <span className="text-[10px] tracking-tight">Home</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('orders')}
          aria-current={activeTab === 'orders' ? 'page' : undefined}
          className={navBtnClass('orders')}
        >
          <Shirt className="w-[19px] h-[19px]" strokeWidth={activeTab === 'orders' ? 2.1 : 1.75} />
          <span className="text-[10px] tracking-tight">Orders</span>
        </button>

        {/* Confident Tactile Floating Mic Button */}
        <div className="flex flex-col items-center justify-center -mt-5 px-2">
          <button
            type="button"
            onClick={onOpenVoiceSheet}
            aria-label="Tap to Talk Voice Assistant"
            className="w-[52px] h-[52px] rounded-squircle bg-primary-container hover:bg-primary text-white flex items-center justify-center border border-primary/20 shadow-[0_3px_10px_rgba(166,51,17,0.22)] active:scale-95 transition-all"
          >
            <Mic className="w-6 h-6 text-white" strokeWidth={2} />
          </button>
          <span className="text-[10px] text-primary font-semibold mt-1 leading-none">
            Boliyye
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab('customers')}
          aria-current={activeTab === 'customers' ? 'page' : undefined}
          className={navBtnClass('customers')}
        >
          <Users className="w-[19px] h-[19px]" strokeWidth={activeTab === 'customers' ? 2.1 : 1.75} />
          <span className="text-[10px] tracking-tight">Customers</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('hisab')}
          aria-current={activeTab === 'hisab' ? 'page' : undefined}
          className={navBtnClass('hisab')}
        >
          <ReceiptText className="w-[19px] h-[19px]" strokeWidth={activeTab === 'hisab' ? 2.1 : 1.75} />
          <span className="text-[10px] tracking-tight">Hisab</span>
        </button>
      </div>
    </nav>
  );
};

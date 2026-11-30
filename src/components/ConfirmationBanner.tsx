import React from 'react';
import { Check, Undo2, Volume2, X } from 'lucide-react';
import { ActiveBanner } from '../hooks/useSolApp';
import { getTranslations } from '../services/i18n';
import { SpokenLanguageCode } from '../types/sol';

interface ConfirmationBannerProps {
  banner: ActiveBanner | null;
  language: SpokenLanguageCode;
  onUndo: () => void;
  onDismiss: () => void;
  onReplay: (text: string) => void;
}

export const ConfirmationBanner: React.FC<ConfirmationBannerProps> = ({
  banner,
  language,
  onUndo,
  onDismiss,
  onReplay,
}) => {
  if (!banner) return null;
  const t = getTranslations(language);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[62px] left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-[396px] z-50 bg-[#0F2942] text-white px-3.5 py-2.5 rounded-xl border border-[#1E3A5F] flex items-center justify-between gap-2.5"
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="w-4 h-4 rounded-full bg-[#0D7377] flex items-center justify-center shrink-0">
          <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
        </span>
        <span className="text-[13px] font-medium leading-snug line-clamp-2">
          {banner.message}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onReplay(banner.message)}
          aria-label="Replay spoken confirmation"
          className="p-1.5 rounded-lg hover:bg-white/10 text-white/75 hover:text-white transition-colors"
        >
          <Volume2 className="w-3.5 h-3.5" />
        </button>

        {banner.canUndo && (
          <button
            type="button"
            onClick={onUndo}
            className="px-2.5 py-1 rounded-md bg-[#0D7377] hover:bg-[#0A5C5F] text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
          >
            <Undo2 className="w-3 h-3" />
            <span>{t.common.undo}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="p-1 rounded-lg hover:bg-white/10 text-white/75"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

import React from 'react';
import { CheckCircle2, Undo2, Volume2, X } from 'lucide-react';
import { ActiveBanner } from '../hooks/useSolApp';

interface ConfirmationBannerProps {
  banner: ActiveBanner | null;
  onUndo: () => void;
  onDismiss: () => void;
  onReplay: (text: string) => void;
}

export const ConfirmationBanner: React.FC<ConfirmationBannerProps> = ({
  banner,
  onUndo,
  onDismiss,
  onReplay,
}) => {
  if (!banner) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[62px] left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-[396px] z-50 bg-inverse-surface text-inverse-on-surface px-3.5 py-2.5 rounded-xl border border-[#3E3C38] flex items-center justify-between gap-2.5"
    >
      <div className="flex items-center gap-2 min-w-0">
        <CheckCircle2 className="w-4 h-4 text-[#86EFAC] shrink-0" />
        <span className="text-[13px] font-medium leading-snug line-clamp-2">
          {banner.message}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onReplay(banner.message)}
          aria-label="Replay spoken confirmation"
          className="p-1.5 rounded-lg hover:bg-white/10 text-secondary-fixed-dim hover:text-white transition-colors"
        >
          <Volume2 className="w-3.5 h-3.5" />
        </button>

        {banner.canUndo && (
          <button
            type="button"
            onClick={onUndo}
            className="px-2.5 py-1 rounded-md bg-primary-container text-white text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-primary transition-colors"
          >
            <Undo2 className="w-3 h-3" />
            <span>Undo</span>
          </button>
        )}

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="p-1 rounded-lg hover:bg-white/10 text-secondary-fixed-dim"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

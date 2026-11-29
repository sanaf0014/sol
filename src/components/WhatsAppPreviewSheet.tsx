import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, ExternalLink, QrCode, X } from 'lucide-react';
import {
  buildUpiUri,
  buildWhatsAppReminderMessage,
  buildWhatsAppReminderUrl,
} from '../services/whatsappService';
import { BusinessProfile, WhatsAppReminderDraft } from '../types/sol';

interface WhatsAppPreviewSheetProps {
  draft: WhatsAppReminderDraft | null;
  profile: BusinessProfile;
  onClose: () => void;
}

export const WhatsAppPreviewSheet: React.FC<WhatsAppPreviewSheetProps> = ({
  draft,
  profile,
  onClose,
}) => {
  const [qrSvg, setQrSvg] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!draft) {
      setQrSvg('');
      setCopied(false);
      return;
    }

    const upiUri = buildUpiUri({
      upiId: profile.upiId,
      businessName: profile.businessName,
      amount: draft.pendingAmount,
      note: `${draft.customerName} Hisab`,
    });

    let active = true;
    QRCode.toString(upiUri, {
      type: 'svg',
      margin: 1,
      width: 148,
      color: {
        dark: '#1A1C1A',
        light: '#FFFFFF',
      },
    })
      .then((svgString) => {
        if (active) setQrSvg(svgString);
      })
      .catch(() => {
        if (active) setQrSvg('');
      });

    return () => {
      active = false;
    };
  }, [draft, profile.upiId, profile.businessName]);

  if (!draft) return null;

  const messageText = buildWhatsAppReminderMessage({
    customerName: draft.customerName,
    flat: draft.flat,
    pendingAmount: draft.pendingAmount,
    profile,
    itemsSummary: draft.itemsSummary,
  });

  const waUrl = buildWhatsAppReminderUrl({
    customerName: draft.customerName,
    phone: draft.phone,
    flat: draft.flat,
    pendingAmount: draft.pendingAmount,
    profile,
    itemsSummary: draft.itemsSummary,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked in insecure context
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="WhatsApp and UPI Reminder Preview"
      className="fixed inset-0 z-50 flex items-end justify-center"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-[#1A1C1A]/40"
      />

      <div className="relative z-10 w-full max-w-[420px] bg-white rounded-t-2xl border-t border-x border-[#E7E4DF] p-5 pb-safe space-y-4 max-h-[90dvh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 border-b border-[#E7E4DF] pb-3.5">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary block">
              Payment Reminder Preview
            </span>
            <h2 className="font-serif text-[22px] text-on-surface leading-snug mt-0.5">
              {draft.customerName}
              {draft.flat ? ` · ${draft.flat}` : ''}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close reminder preview"
            className="w-8 h-8 rounded-lg bg-[#F9F8F6] border border-[#E7E4DF] flex items-center justify-center text-secondary hover:text-on-surface"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Client-Side UPI QR + Amount Row */}
        <div className="bg-[#F9F8F6] border border-[#E7E4DF] rounded-xl p-4 flex items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary block">
              UPI Collect Amount
            </span>
            <span className="font-serif text-[32px] leading-none tracking-tight tabular-nums text-primary block">
              ₹{draft.pendingAmount.toLocaleString('en-IN')}
            </span>
            <span className="text-[12px] text-secondary truncate block pt-1">
              VPA: <strong className="text-on-surface font-medium">{profile.upiId}</strong>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-tertiary font-medium">
              <QrCode className="w-3.5 h-3.5" />
              Scannable BHIM / GPay QR
            </span>
          </div>

          {qrSvg && (
            <div
              className="w-[116px] h-[116px] bg-white p-2 rounded-lg border border-[#E7E4DF] shrink-0 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
          )}
        </div>

        {/* Exact English WhatsApp Message Bubble */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
              English WhatsApp Message
            </span>
            <span className="text-[11px] text-secondary">
              {draft.phone ? `+91 ${draft.phone}` : 'Opens Contact Picker'}
            </span>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-on-surface bg-[#F9F8F6] border border-[#E7E4DF] rounded-xl p-3.5">
            {messageText}
          </pre>
        </div>

        {/* Actions: Copy Message + Launch WhatsApp */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="min-h-[44px] px-3.5 py-2.5 rounded-lg bg-white hover:bg-[#F9F8F6] border border-[#E7E4DF] text-on-surface text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-tertiary" />
                <span>Copied Text</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-secondary" />
                <span>Copy Message</span>
              </>
            )}
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="min-h-[44px] px-3.5 py-2.5 rounded-lg bg-primary-container hover:bg-primary text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Open WhatsApp</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};

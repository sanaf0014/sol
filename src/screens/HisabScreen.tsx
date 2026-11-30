import React, { useMemo, useState } from 'react';
import {
  Check,
  Download,
  MessageCircle,
} from 'lucide-react';
import { getTranslations, translatePaymentMethod } from '../services/i18n';
import { exportHisabCsv } from '../services/whatsappService';
import {
  BusinessProfile,
  Customer,
  HisabStatus,
  Order,
  Payment,
  PaymentMethod,
  WhatsAppReminderDraft,
} from '../types/sol';

interface HisabScreenProps {
  customers: Customer[];
  orders: Order[];
  payments: Payment[];
  profile: BusinessProfile;
  kpis: {
    pendingHisab: number;
    paidTodayCash: number;
    paidTodayUpi: number;
    paidTodayTotal: number;
    overdueCount: number;
  };
  kpiPulseKey: number;
  onRecordPayment: (customerId: string, amount: number, method: PaymentMethod) => void;
  onOpenVoiceSheet: () => void;
  onOpenWhatsAppPreview: (draft: WhatsAppReminderDraft) => void;
  onNotify: (msg: string) => void;
}

type LedgerFilter = 'all' | HisabStatus;

export const HisabScreen: React.FC<HisabScreenProps> = ({
  customers,
  orders,
  payments,
  profile,
  kpis,
  kpiPulseKey,
  onRecordPayment,
  onOpenWhatsAppPreview,
  onNotify,
}) => {
  const [filter, setFilter] = useState<LedgerFilter>('all');
  const [paymentMode, setPaymentMode] = useState<PaymentMethod>('Cash');
  const t = getTranslations(profile.defaultLanguage);

  const customerLedgerEntries = useMemo(() => {
    return customers.map((c) => {
      const hasPartialOrder = orders.some(
        (o) => o.customerId === c.id && o.hisabStatus === 'partial'
      );
      const status: HisabStatus =
        c.balance === 0 ? 'settled' : hasPartialOrder ? 'partial' : 'pending';
      return { customer: c, status };
    });
  }, [customers, orders]);

  const counts = useMemo(
    () => ({
      all: customerLedgerEntries.length,
      pending: customerLedgerEntries.filter((e) => e.status === 'pending').length,
      partial: customerLedgerEntries.filter((e) => e.status === 'partial').length,
      settled: customerLedgerEntries.filter((e) => e.status === 'settled').length,
    }),
    [customerLedgerEntries]
  );

  const visibleEntries = useMemo(
    () =>
      customerLedgerEntries.filter((e) => (filter === 'all' ? true : e.status === filter)),
    [customerLedgerEntries, filter]
  );

  const activeMethodLabel = translatePaymentMethod(paymentMode, profile.defaultLanguage);

  return (
    <div className="flex flex-col w-full pt-4 pb-28 px-4 space-y-4">
      {/* Header + Settlement Mode + CSV Export */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-serif text-[26px] leading-tight text-[#0F2942]">{t.hisab.title}</h1>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Settlement mode"
            className="inline-flex bg-white border border-[#E6E4E0] rounded-lg p-0.5"
          >
            {(['Cash', 'UPI'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPaymentMode(m)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  paymentMode === m
                    ? 'bg-[#0D7377] text-white'
                    : 'text-[#64748B] hover:text-[#0F2942]'
                }`}
              >
                {m === 'Cash' ? t.hisab.cash : t.hisab.upi}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              exportHisabCsv(customers, payments);
              onNotify(t.hisab.csvExported);
            }}
            className="h-8 px-2.5 bg-white hover:bg-[#FAF9F7] border border-[#E6E4E0] rounded-lg flex items-center gap-1 text-[12px] font-medium text-[#0F2942] transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#64748B]" />
            <span>{t.hisab.csv}</span>
          </button>
        </div>
      </div>

      {/* Clean Flat Summary Header */}
      <div
        key={kpiPulseKey}
        className="bg-white rounded-xl p-5 border border-[#E6E4E0] space-y-4 animate-kpi-pulse"
      >
        <div className="flex items-baseline justify-between">
          <div>
            <span className="text-[11px] font-medium text-[#64748B] uppercase tracking-wider block">
              {t.hisab.totalPendingBalance}
            </span>
            <span className="font-serif text-[38px] leading-none tracking-tight text-[#0F2942] tabular-nums block mt-1.5">
              ₹{kpis.pendingHisab.toLocaleString('en-IN')}
            </span>
          </div>

          {kpis.overdueCount > 0 && (
            <span className="text-[12px] text-[#B91C1C] font-medium inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" />
              {kpis.overdueCount} {t.hisab.overdue}
            </span>
          )}
        </div>

        <div className="pt-3.5 border-t border-[#E6E4E0] grid grid-cols-2 gap-4">
          <div>
            <span className="text-[11px] text-[#64748B] block">{t.hisab.collectedToday}</span>
            <span className="font-serif text-[20px] tracking-tight text-[#0D7377] tabular-nums font-medium">
              ₹{kpis.paidTodayTotal.toLocaleString('en-IN')}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-[#64748B] block">{t.hisab.cashVsUpi}</span>
            <span className="text-[13px] text-[#0F2942] font-medium tabular-nums block mt-0.5">
              ₹{kpis.paidTodayCash} {t.hisab.cash} · ₹{kpis.paidTodayUpi} {t.hisab.upi}
            </span>
          </div>
        </div>
      </div>

      {/* Full-Width Filter Pills (Zero Clipping) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {(
          [
            { key: 'all', label: `${t.hisab.all} (${counts.all})` },
            { key: 'pending', label: `${t.hisab.pending} (${counts.pending})` },
            { key: 'partial', label: `${t.hisab.partial} (${counts.partial})` },
            { key: 'settled', label: `${t.hisab.settled} (${counts.settled})` },
          ] as Array<{ key: LedgerFilter; label: string }>
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap border transition-colors ${
                active
                  ? 'bg-[#0D7377] text-white border-[#0D7377]'
                  : 'bg-white text-[#64748B] border-[#E6E4E0] hover:text-[#0F2942]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Spacious Minimal Customer Cards */}
      <div className="space-y-2.5">
        {visibleEntries.map(({ customer, status }) => {
          const isOverdue = customer.isOverdue && customer.balance > 0;

          return (
            <div
              key={customer.id}
              className={`bg-white rounded-xl p-4 border border-[#E6E4E0] space-y-3 ${
                status === 'settled' ? 'opacity-65' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-1.5">
                    <h3
                      className={`text-[15px] font-semibold truncate ${
                        status === 'settled' ? 'line-through text-[#64748B]' : 'text-[#0F2942]'
                      }`}
                    >
                      {customer.name}
                    </h3>
                    <span className="text-[12px] text-[#64748B] shrink-0">
                      · {customer.flat}
                    </span>
                  </div>

                  <p className="text-[12px] text-[#64748B] mt-0.5 flex items-center gap-1.5">
                    <span>
                      {t.hisab.billed} ₹{customer.totalBilled} · {t.hisab.paid} ₹{customer.totalPaid}
                    </span>
                    {isOverdue && (
                      <span className="inline-flex items-center gap-1 text-[#B91C1C] font-medium">
                        · <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" />
                        {t.hisab.overdueDays(customer.overdueDays)}
                      </span>
                    )}
                    {!isOverdue && status === 'partial' && (
                      <span className="text-[#B45309] font-medium">· {t.hisab.partial}</span>
                    )}
                  </p>
                </div>

                <span className="font-serif text-[21px] tracking-tight tabular-nums text-[#0F2942] shrink-0">
                  ₹{status === 'settled' ? customer.totalPaid : customer.balance}
                </span>
              </div>

              {customer.balance > 0 ? (
                <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenWhatsAppPreview({
                        customerName: customer.name,
                        flat: customer.flat,
                        phone: customer.phone,
                        pendingAmount: customer.balance,
                        itemsSummary: customer.lastActivityLabel,
                      })
                    }
                    className="min-h-[38px] bg-[#0D7377] hover:bg-[#0A5C5F] text-white rounded-lg flex items-center justify-center gap-1.5 px-3 text-[12px] font-semibold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t.hisab.whatsappUpi}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onRecordPayment(customer.id, customer.balance, paymentMode)
                    }
                    className="min-h-[38px] bg-white hover:bg-[#FAF9F7] border border-[#E6E4E0] text-[#0F2942] rounded-lg flex items-center justify-center gap-1.5 px-3 text-[12px] font-medium transition-colors"
                  >
                    <Check className="w-3.5 h-3.5 text-[#0D7377] shrink-0" />
                    <span className="truncate">{t.hisab.markPaid(activeMethodLabel)}</span>
                  </button>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Clean Hairline Payment Log */}
      <div className="bg-white rounded-xl p-4 border border-[#E6E4E0]">
        <div className="flex items-center justify-between pb-2.5 border-b border-[#E6E4E0]">
          <h2 className="text-[14px] font-semibold text-[#0F2942]">{t.hisab.recentPaymentLog}</h2>
          <span className="text-[11px] text-[#64748B]">{profile.upiId}</span>
        </div>

        <div className="divide-y divide-[#E6E4E0]">
          {payments.slice(0, 6).map((p) => (
            <div
              key={p.id}
              className="py-2.5 flex items-center justify-between gap-2 text-[12px]"
            >
              <div className="min-w-0">
                <span className="font-medium text-[#0F2942]">{p.customerName}</span>
                <span className="text-[#64748B]">
                  {' '}
                  · {translatePaymentMethod(p.method, profile.defaultLanguage)} · {p.timeLabel}
                </span>
              </div>
              <span className="font-serif text-[15px] text-[#0D7377] tabular-nums font-medium shrink-0">
                +₹{p.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

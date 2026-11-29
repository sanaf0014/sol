import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Banknote,
  ChevronRight,
  Download,
  MessageCircle,
  Mic,
  Send,
  Wallet,
} from 'lucide-react';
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
  onOpenVoiceSheet,
  onOpenWhatsAppPreview,
  onNotify,
}) => {
  const [filter, setFilter] = useState<LedgerFilter>('all');
  const [paymentMode, setPaymentMode] = useState<PaymentMethod>('Cash');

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

  const unpaidCustomers = useMemo(
    () => customers.filter((c) => c.balance > 0),
    [customers]
  );

  const upiSharePct =
    kpis.paidTodayTotal > 0
      ? Math.round((kpis.paidTodayUpi / kpis.paidTodayTotal) * 100)
      : 50;

  const handleBatchReminder = () => {
    const firstDue =
      unpaidCustomers.find((c) => c.isOverdue) ?? unpaidCustomers[0];
    if (!firstDue) {
      onNotify('All customer hisab accounts are settled!');
      return;
    }
    onOpenWhatsAppPreview({
      customerName: firstDue.name,
      phone: firstDue.phone,
      flat: firstDue.flat,
      pendingAmount: firstDue.balance,
      itemsSummary: firstDue.lastActivityLabel,
    });
  };

  return (
    <div className="flex flex-col w-full pt-4 pb-28 px-4 space-y-4">
      {/* Header + CSV Export */}
      <div className="flex items-start justify-between">
        <div>
          <span className="text-[11px] font-semibold text-secondary uppercase tracking-widest block">
            Financial Ledger
          </span>
          <h1 className="font-serif text-[28px] leading-tight text-on-surface">Hisab Ledger</h1>
          <p className="text-[12px] text-secondary mt-0.5">
            All resident accounts &amp; receivables
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            exportHisabCsv(customers, payments);
            onNotify('Hisab CSV ledger exported.');
          }}
          className="h-9 px-3.5 bg-white hover:bg-[#F9F8F6] border border-[#E7E4DF] rounded-lg flex items-center gap-1.5 text-[12px] font-semibold text-on-surface transition-colors"
        >
          <Download className="w-4 h-4 text-secondary" />
          <span>Export</span>
        </button>
      </div>

      {/* Hero Balance Card */}
      <div
        key={kpiPulseKey}
        className="bg-white rounded-xl p-5 border border-[#E7E4DF] space-y-3.5 animate-kpi-pulse"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-secondary uppercase tracking-wider">
            Total Pending Udhar
          </span>
          {kpis.overdueCount > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-error-container text-on-error-container text-[11px] font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-error" />
              {kpis.overdueCount} Overdue
            </span>
          )}
        </div>

        <div className="flex items-baseline gap-2">
          <span className="font-serif text-[42px] leading-none tracking-tight text-primary tabular-nums">
            ₹{kpis.pendingHisab.toLocaleString('en-IN')}
          </span>
          <span className="text-[12px] text-secondary">unsettled credit</span>
        </div>

        <div className="grid grid-cols-2 gap-3 bg-[#F9F8F6] border border-[#E7E4DF] p-3.5 rounded-lg">
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold text-secondary uppercase tracking-wider">
              Paid Today
            </span>
            <div className="flex items-baseline gap-1 mt-0.5 tabular-nums">
              <span className="font-serif text-[18px] font-semibold text-tertiary">
                ₹{kpis.paidTodayTotal.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-tertiary font-medium">✓ Rec&apos;d</span>
            </div>
            <span className="text-[11px] text-secondary mt-0.5 tabular-nums">
              UPI: ₹{kpis.paidTodayUpi} · Cash: ₹{kpis.paidTodayCash}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] font-semibold text-secondary uppercase tracking-wider">
              Pending Collection
            </span>
            <div className="flex items-baseline gap-1 mt-0.5 tabular-nums">
              <span className="font-serif text-[18px] font-semibold text-on-surface">
                ₹{kpis.pendingHisab.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-secondary">active</span>
            </div>
            <span className="text-[11px] text-secondary mt-0.5">
              Across {unpaidCustomers.length}{' '}
              {unpaidCustomers.length === 1 ? 'customer' : 'customers'}
            </span>
          </div>
        </div>

        {unpaidCustomers.length > 0 && (
          <button
            type="button"
            onClick={handleBatchReminder}
            className="w-full min-h-[42px] bg-primary-container hover:bg-primary text-white rounded-lg px-4 py-2.5 flex items-center justify-between active:scale-[0.99] transition-all"
          >
            <span className="flex items-center gap-2 text-[13px] font-semibold">
              <MessageCircle className="w-4 h-4" />
              Send Morning WhatsApp Reminders
            </span>
            <span className="px-2 py-0.5 rounded bg-white/20 text-white text-[11px] font-semibold tabular-nums">
              {unpaidCustomers.length} ready
            </span>
          </button>
        )}
      </div>

      {/* Filter Bar + Cash/UPI Settlement Mode Pill */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(
            [
              { key: 'all', label: `All (${counts.all})` },
              { key: 'pending', label: `Pending (${counts.pending})` },
              { key: 'partial', label: `Partial (${counts.partial})` },
              { key: 'settled', label: `Settled (${counts.settled})` },
            ] as Array<{ key: LedgerFilter; label: string }>
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3 py-1.5 rounded-full text-[12px] font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-on-surface text-white'
                    : 'bg-surface-container-low text-secondary hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Clean Cash / UPI Toggle Pill for 1-Tap Settlement */}
        <div
          role="group"
          aria-label="Default settlement mode"
          className="inline-flex bg-white border border-[#E7E4DF] rounded-lg p-0.5 shrink-0"
        >
          {(['Cash', 'UPI'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setPaymentMode(m)}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                paymentMode === m
                  ? 'bg-on-surface text-white'
                  : 'text-secondary hover:text-on-surface'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Spacious 2-Button Customer Hisab Cards */}
      <div className="space-y-3">
        {visibleEntries.map(({ customer, status }) => (
          <div
            key={customer.id}
            className={`bg-white rounded-xl p-4 border border-[#E7E4DF] space-y-3.5 ${
              status === 'settled' ? 'opacity-80' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-serif text-[17px] shrink-0 border border-[#E7E4DF] ${
                    customer.isOverdue && customer.balance > 0
                      ? 'bg-error-container text-on-error-container'
                      : status === 'settled'
                        ? 'bg-tertiary-fixed text-tertiary'
                        : 'bg-[#F9F8F6] text-on-surface'
                  }`}
                >
                  {customer.name.replace(/^Dr\.\s*/i, '')[0]}
                </div>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-1.5">
                    <h3
                      className={`text-[15px] font-semibold truncate ${
                        status === 'settled' ? 'line-through text-secondary' : 'text-on-surface'
                      }`}
                    >
                      {customer.name}
                    </h3>
                    <span className="text-[12px] text-secondary shrink-0">
                      · {customer.flat}
                    </span>
                  </div>
                  <p className="text-[12px] text-secondary truncate mt-0.5">
                    {customer.apartment} · Billed ₹{customer.totalBilled} · Paid ₹
                    {customer.totalPaid}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span
                  className={`font-serif text-[21px] tracking-tight tabular-nums block leading-tight ${
                    status === 'settled' ? 'text-tertiary' : 'text-primary'
                  }`}
                >
                  ₹{status === 'settled' ? customer.totalPaid : customer.balance}
                </span>
                <span
                  className={`text-[10px] font-semibold uppercase ${
                    customer.isOverdue && customer.balance > 0
                      ? 'text-error'
                      : status === 'partial'
                        ? 'text-[#B45309]'
                        : status === 'settled'
                          ? 'text-tertiary'
                          : 'text-secondary'
                  }`}
                >
                  {customer.isOverdue && customer.balance > 0
                    ? `Overdue (${customer.overdueDays}d)`
                    : status}
                </span>
              </div>
            </div>

            {customer.isOverdue && customer.balance > 0 && (
              <div className="px-3 py-2 rounded-lg bg-error-container/50 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-error shrink-0" />
                <span className="text-[12px] text-on-error-container font-medium">
                  Overdue Udhar · Send UPI QR reminder or record {paymentMode} settlement
                </span>
              </div>
            )}

            {customer.balance > 0 ? (
              <div className="grid grid-cols-2 gap-2.5">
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
                  className="min-h-[42px] bg-primary-container hover:bg-primary text-white rounded-lg flex items-center justify-center gap-1.5 px-3 text-[13px] font-semibold transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>WhatsApp UPI</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onRecordPayment(customer.id, customer.balance, paymentMode)
                  }
                  className="min-h-[42px] bg-[#F9F8F6] hover:bg-surface-container-low border border-[#E7E4DF] text-on-surface rounded-lg flex items-center justify-center gap-1.5 px-3 text-[13px] font-semibold transition-colors"
                >
                  <Banknote className="w-4 h-4 text-tertiary" />
                  <span>{paymentMode} Paid</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between text-[12px] text-tertiary pt-2 border-t border-[#E7E4DF]">
                <span className="flex items-center gap-1.5 font-medium">
                  <BadgeCheck className="w-4 h-4" />
                  Settled in full
                </span>
                <span className="text-secondary tabular-nums">₹0 balance</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Daily Till Breakdown: Cash vs UPI + Payment Logs */}
      <div className="bg-white rounded-xl p-5 border border-[#E7E4DF] space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4 text-secondary" />
            <h2 className="font-serif text-[18px] text-on-surface">Daily Till Breakdown</h2>
          </div>
          <span className="text-[10px] font-semibold text-secondary uppercase tracking-wider">
            Today&apos;s Inflow
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-[#EFECE6] flex overflow-hidden">
          <div
            className="bg-tertiary h-full transition-all"
            style={{ width: `${upiSharePct}%` }}
            title={`UPI ${upiSharePct}%`}
          />
          <div
            className="bg-[#C7C4BE] h-full transition-all"
            style={{ width: `${100 - upiSharePct}%` }}
            title={`Cash ${100 - upiSharePct}%`}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-[#F9F8F6] border border-[#E7E4DF] flex flex-col">
            <span className="text-[10px] font-semibold text-secondary uppercase">Cash in Till</span>
            <span className="mt-1 font-serif text-[22px] tracking-tight text-on-surface tabular-nums">
              ₹{kpis.paidTodayCash}
            </span>
            <span className="text-[11px] text-secondary">Physical notes &amp; change</span>
          </div>

          <div className="p-3 rounded-lg bg-[#F9F8F6] border border-[#E7E4DF] flex flex-col">
            <span className="text-[10px] font-semibold text-tertiary uppercase">UPI to Bank</span>
            <span className="mt-1 font-serif text-[22px] tracking-tight text-tertiary tabular-nums">
              ₹{kpis.paidTodayUpi}
            </span>
            <span className="text-[11px] text-secondary truncate">{profile.upiId}</span>
          </div>
        </div>

        <div className="divide-y divide-[#E7E4DF] pt-1">
          {payments.slice(0, 6).map((p) => (
            <div
              key={p.id}
              className="py-2.5 flex items-center justify-between gap-2 text-[12px]"
            >
              <div className="min-w-0">
                <span className="font-semibold text-on-surface">{p.customerName}</span>
                <span className="text-secondary"> · {p.flat}</span>
                <span className="block text-[11px] text-secondary truncate">
                  {p.method} · {p.timeLabel}
                </span>
              </div>
              <span className="font-serif text-[16px] text-tertiary tabular-nums shrink-0">
                +₹{p.amount}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Voice Payment Helper Callout */}
      <button
        type="button"
        onClick={onOpenVoiceSheet}
        className="w-full text-left p-4 rounded-xl bg-white hover:bg-[#F9F8F6] border border-[#E7E4DF] flex items-center justify-between gap-2 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-fixed text-primary flex items-center justify-center shrink-0">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[13px] font-semibold text-on-surface">
              Did anyone pay cash or partial UPI?
            </p>
            <p className="text-[12px] text-secondary">
              Tap Boliyye to record voice payments anytime
            </p>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-secondary shrink-0" />
      </button>
    </div>
  );
};

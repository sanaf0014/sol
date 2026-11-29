import React from 'react';
import {
  AudioWaveform,
  Calendar,
  Check,
  ChevronRight,
  MessageCircle,
  Mic,
  Pause,
  Play,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { DailyBriefingSummary } from '../services/briefingService';
import {
  BusinessProfile,
  Order,
  OrderStatus,
  WhatsAppReminderDraft,
} from '../types/sol';

interface HomeScreenProps {
  profile: BusinessProfile;
  orders: Order[];
  kpis: {
    todaysOrdersCount: number;
    completedCount: number;
    pendingHisab: number;
    nextDeliveriesCount: number;
    paidTodayTotal: number;
  };
  kpiPulseKey: number;
  briefing: DailyBriefingSummary;
  isSpeaking: boolean;
  onPlayBriefing: () => void;
  onCycleOrderStatus: (orderId: string, next?: OrderStatus) => void;
  onViewAllOrders: () => void;
  onOpenVoiceSheet: () => void;
  onOpenWhatsAppPreview: (draft: WhatsAppReminderDraft) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  profile,
  orders,
  kpis,
  kpiPulseKey,
  briefing,
  isSpeaking,
  onPlayBriefing,
  onCycleOrderStatus,
  onViewAllOrders,
  onOpenVoiceSheet,
  onOpenWhatsAppPreview,
}) => {
  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const targetGoal = Math.max(100, profile.dailyTarget || 1500);
  const progressPct = Math.min(100, Math.round((kpis.paidTodayTotal / targetGoal) * 100));

  const priorityTasks = orders.filter((o) => o.status !== 'delivered' || o.isOverdue).slice(0, 4);

  return (
    <div className="flex flex-col w-full space-y-4 pt-4 pb-28 px-4">
      {/* Shop Identity & Date Strip */}
      <div className="flex items-center justify-between px-0.5">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-tertiary" />
            <span className="text-[11px] font-semibold text-secondary uppercase tracking-wider">
              Live Register
            </span>
          </div>
          <h1 className="font-serif text-[22px] text-on-surface leading-snug mt-0.5">
            {profile.businessName}
          </h1>
        </div>

        <div className="bg-white border border-[#E7E4DF] px-2.5 py-1 rounded-lg flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-secondary" />
          <span className="text-[12px] font-medium text-secondary tabular-nums">
            {todayFormatted}
          </span>
        </div>
      </div>

      {/* Audio Morning Briefing Card */}
      <div className="rounded-xl bg-white p-5 border border-[#E7E4DF]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <AudioWaveform className="w-4 h-4 text-primary" />
            <span className="text-[11px] font-semibold uppercase text-secondary tracking-wider">
              Daily Briefing · {briefing.durationEstimateLabel}
            </span>
          </div>
          <span className="text-[11px] font-medium text-secondary">English Audio</span>
        </div>

        <p className="mt-3 font-serif italic text-[19px] leading-relaxed text-on-surface">
          “{briefing.headlineQuote}”
        </p>

        <div className="mt-4 pt-3.5 border-t border-[#E7E4DF] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onPlayBriefing}
            className="flex items-center gap-2 bg-[#F9F8F6] hover:bg-surface-container-low border border-[#E7E4DF] text-on-surface px-3.5 py-2 rounded-lg active:scale-95 transition-all text-[13px] font-semibold min-h-[38px]"
          >
            {isSpeaking ? (
              <>
                <Pause className="w-3.5 h-3.5 text-primary fill-current" />
                <span>Stop Briefing</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-primary fill-current" />
                <span>Play Daily Briefing</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-1 h-5 px-1" aria-hidden="true">
            {[8, 16, 11, 19, 12, 8, 14].map((h, idx) => (
              <span
                key={idx}
                style={{
                  height: `${h}px`,
                  animationDelay: `${idx * 90}ms`,
                }}
                className={`w-1 rounded-full ${
                  isSpeaking ? 'animate-sol-wave bg-primary' : 'bg-[#D8D4CC]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Daily Collection Target Progress Card */}
      <div className="bg-white rounded-xl p-4 border border-[#E7E4DF] space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-secondary" />
            <span className="text-[13px] font-semibold text-on-surface">
              Daily Collection Target
            </span>
          </div>
          <span className="tabular-nums text-[12px] font-semibold text-tertiary">
            {progressPct}% achieved
          </span>
        </div>

        <div className="w-full bg-[#EFECE6] h-1.5 rounded-full overflow-hidden flex">
          <div
            className="bg-tertiary h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[12px] text-secondary tabular-nums">
          <span>
            <strong className="text-on-surface font-semibold">
              ₹{kpis.paidTodayTotal.toLocaleString('en-IN')}
            </strong>{' '}
            collected today
          </span>
          <span>Goal: ₹{targetGoal.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* 4 Live KPI Cards in Hairline 2x2 Grid with Subtle Update Pulse */}
      <div
        key={kpiPulseKey}
        className="bg-white rounded-xl border border-[#E7E4DF] overflow-hidden animate-kpi-pulse"
      >
        <div className="grid grid-cols-2 divide-x divide-y divide-[#E7E4DF]">
          <div className="p-4 flex flex-col justify-between min-h-[94px]">
            <span className="text-[11px] font-semibold uppercase text-secondary tracking-wider">
              Today&apos;s Orders
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-serif text-[30px] leading-none tracking-tight text-on-surface tabular-nums">
                {kpis.todaysOrdersCount}
              </span>
              <span className="text-[11px] text-tertiary font-medium">active</span>
            </div>
          </div>

          <div className="p-4 flex flex-col justify-between min-h-[94px]">
            <span className="text-[11px] font-semibold uppercase text-secondary tracking-wider">
              Completed
            </span>
            <div className="mt-2 flex items-baseline gap-1 tabular-nums">
              <span className="font-serif text-[30px] leading-none tracking-tight text-on-surface">
                {kpis.completedCount}
              </span>
              <span className="text-secondary text-[13px]">/ {kpis.todaysOrdersCount}</span>
            </div>
          </div>

          <div className="p-4 flex flex-col justify-between min-h-[94px]">
            <span className="text-[11px] font-semibold uppercase text-secondary tracking-wider">
              Pending Hisab
            </span>
            <div className="mt-2 flex items-baseline">
              <span className="font-serif text-[30px] leading-none tracking-tight text-primary tabular-nums">
                ₹{kpis.pendingHisab.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="p-4 flex flex-col justify-between min-h-[94px]">
            <span className="text-[11px] font-semibold uppercase text-secondary tracking-wider">
              Next Deliveries
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-serif text-[30px] leading-none tracking-tight text-on-surface tabular-nums">
                {kpis.nextDeliveriesCount}
              </span>
              <span className="text-[11px] text-secondary">by 7 PM</span>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Priority Deliveries */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-[19px] text-on-surface">
              Today&apos;s Priority Deliveries
            </h2>
            <span className="text-[12px] text-secondary tabular-nums">
              ({priorityTasks.length})
            </span>
          </div>

          <button
            type="button"
            onClick={onViewAllOrders}
            className="text-[12px] font-semibold text-secondary hover:text-on-surface flex items-center gap-0.5"
          >
            <span>View all</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {priorityTasks.length === 0 ? (
          <div className="bg-white rounded-xl p-5 border border-[#E7E4DF] text-center">
            <p className="font-serif text-[17px] text-on-surface">
              All scheduled deliveries completed
            </p>
            <p className="text-[12px] text-secondary mt-1">
              Tap Boliyye below to record a new neighborhood order.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {priorityTasks.map((order) => {
              const itemsShort = order.items
                .map((i) => `${i.quantity} ${i.name}`)
                .join(', ');
              const unpaid = Math.max(0, order.totalAmount - order.paidAmount);

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-xl p-4 border border-[#E7E4DF] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex flex-col">
                    <div className="flex items-baseline gap-1.5">
                      <h3 className="text-[15px] font-semibold text-on-surface truncate">
                        {order.customerName}
                      </h3>
                      <span className="text-[12px] text-secondary shrink-0">· {order.flat}</span>
                    </div>
                    <span
                      className={`text-[12px] truncate mt-0.5 ${
                        order.isOverdue && unpaid > 0 ? 'text-error font-medium' : 'text-secondary'
                      }`}
                    >
                      {itemsShort} ·{' '}
                      {order.hisabStatus === 'settled'
                        ? `${order.paymentMethod ?? 'Paid'}`
                        : order.dueTimeLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`font-serif text-[19px] tracking-tight tabular-nums ${
                        order.isOverdue && unpaid > 0
                          ? 'text-error'
                          : order.hisabStatus === 'settled'
                            ? 'text-tertiary'
                            : 'text-on-surface'
                      }`}
                    >
                      ₹{unpaid > 0 ? unpaid : order.totalAmount}
                    </span>

                    {order.isOverdue && unpaid > 0 ? (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenWhatsAppPreview({
                            customerName: order.customerName,
                            flat: order.flat,
                            phone: order.phone,
                            pendingAmount: unpaid,
                            itemsSummary: itemsShort,
                          })
                        }
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#F9F8F6] hover:bg-surface-container-low border border-[#E7E4DF] text-on-surface text-[12px] font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-tertiary" />
                        <span>Remind</span>
                      </button>
                    ) : order.status === 'ready' ? (
                      <button
                        type="button"
                        onClick={() => onCycleOrderStatus(order.id, 'delivered')}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#F9F8F6] hover:bg-surface-container-low border border-[#E7E4DF] text-on-surface text-[12px] font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5 text-secondary" />
                        <span>Deliver</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onCycleOrderStatus(order.id, 'ready')}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#F9F8F6] hover:bg-surface-container-low border border-[#E7E4DF] text-on-surface text-[12px] font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Truck className="w-3.5 h-3.5 text-secondary" />
                        <span>Ready</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Minimal Voice Teaser */}
      <button
        type="button"
        onClick={onOpenVoiceSheet}
        className="w-full text-left rounded-xl p-4 flex items-center justify-between gap-2 bg-white hover:bg-[#F9F8F6] border border-[#E7E4DF] transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <Mic className="w-4 h-4 text-primary shrink-0" />
          <div className="flex flex-col min-w-0">
            <span className="text-[13px] font-semibold text-on-surface truncate">
              Quick Voice Entry
            </span>
            <span className="text-[12px] text-secondary truncate">
              “Lakshmi Amma, 5 shirts ironed, ₹50 pending, tomorrow 6 PM”
            </span>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-secondary shrink-0" />
      </button>
    </div>
  );
};

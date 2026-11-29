import React from 'react';
import {
  Check,
  ChevronRight,
  MessageCircle,
  Mic,
  Pause,
  Play,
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

  const priorityTasks = orders.filter((o) => o.status !== 'delivered' || o.isOverdue).slice(0, 4);

  return (
    <div className="flex flex-col w-full space-y-4 pt-4 pb-28 px-4">
      {/* Minimal Shop Identity & Date Header */}
      <div className="flex items-baseline justify-between px-0.5">
        <div>
          <h1 className="font-serif text-[22px] text-[#0F2942] leading-snug">
            {profile.businessName}
          </h1>
          <p className="text-[12px] text-[#64748B] mt-0.5">
            Collected today: <span className="text-[#0F2942] font-medium tabular-nums">₹{kpis.paidTodayTotal.toLocaleString('en-IN')}</span> / ₹{profile.dailyTarget.toLocaleString('en-IN')}
          </p>
        </div>
        <span className="text-[12px] font-medium text-[#64748B] tabular-nums">
          {todayFormatted}
        </span>
      </div>

      {/* Clean 2x2 KPI Grid */}
      <div
        key={kpiPulseKey}
        className="bg-white rounded-xl border border-[#E6E4E0] overflow-hidden animate-kpi-pulse"
      >
        <div className="grid grid-cols-2 divide-x divide-y divide-[#E6E4E0]">
          <div className="p-4 flex flex-col justify-between min-h-[92px]">
            <span className="text-[11px] font-medium uppercase text-[#64748B] tracking-wider">
              Today&apos;s Orders
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-serif text-[30px] leading-none tracking-tight text-[#0F2942] tabular-nums">
                {kpis.todaysOrdersCount}
              </span>
              <span className="text-[11px] text-[#64748B]">active</span>
            </div>
          </div>

          <div className="p-4 flex flex-col justify-between min-h-[92px]">
            <span className="text-[11px] font-medium uppercase text-[#64748B] tracking-wider">
              Completed
            </span>
            <div className="mt-2 flex items-baseline gap-1 tabular-nums">
              <span className="font-serif text-[30px] leading-none tracking-tight text-[#0F2942]">
                {kpis.completedCount}
              </span>
              <span className="text-[#64748B] text-[13px]">/ {kpis.todaysOrdersCount}</span>
            </div>
          </div>

          <div className="p-4 flex flex-col justify-between min-h-[92px]">
            <span className="text-[11px] font-medium uppercase text-[#64748B] tracking-wider">
              Pending Hisab
            </span>
            <div className="mt-2 flex items-baseline">
              <span className="font-serif text-[30px] leading-none tracking-tight text-[#0F2942] tabular-nums">
                ₹{kpis.pendingHisab.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="p-4 flex flex-col justify-between min-h-[92px]">
            <span className="text-[11px] font-medium uppercase text-[#64748B] tracking-wider">
              Next Deliveries
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-serif text-[30px] leading-none tracking-tight text-[#0F2942] tabular-nums">
                {kpis.nextDeliveriesCount}
              </span>
              <span className="text-[11px] text-[#64748B]">due</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sleek Flat Daily Briefing Card */}
      <div className="rounded-xl bg-white p-4 border border-[#E6E4E0] space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-semibold uppercase text-[#64748B] tracking-wider">
            Daily Briefing · {briefing.durationEstimateLabel}
          </span>

          <div className="flex items-center gap-1 h-4" aria-hidden="true">
            {[7, 13, 9, 15, 10, 7].map((h, idx) => (
              <span
                key={idx}
                style={{
                  height: `${h}px`,
                  animationDelay: `${idx * 90}ms`,
                }}
                className={`w-1 rounded-full ${
                  isSpeaking ? 'animate-sol-wave bg-[#0D7377]' : 'bg-[#CBD5E1]'
                }`}
              />
            ))}
          </div>
        </div>

        <p className="text-[14px] leading-relaxed text-[#0F2942]">
          {briefing.headlineQuote}
        </p>

        <button
          type="button"
          onClick={onPlayBriefing}
          className="w-full min-h-[40px] flex items-center justify-center gap-2 bg-[#0D7377] hover:bg-[#0A5C5F] text-white px-4 py-2 rounded-lg active:scale-[0.99] transition-all text-[13px] font-semibold"
        >
          {isSpeaking ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>Stop Briefing</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Play Daily Briefing</span>
            </>
          )}
        </button>
      </div>

      {/* Priority Deliveries (Clean 2-Line Rows) */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-[15px] font-semibold text-[#0F2942]">
            Priority Deliveries
          </h2>
          <button
            type="button"
            onClick={onViewAllOrders}
            className="text-[12px] font-medium text-[#64748B] hover:text-[#0F2942] flex items-center gap-0.5"
          >
            <span>View all</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {priorityTasks.length === 0 ? (
          <div className="bg-white rounded-xl p-5 border border-[#E6E4E0] text-center">
            <p className="text-[14px] font-medium text-[#0F2942]">
              All scheduled deliveries completed
            </p>
            <p className="text-[12px] text-[#64748B] mt-1">
              Tap Speak below to record a new neighborhood order.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-[#E6E4E0] divide-y divide-[#E6E4E0] overflow-hidden">
            {priorityTasks.map((order) => {
              const itemsShort = order.items
                .map((i) => `${i.quantity} ${i.name}`)
                .join(', ');
              const unpaid = Math.max(0, order.totalAmount - order.paidAmount);
              const isOverdue = order.isOverdue && unpaid > 0;

              return (
                <div
                  key={order.id}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5">
                      <h3 className="text-[14px] font-semibold text-[#0F2942] truncate">
                        {order.customerName}
                      </h3>
                      <span className="text-[12px] text-[#64748B] shrink-0">· {order.flat}</span>
                    </div>
                    <p className="text-[12px] text-[#64748B] truncate mt-0.5 flex items-center gap-1.5">
                      <span>{itemsShort}</span>
                      <span>·</span>
                      {isOverdue ? (
                        <span className="inline-flex items-center gap-1 text-[#B91C1C] font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" />
                          {order.dueTimeLabel}
                        </span>
                      ) : (
                        <span>
                          {order.hisabStatus === 'settled' ? 'Paid' : order.dueTimeLabel}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-serif text-[18px] tracking-tight tabular-nums text-[#0F2942]">
                      ₹{unpaid > 0 ? unpaid : order.totalAmount}
                    </span>

                    {isOverdue ? (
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
                        aria-label={`Remind ${order.customerName} on WhatsApp`}
                        className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white hover:bg-[#FAF9F7] border border-[#E6E4E0] text-[#0F2942] text-[12px] font-medium flex items-center gap-1.5 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#64748B]" />
                        <span>Remind</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onCycleOrderStatus(
                            order.id,
                            order.status === 'ready' ? 'delivered' : 'ready'
                          )
                        }
                        className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white hover:bg-[#FAF9F7] border border-[#E6E4E0] text-[#0F2942] text-[12px] font-medium flex items-center gap-1 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5 text-[#0D7377]" />
                        <span>{order.status === 'ready' ? 'Deliver' : 'Ready'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Minimal Quick Voice Prompt */}
      <button
        type="button"
        onClick={onOpenVoiceSheet}
        className="w-full text-left rounded-xl p-4 flex items-center justify-between gap-2 bg-white hover:bg-[#FAF9F7] border border-[#E6E4E0] transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <Mic className="w-4 h-4 text-[#0D7377] shrink-0" />
          <span className="text-[12px] text-[#64748B] truncate">
            Try saying: <strong className="text-[#0F2942] font-medium">“Lakshmi Amma, 5 shirts, ₹50”</strong>
          </span>
        </div>
        <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
      </button>
    </div>
  );
};

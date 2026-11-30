import React, { useMemo, useState } from 'react';
import { Check, MessageCircle, Search, X } from 'lucide-react';
import {
  getTranslations,
  translateDueTimeLabel,
  translateGarmentName,
} from '../services/i18n';
import { Order, OrderStatus, SpokenLanguageCode, WhatsAppReminderDraft } from '../types/sol';

interface OrdersScreenProps {
  orders: Order[];
  language: SpokenLanguageCode;
  onCycleOrderStatus: (orderId: string, explicitNext?: OrderStatus) => void;
  onPlayRouteBriefing: () => void;
  onOpenWhatsAppPreview: (draft: WhatsAppReminderDraft) => void;
}

type FilterKey = 'all' | OrderStatus;

export const OrdersScreen: React.FC<OrdersScreenProps> = ({
  orders,
  language,
  onCycleOrderStatus,
  onPlayRouteBriefing,
  onOpenWhatsAppPreview,
}) => {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [search, setSearch] = useState('');
  const t = getTranslations(language);

  const counts = useMemo(
    () => ({
      all: orders.length,
      pending: orders.filter((o) => o.status === 'pending').length,
      ready: orders.filter((o) => o.status === 'ready').length,
      delivered: orders.filter((o) => o.status === 'delivered').length,
    }),
    [orders]
  );

  const visibleOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((ord) => {
      const matchesTab = filter === 'all' || ord.status === filter;
      if (!matchesTab) return false;
      if (!q) return true;
      const haystack = [
        ord.customerName,
        ord.flat,
        ord.apartment,
        ...ord.items.map((i) => `${i.name} ${translateGarmentName(i.name, language)} ${i.service}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [orders, filter, search, language]);

  const remainingDeliveries = orders.filter((o) => o.status !== 'delivered');
  const remainingUnpaid = remainingDeliveries.reduce(
    (s, o) => s + Math.max(0, o.totalAmount - o.paidAmount),
    0
  );

  return (
    <div className="flex flex-col w-full pt-4 pb-28 px-4 space-y-4">
      {/* Clean Header */}
      <div className="flex items-baseline justify-between">
        <h1 className="font-serif text-[26px] leading-tight text-[#0F2942]">{t.orders.title}</h1>
        <span className="text-[12px] text-[#64748B] tabular-nums">
          {remainingDeliveries.length} {t.orders.open} · ₹{remainingUnpaid} {t.orders.due}
        </span>
      </div>

      {/* Search Bar */}
      <div className="relative flex items-center">
        <Search className="w-4 h-4 absolute left-3.5 text-[#64748B] pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.orders.searchPlaceholder}
          className="w-full bg-white text-[#0F2942] text-[13px] pl-10 pr-9 py-2.5 rounded-lg border border-[#E6E4E0] focus:outline-none focus:border-[#0D7377] placeholder:text-[#64748B]"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Clear search"
            className="absolute right-2.5 text-[#64748B] hover:text-[#0F2942] p-1"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter Pills (Teal Active Pill) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {(
          [
            { key: 'all', label: `${t.orders.all} (${counts.all})` },
            { key: 'pending', label: `${t.orders.pending} (${counts.pending})` },
            { key: 'ready', label: `${t.orders.ready} (${counts.ready})` },
            { key: 'delivered', label: `${t.orders.delivered} (${counts.delivered})` },
          ] as Array<{ key: FilterKey; label: string }>
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors border ${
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

      {/* Clean 2-Line Checklist Cards */}
      {visibleOrders.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E6E4E0] py-12 px-4 flex flex-col items-center text-center">
          <p className="text-[15px] font-medium text-[#0F2942]">{t.orders.noMatchesTitle}</p>
          <p className="text-[12px] text-[#64748B] mt-1">{t.orders.noMatchesSub}</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFilter('all');
            }}
            className="mt-3.5 px-3.5 py-1.5 bg-white hover:bg-[#FAF9F7] border border-[#E6E4E0] text-[#0F2942] rounded-lg text-[12px] font-medium"
          >
            {t.orders.resetFilters}
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E6E4E0] divide-y divide-[#E6E4E0] overflow-hidden">
          {visibleOrders.map((order) => {
            const isDelivered = order.status === 'delivered';
            const unpaid = Math.max(0, order.totalAmount - order.paidAmount);
            const itemSummary = order.items
              .map((i) => `${i.quantity} ${translateGarmentName(i.name, language)}`)
              .join(', ');
            const isOverdue = order.isOverdue && unpaid > 0;
            const translatedDue = translateDueTimeLabel(order.dueTimeLabel, language);

            return (
              <div
                key={order.id}
                className={`p-4 flex items-center justify-between gap-3 transition-colors hover:bg-[#FAF9F7]/70 ${
                  isDelivered ? 'opacity-60' : ''
                }`}
              >
                {/* Left: Checkbox + Strict 2-Line Hierarchy */}
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      onCycleOrderStatus(order.id, isDelivered ? 'ready' : 'delivered')
                    }
                    aria-label={isDelivered ? 'Mark undelivered' : 'Mark delivered'}
                    className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors ${
                      isDelivered
                        ? 'bg-[#0D7377] text-white border border-[#0D7377]'
                        : 'border border-[#CBD5E1] bg-white hover:border-[#0D7377]'
                    }`}
                  >
                    {isDelivered && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                  </button>

                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={`text-[14px] font-semibold truncate ${
                          isDelivered ? 'line-through text-[#64748B]' : 'text-[#0F2942]'
                        }`}
                      >
                        {order.customerName}
                      </span>
                      <span className="text-[12px] text-[#64748B] shrink-0">· {order.flat}</span>
                    </div>

                    <p className="text-[12px] text-[#64748B] mt-0.5 truncate">
                      {itemSummary} ·{' '}
                      {isOverdue ? (
                        <span className="text-[#B91C1C] font-medium">{translatedDue}</span>
                      ) : isDelivered && unpaid === 0 ? (
                        t.orders.settled
                      ) : (
                        translatedDue
                      )}
                    </p>
                  </div>
                </div>

                {/* Right: Amount + Single Status Button + Understated WhatsApp Icon */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-serif text-[18px] tracking-tight tabular-nums text-[#0F2942]">
                    ₹{unpaid > 0 ? unpaid : order.totalAmount}
                  </span>

                  {!isDelivered && (
                    <button
                      type="button"
                      onClick={() =>
                        onCycleOrderStatus(
                          order.id,
                          order.status === 'pending' ? 'ready' : 'delivered'
                        )
                      }
                      className="px-2.5 py-1 rounded-md bg-white hover:bg-[#FAF9F7] border border-[#E6E4E0] text-[#0F2942] text-[12px] font-medium transition-colors"
                    >
                      {order.status === 'pending' ? t.orders.readyBtn : t.orders.deliver}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onOpenWhatsAppPreview({
                        customerName: order.customerName,
                        flat: order.flat,
                        phone: order.phone,
                        pendingAmount: unpaid > 0 ? unpaid : order.totalAmount,
                        itemsSummary: itemSummary,
                      })
                    }
                    aria-label={`WhatsApp reminder for ${order.customerName}`}
                    title="WhatsApp Reminder"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#0D7377] hover:bg-[#E8F5F5] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Minimal Route Audio Footer */}
      <div className="p-3.5 rounded-xl bg-white border border-[#E6E4E0] flex items-center justify-between gap-2">
        <span className="text-[12px] text-[#64748B]">
          {t.orders.routeAudioPrompt}
        </span>
        <button
          type="button"
          onClick={onPlayRouteBriefing}
          className="text-[12px] font-semibold text-[#0D7377] hover:underline shrink-0"
        >
          {t.orders.playRouteAudio}
        </button>
      </div>
    </div>
  );
};

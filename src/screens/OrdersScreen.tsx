import React, { useMemo, useState } from 'react';
import { Check, MessageCircle, Search, SearchX, Truck, X } from 'lucide-react';
import { Order, OrderStatus, WhatsAppReminderDraft } from '../types/sol';

interface OrdersScreenProps {
  orders: Order[];
  onCycleOrderStatus: (orderId: string, explicitNext?: OrderStatus) => void;
  onPlayRouteBriefing: () => void;
  onOpenWhatsAppPreview: (draft: WhatsAppReminderDraft) => void;
}

type FilterKey = 'all' | OrderStatus;

export const OrdersScreen: React.FC<OrdersScreenProps> = ({
  orders,
  onCycleOrderStatus,
  onPlayRouteBriefing,
  onOpenWhatsAppPreview,
}) => {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [search, setSearch] = useState('');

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
        ...ord.items.map((i) => `${i.name} ${i.service}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [orders, filter, search]);

  const remainingDeliveries = orders.filter((o) => o.status !== 'delivered');
  const remainingUnpaid = remainingDeliveries.reduce(
    (s, o) => s + Math.max(0, o.totalAmount - o.paidAmount),
    0
  );

  return (
    <div className="flex flex-col w-full pt-4 pb-28 px-4 space-y-4">
      {/* Editorial Header */}
      <div className="pb-3.5 flex items-end justify-between border-b border-[#E7E4DF]">
        <div>
          <h1 className="font-serif text-[28px] leading-tight text-on-surface">Orders</h1>
          <p className="text-[12px] text-secondary mt-0.5">
            {orders.length} orders scheduled in register
          </p>
        </div>
        <span className="text-[11px] font-semibold text-secondary uppercase tracking-wider">
          Daily Run
        </span>
      </div>

      {/* Search Bar */}
      <div className="relative flex items-center">
        <Search className="w-4 h-4 absolute left-3.5 text-secondary pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer, flat no., garment..."
          className="w-full bg-white text-on-surface text-[13px] pl-10 pr-9 py-2.5 rounded-lg border border-[#E7E4DF] focus:outline-none focus:border-primary placeholder:text-secondary/75"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Clear search"
            className="absolute right-2.5 text-secondary hover:text-on-surface p-1"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Stitch Borderless Filter Pills (All, Pending, Ready, Delivered) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {(
          [
            { key: 'all', label: `All (${counts.all})` },
            { key: 'pending', label: `Pending (${counts.pending})` },
            { key: 'ready', label: `Ready (${counts.ready})` },
            { key: 'delivered', label: `Delivered (${counts.delivered})` },
          ] as Array<{ key: FilterKey; label: string }>
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors ${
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

      {/* Clean Stitch Checklist Stream */}
      {visibleOrders.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E7E4DF] py-12 px-4 flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-[#F9F8F6] border border-[#E7E4DF] flex items-center justify-center text-secondary mb-3">
            <SearchX className="w-5 h-5" />
          </div>
          <p className="font-serif text-[18px] text-on-surface">No orders matched</p>
          <p className="text-[13px] text-secondary mt-1 max-w-xs">
            Try searching by flat number (e.g., &ldquo;3B&rdquo;) or reset filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFilter('all');
            }}
            className="mt-4 px-4 py-2 bg-[#F9F8F6] hover:bg-surface-container-low border border-[#E7E4DF] text-on-surface rounded-lg text-[13px] font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E7E4DF] divide-y divide-[#E7E4DF] overflow-hidden">
          {visibleOrders.map((order) => {
            const isDelivered = order.status === 'delivered';
            const unpaid = Math.max(0, order.totalAmount - order.paidAmount);
            const itemSummary = order.items
              .map((i) => `${i.quantity} ${i.name}`)
              .join(', ');

            return (
              <div
                key={order.id}
                className={`p-4 flex items-center justify-between gap-3 transition-colors hover:bg-[#F9F8F6]/60 ${
                  isDelivered ? 'opacity-65' : ''
                }`}
              >
                {/* Left: Checkbox + 2 Clean Lines */}
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      onCycleOrderStatus(order.id, isDelivered ? 'ready' : 'delivered')
                    }
                    aria-label={isDelivered ? 'Mark undelivered' : 'Mark delivered'}
                    className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors ${
                      isDelivered
                        ? 'bg-primary text-white border border-primary'
                        : 'border border-outline/60 bg-white hover:border-primary'
                    }`}
                  >
                    {isDelivered && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                  </button>

                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={`text-[14px] font-semibold truncate ${
                          isDelivered ? 'line-through text-secondary' : 'text-on-surface'
                        }`}
                      >
                        {order.customerName}
                      </span>
                      <span className="text-[12px] text-secondary shrink-0">· {order.flat}</span>
                    </div>

                    <p
                      className={`text-[12px] mt-0.5 truncate ${
                        order.isOverdue && unpaid > 0 ? 'text-error font-medium' : 'text-secondary'
                      }`}
                    >
                      {itemSummary} ·{' '}
                      {isDelivered && unpaid === 0 ? 'Settled' : order.dueTimeLabel}
                    </p>
                  </div>
                </div>

                {/* Right: Editorial Serif Amount + Single Contextual Action + WhatsApp Icon */}
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-serif text-[19px] tracking-tight tabular-nums ${
                      unpaid === 0
                        ? 'text-tertiary'
                        : order.isOverdue
                          ? 'text-primary font-semibold'
                          : 'text-on-surface'
                    }`}
                  >
                    ₹{unpaid > 0 ? unpaid : order.totalAmount}
                  </span>

                  {isDelivered && unpaid === 0 ? (
                    <span className="text-[12px] font-medium text-tertiary px-1.5">Paid</span>
                  ) : !isDelivered ? (
                    <button
                      type="button"
                      onClick={() =>
                        onCycleOrderStatus(
                          order.id,
                          order.status === 'pending' ? 'ready' : 'delivered'
                        )
                      }
                      className="px-2.5 py-1 rounded-md bg-[#F9F8F6] hover:bg-surface-container-low border border-[#E7E4DF] text-on-surface text-[12px] font-semibold transition-colors"
                    >
                      {order.status === 'pending' ? 'Ready' : 'Hand Over'}
                    </button>
                  ) : null}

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
                    title="Preview WhatsApp & UPI QR"
                    className="w-8 h-8 rounded-lg bg-[#F9F8F6] hover:bg-primary-fixed border border-[#E7E4DF] flex items-center justify-center text-secondary hover:text-primary transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Editorial Route Summary Ribbon */}
      <div className="p-4 rounded-xl bg-white border border-[#E7E4DF] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Truck className="w-4 h-4 text-secondary shrink-0" />
          <div className="text-[12px] text-on-surface truncate">
            <span className="font-semibold">
              {remainingDeliveries.length}{' '}
              {remainingDeliveries.length === 1 ? 'order' : 'orders'} left to deliver
            </span>
            <span className="text-secondary ml-1 tabular-nums">
              · ₹{remainingUnpaid} pending
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onPlayRouteBriefing}
          className="px-3 py-1.5 rounded-lg bg-[#F9F8F6] hover:bg-surface-container-low border border-[#E7E4DF] text-on-surface text-[12px] font-semibold shrink-0"
        >
          Route Audio
        </button>
      </div>
    </div>
  );
};

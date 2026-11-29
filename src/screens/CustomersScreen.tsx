import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Check,
  ChevronUp,
  Edit3,
  Mic,
  Phone,
  Search,
  Send,
  Wallet,
} from 'lucide-react';
import {
  Customer,
  Order,
  Payment,
  WhatsAppReminderDraft,
} from '../types/sol';

interface CustomersScreenProps {
  customers: Customer[];
  orders: Order[];
  payments: Payment[];
  selectedCustomerId: string | null;
  onSelectCustomer: (id: string | null) => void;
  onUpdateCustomerPhone: (customerId: string, phone: string) => void;
  onOpenVoiceOrderForCustomer: (customerName: string) => void;
  onOpenHisabTab: () => void;
  onOpenWhatsAppPreview: (draft: WhatsAppReminderDraft) => void;
  onNotify: (msg: string) => void;
}

type CustomerFilter = 'all' | 'udhar' | 'apartment' | 'frequent';

export const CustomersScreen: React.FC<CustomersScreenProps> = ({
  customers,
  orders,
  payments,
  selectedCustomerId,
  onSelectCustomer,
  onUpdateCustomerPhone,
  onOpenVoiceOrderForCustomer,
  onOpenHisabTab,
  onOpenWhatsAppPreview,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<CustomerFilter>('all');
  const [editingPhoneForId, setEditingPhoneForId] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState('');

  const totalActiveUdhar = useMemo(
    () => customers.reduce((s, c) => s + c.balance, 0),
    [customers]
  );
  const udharCount = useMemo(
    () => customers.filter((c) => c.balance > 0).length,
    [customers]
  );

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = customers.filter((c) => {
      if (!q) return true;
      return `${c.name} ${c.flat} ${c.apartment} ${c.phone}`.toLowerCase().includes(q);
    });

    if (filter === 'udhar') {
      list = list.filter((c) => c.balance > 0);
    } else if (filter === 'apartment') {
      list = [...list].sort((a, b) => a.apartment.localeCompare(b.apartment));
    } else if (filter === 'frequent') {
      list = [...list].sort((a, b) => b.ordersCount - a.ordersCount);
    }

    return list;
  }, [customers, search, filter]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) ?? null,
    [customers, selectedCustomerId]
  );

  const selectedOrders = useMemo(
    () =>
      selectedCustomer
        ? orders.filter((o) => o.customerId === selectedCustomer.id)
        : [],
    [orders, selectedCustomer]
  );

  const selectedPayments = useMemo(
    () =>
      selectedCustomer
        ? payments.filter((p) => p.customerId === selectedCustomer.id)
        : [],
    [payments, selectedCustomer]
  );

  const apartmentStats = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of customers) {
      map.set(c.apartment, (map.get(c.apartment) ?? 0) + 1);
    }
    const total = Math.max(1, customers.length);
    return Array.from(map.entries()).map(([name, count]) => ({
      name,
      count,
      pct: Math.round((count / total) * 100),
    }));
  }, [customers]);

  const handleSavePhone = (customerId: string) => {
    onUpdateCustomerPhone(customerId, phoneInput);
    setEditingPhoneForId(null);
  };

  return (
    <div className="flex flex-col w-full pt-4 pb-28 px-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-0.5">
        <div className="flex items-baseline justify-between">
          <h1 className="font-serif text-[28px] leading-tight text-on-surface">Customers</h1>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
            {customers.length} regular accounts
          </span>
        </div>
        <p className="text-[12px] text-secondary">
          Directory, order history &amp; credit ledger for neighborhood apartments
        </p>
      </div>

      {/* Total Active Udhar Card */}
      <div className="bg-white rounded-xl p-5 border border-[#E7E4DF] flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold uppercase text-secondary tracking-wider">
            Total Active Udhar
          </span>
          <div className="flex items-baseline gap-2.5">
            <span className="font-serif text-[36px] leading-none tracking-tight text-primary tabular-nums">
              ₹{totalActiveUdhar.toLocaleString('en-IN')}
            </span>
            <span className="text-[12px] text-secondary">
              due across {udharCount} {udharCount === 1 ? 'account' : 'accounts'}
            </span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-lg bg-[#F9F8F6] border border-[#E7E4DF] flex items-center justify-center text-secondary">
          <Wallet className="w-5 h-5" />
        </div>
      </div>

      {/* Search & Filter Pills */}
      <div className="space-y-2.5">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-3.5 text-secondary pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search flat, name, or phone..."
            className="w-full bg-white text-on-surface placeholder:text-secondary text-[14px] pl-10 pr-10 py-2.5 rounded-lg border border-[#E7E4DF] focus:outline-none focus:border-primary"
          />
          <button
            type="button"
            onClick={() => onOpenVoiceOrderForCustomer('')}
            aria-label="Voice search or order"
            className="absolute right-2.5 p-1 text-secondary hover:text-primary"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold shrink-0 ${
              filter === 'all'
                ? 'bg-on-surface text-white'
                : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
            }`}
          >
            All ({customers.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('udhar')}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold shrink-0 flex items-center gap-1.5 ${
              filter === 'udhar'
                ? 'bg-on-surface text-white'
                : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Has Udhar ({udharCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('apartment')}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold shrink-0 ${
              filter === 'apartment'
                ? 'bg-on-surface text-white'
                : 'bg-surface-container-low text-secondary hover:text-on-surface'
            }`}
          >
            Apartment Wise
          </button>
          <button
            type="button"
            onClick={() => setFilter('frequent')}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold shrink-0 ${
              filter === 'frequent'
                ? 'bg-on-surface text-white'
                : 'bg-surface-container-low text-secondary hover:text-on-surface'
            }`}
          >
            Frequent
          </button>
        </div>
      </div>

      {/* Customer Detail View (Order & Payment History + Safe Call / Inline Phone Edit) */}
      {selectedCustomer && (
        <div className="bg-white rounded-xl border border-[#E7E4DF] overflow-hidden">
          <div className="px-5 py-3 border-b border-[#E7E4DF] flex items-center justify-between bg-[#F9F8F6]">
            <div className="flex items-center gap-2">
              <BadgeCheck className="w-4 h-4 text-primary" />
              <span className="text-[11px] font-semibold uppercase text-secondary tracking-wider">
                Active Ledger · {selectedCustomer.name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSelectCustomer(null)}
              aria-label="Minimize customer detail"
              className="text-secondary hover:text-on-surface p-1"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-primary-fixed text-primary border border-[#E7E4DF] flex items-center justify-center font-serif text-[18px] font-semibold shrink-0">
                  {selectedCustomer.name.replace(/^Dr\.\s*/i, '')[0]}
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-[20px] text-on-surface">
                      {selectedCustomer.name}
                    </span>
                    <span className="text-secondary text-[12px] font-medium">
                      {selectedCustomer.flat}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[12px] text-secondary mt-0.5">
                    <span>
                      {selectedCustomer.apartment}
                      {selectedCustomer.phone
                        ? ` · +91 ${selectedCustomer.phone}`
                        : ' · No phone saved'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPhoneInput(selectedCustomer.phone);
                        setEditingPhoneForId(
                          editingPhoneForId === selectedCustomer.id ? null : selectedCustomer.id
                        );
                      }}
                      aria-label="Edit customer phone"
                      className="text-primary hover:underline inline-flex items-center gap-0.5 font-medium"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>{selectedCustomer.phone ? 'Edit' : 'Add'}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] font-semibold uppercase text-secondary block">
                  Current Udhar
                </span>
                <span
                  className={`font-serif text-[24px] tracking-tight tabular-nums ${
                    selectedCustomer.balance > 0 ? 'text-primary' : 'text-tertiary'
                  }`}
                >
                  ₹{selectedCustomer.balance}
                </span>
              </div>
            </div>

            {/* Inline Phone Editor (Triggered by Add/Edit or Empty-Phone Call) */}
            {editingPhoneForId === selectedCustomer.id && (
              <div className="bg-[#F9F8F6] border border-[#E7E4DF] rounded-lg p-3 flex items-center gap-2">
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="10-digit mobile e.g. 9840123456"
                  className="flex-1 bg-white border border-[#E7E4DF] rounded-md px-3 py-1.5 text-[13px] tabular-nums focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => handleSavePhone(selectedCustomer.id)}
                  className="px-3 py-1.5 rounded-md bg-primary text-white text-[12px] font-semibold"
                >
                  Save
                </button>
              </div>
            )}

            {/* 3 Calm Action Buttons: Call, WhatsApp Preview, Voice Order */}
            <div className="grid grid-cols-3 gap-2.5">
              {selectedCustomer.phone ? (
                <a
                  href={`tel:+91${selectedCustomer.phone}`}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-[#E7E4DF] bg-white hover:bg-[#F9F8F6] text-on-surface min-h-[42px]"
                >
                  <Phone className="w-4 h-4 text-secondary" />
                  <span className="text-[12px] font-semibold">Call</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPhoneInput('');
                    setEditingPhoneForId(selectedCustomer.id);
                    onNotify(
                      `No phone saved for ${selectedCustomer.name} — enter mobile number below.`
                    );
                  }}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-[#E7E4DF] bg-white hover:bg-[#F9F8F6] text-on-surface min-h-[42px]"
                >
                  <Phone className="w-4 h-4 text-secondary" />
                  <span className="text-[12px] font-semibold">Call</span>
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  onOpenWhatsAppPreview({
                    customerName: selectedCustomer.name,
                    flat: selectedCustomer.flat,
                    phone: selectedCustomer.phone,
                    pendingAmount: selectedCustomer.balance,
                    itemsSummary: selectedCustomer.lastActivityLabel,
                  })
                }
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-[#E7E4DF] bg-white hover:bg-[#F9F8F6] text-on-surface min-h-[42px]"
              >
                <Send className="w-4 h-4 text-tertiary" />
                <span className="text-[12px] font-semibold">WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenVoiceOrderForCustomer(selectedCustomer.name)}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-primary-container hover:bg-primary text-white min-h-[42px]"
              >
                <Mic className="w-4 h-4" />
                <span className="text-[12px] font-semibold">Order</span>
              </button>
            </div>

            {/* Order & Payment History */}
            <div className="divide-y divide-[#E7E4DF]">
              <div className="flex items-center justify-between pb-2">
                <span className="text-[11px] font-semibold uppercase text-secondary tracking-wider">
                  Recent Orders &amp; Payments
                </span>
                <button
                  type="button"
                  onClick={onOpenHisabTab}
                  className="text-[12px] text-primary font-semibold hover:underline"
                >
                  View Ledger
                </button>
              </div>

              {selectedOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="flex items-center justify-between py-2.5 text-[13px]"
                >
                  <span className="text-on-surface truncate pr-3">
                    {ord.items.map((i) => `${i.quantity} ${i.name} (${i.service})`).join(', ')} ·{' '}
                    <span className="capitalize text-secondary text-[12px]">{ord.status}</span>
                  </span>
                  <span className="font-serif text-[16px] text-on-surface tabular-nums shrink-0">
                    ₹{ord.totalAmount}
                  </span>
                </div>
              ))}

              {selectedPayments.map((pay) => (
                <div
                  key={pay.id}
                  className="flex items-center justify-between py-2.5 text-[12px]"
                >
                  <span className="text-secondary flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                    {pay.method} Rec&apos;d · {pay.timeLabel}
                  </span>
                  <span className="font-serif text-[15px] font-medium text-tertiary tabular-nums">
                    -₹{pay.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* All Resident Accounts */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <span className="text-[11px] font-semibold uppercase text-secondary tracking-wider">
            All Resident Accounts
          </span>
          <span className="text-[11px] text-secondary">Sorted by Recent Activity</span>
        </div>

        {filteredCustomers.map((cust) => {
          const isSelected = cust.id === selectedCustomerId;
          return (
            <button
              key={cust.id}
              type="button"
              onClick={() => onSelectCustomer(isSelected ? null : cust.id)}
              className={`w-full text-left bg-white rounded-xl p-4 border transition-colors flex items-center justify-between gap-3 ${
                isSelected ? 'border-primary' : 'border-[#E7E4DF] hover:border-outline/60'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#F9F8F6] border border-[#E7E4DF] flex items-center justify-center font-serif text-[16px] text-on-surface shrink-0">
                  {cust.name.replace(/^Dr\.\s*/i, '')[0]}
                </div>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-[17px] text-on-surface truncate">
                      {cust.name}
                    </span>
                    <span className="text-secondary text-[12px] shrink-0">{cust.flat}</span>
                  </div>
                  <span className="text-[12px] text-secondary truncate block mt-0.5">
                    {cust.lastActivityLabel}
                  </span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span
                  className={`font-serif text-[18px] tracking-tight tabular-nums block leading-tight ${
                    cust.balance === 0
                      ? 'text-tertiary'
                      : cust.isOverdue
                        ? 'text-error'
                        : 'text-primary'
                  }`}
                >
                  ₹{cust.balance.toFixed(2)}
                </span>
                <span
                  className={`text-[11px] inline-flex items-center gap-0.5 ${
                    cust.balance === 0
                      ? 'text-tertiary'
                      : cust.isOverdue
                        ? 'text-error font-medium'
                        : 'text-primary'
                  }`}
                >
                  {cust.balance === 0 ? (
                    <>
                      Clear <Check className="w-3 h-3" />
                    </>
                  ) : cust.isOverdue ? (
                    'Overdue'
                  ) : (
                    'Due'
                  )}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Apartment Route Distribution */}
      {apartmentStats.length > 0 && (
        <div className="bg-white rounded-xl p-5 border border-[#E7E4DF] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-serif text-[16px] text-on-surface">
              Apartment Route Distribution
            </span>
            <span className="text-[11px] font-semibold uppercase text-secondary">
              {apartmentStats.length} Complexes
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#EFECE6] overflow-hidden flex">
            {apartmentStats.map((apt, idx) => {
              const colors = ['bg-primary', 'bg-outline', 'bg-tertiary', 'bg-secondary'];
              return (
                <div
                  key={apt.name}
                  className={`h-full ${colors[idx % colors.length]}`}
                  style={{ width: `${apt.pct}%` }}
                />
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-2 text-[12px] text-secondary pt-0.5">
            {apartmentStats.map((apt, idx) => {
              const dots = ['bg-primary', 'bg-outline', 'bg-tertiary', 'bg-secondary'];
              return (
                <div key={apt.name} className="flex items-center gap-1.5 truncate">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${dots[idx % dots.length]}`} />
                  <span className="truncate">
                    {apt.name} ({apt.count})
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

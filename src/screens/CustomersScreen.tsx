import React, { useMemo, useState } from 'react';
import {
  ChevronUp,
  Edit3,
  Mic,
  Phone,
  Search,
  Send,
} from 'lucide-react';
import {
  getTranslations,
  translateGarmentName,
  translateOrderStatus,
  translatePaymentMethod,
} from '../services/i18n';
import {
  Customer,
  Order,
  Payment,
  SpokenLanguageCode,
  WhatsAppReminderDraft,
} from '../types/sol';

interface CustomersScreenProps {
  customers: Customer[];
  orders: Order[];
  payments: Payment[];
  language: SpokenLanguageCode;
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
  language,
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
  const t = getTranslations(language);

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

  const handleSavePhone = (customerId: string) => {
    onUpdateCustomerPhone(customerId, phoneInput);
    setEditingPhoneForId(null);
  };

  return (
    <div className="flex flex-col w-full pt-4 pb-28 px-4 space-y-4">
      {/* Header */}
      <div className="flex items-baseline justify-between">
        <h1 className="font-serif text-[26px] leading-tight text-[#0F2942]">{t.customers.title}</h1>
        <span className="text-[12px] text-[#64748B] tabular-nums">
          {customers.length} {t.customers.accounts} · ₹{totalActiveUdhar.toLocaleString('en-IN')} {t.customers.due}
        </span>
      </div>

      {/* Search & Filter Pills */}
      <div className="space-y-2.5">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-3.5 text-[#64748B] pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.customers.searchPlaceholder}
            className="w-full bg-white text-[#0F2942] placeholder:text-[#64748B] text-[13px] pl-10 pr-10 py-2.5 rounded-lg border border-[#E6E4E0] focus:outline-none focus:border-[#0D7377]"
          />
          <button
            type="button"
            onClick={() => onOpenVoiceOrderForCustomer('')}
            aria-label="Voice search or order"
            className="absolute right-2.5 p-1 text-[#64748B] hover:text-[#0D7377]"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(
            [
              { key: 'all', label: `${t.customers.all} (${customers.length})` },
              { key: 'udhar', label: `${t.customers.dueFilter} (${udharCount})` },
              { key: 'apartment', label: t.customers.apartment },
              { key: 'frequent', label: t.customers.frequent },
            ] as Array<{ key: CustomerFilter; label: string }>
          ).map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                className={`px-2.5 py-1.5 rounded-full text-[12px] font-medium shrink-0 border transition-colors ${
                  active
                    ? 'bg-[#0D7377] text-white border-[#0D7377]'
                    : 'bg-white text-[#64748B] border-[#E6E4E0] hover:text-[#0F2942]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Uncluttered Customer Detail Card */}
      {selectedCustomer && (
        <div className="bg-white rounded-xl border border-[#E6E4E0] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-2">
                <h2 className="font-serif text-[20px] text-[#0F2942]">
                  {selectedCustomer.name}
                </h2>
                <span className="text-[12px] text-[#64748B]">· {selectedCustomer.flat}</span>
              </div>

              <div className="flex items-center gap-1.5 text-[12px] text-[#64748B] mt-0.5">
                <span>
                  {selectedCustomer.apartment}
                  {selectedCustomer.phone
                    ? ` · +91 ${selectedCustomer.phone}`
                    : ` · ${t.customers.noPhone}`}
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
                  className="text-[#0D7377] hover:underline inline-flex items-center gap-0.5 font-medium"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>{selectedCustomer.phone ? t.customers.edit : t.customers.add}</span>
                </button>
              </div>
            </div>

            <div className="flex items-start gap-2 shrink-0">
              <div className="text-right">
                <span className="text-[10px] font-medium uppercase text-[#64748B] block">
                  {t.customers.balance}
                </span>
                <span className="font-serif text-[22px] tracking-tight tabular-nums text-[#0F2942]">
                  ₹{selectedCustomer.balance}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectCustomer(null)}
                aria-label="Minimize customer detail"
                className="text-[#64748B] hover:text-[#0F2942] p-1 -mr-1"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>
          </div>

          {editingPhoneForId === selectedCustomer.id && (
            <div className="flex items-center gap-2 pt-1">
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder={t.customers.phonePlaceholder}
                className="flex-1 bg-[#FAF9F7] border border-[#E6E4E0] rounded-lg px-3 py-1.5 text-[13px] tabular-nums focus:outline-none focus:border-[#0D7377]"
              />
              <button
                type="button"
                onClick={() => handleSavePhone(selectedCustomer.id)}
                className="px-3 py-1.5 rounded-lg bg-[#0D7377] text-white text-[12px] font-semibold"
              >
                {t.customers.save}
              </button>
            </div>
          )}

          {/* Action Row */}
          <div className="grid grid-cols-3 gap-2">
            {selectedCustomer.phone ? (
              <a
                href={`tel:+91${selectedCustomer.phone}`}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-[#E6E4E0] bg-white hover:bg-[#FAF9F7] text-[#0F2942] min-h-[40px]"
              >
                <Phone className="w-3.5 h-3.5 text-[#64748B]" />
                <span className="text-[12px] font-medium">{t.customers.call}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPhoneInput('');
                  setEditingPhoneForId(selectedCustomer.id);
                  onNotify(
                    `No phone saved for ${selectedCustomer.name} — enter mobile number above.`
                  );
                }}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-[#E6E4E0] bg-white hover:bg-[#FAF9F7] text-[#0F2942] min-h-[40px]"
              >
                <Phone className="w-3.5 h-3.5 text-[#64748B]" />
                <span className="text-[12px] font-medium">{t.customers.call}</span>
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
              className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg border border-[#E6E4E0] bg-white hover:bg-[#FAF9F7] text-[#0F2942] min-h-[40px]"
            >
              <Send className="w-3.5 h-3.5 text-[#64748B]" />
              <span className="text-[12px] font-medium truncate">{t.customers.whatsapp}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenVoiceOrderForCustomer(selectedCustomer.name)}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#0D7377] hover:bg-[#0A5C5F] text-white min-h-[40px]"
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="text-[12px] font-semibold">{t.customers.order}</span>
            </button>
          </div>

          {/* Order & Payment History */}
          <div className="divide-y divide-[#E6E4E0] pt-1 border-t border-[#E6E4E0]">
            <div className="flex items-center justify-between py-2">
              <span className="text-[11px] font-medium uppercase text-[#64748B] tracking-wider">
                {t.customers.history}
              </span>
              <button
                type="button"
                onClick={onOpenHisabTab}
                className="text-[12px] text-[#0D7377] font-medium hover:underline"
              >
                {t.customers.openHisab}
              </button>
            </div>

            {selectedOrders.map((ord) => (
              <div
                key={ord.id}
                className="flex items-center justify-between py-2.5 text-[13px]"
              >
                <span className="text-[#0F2942] truncate pr-3">
                  {ord.items
                    .map((i) => `${i.quantity} ${translateGarmentName(i.name, language)}`)
                    .join(', ')}{' '}
                  <span className="text-[#64748B] text-[12px]">
                    · {translateOrderStatus(ord.status, language)}
                  </span>
                </span>
                <span className="font-serif text-[15px] text-[#0F2942] tabular-nums shrink-0">
                  ₹{ord.totalAmount}
                </span>
              </div>
            ))}

            {selectedPayments.map((pay) => (
              <div
                key={pay.id}
                className="flex items-center justify-between py-2.5 text-[12px]"
              >
                <span className="text-[#64748B]">
                  {translatePaymentMethod(pay.method, language)} {t.customers.received} · {pay.timeLabel}
                </span>
                <span className="font-serif text-[15px] font-medium text-[#0D7377] tabular-nums">
                  -₹{pay.amount}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Clean 2-Line Customer Directory Rows */}
      <div className="bg-white rounded-xl border border-[#E6E4E0] divide-y divide-[#E6E4E0] overflow-hidden">
        {filteredCustomers.map((cust) => {
          const isSelected = cust.id === selectedCustomerId;
          return (
            <button
              key={cust.id}
              type="button"
              onClick={() => onSelectCustomer(isSelected ? null : cust.id)}
              className={`w-full text-left p-4 transition-colors flex items-center justify-between gap-3 ${
                isSelected ? 'bg-[#E8F5F5]/50' : 'hover:bg-[#FAF9F7]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[14px] font-semibold text-[#0F2942] truncate">
                    {cust.name}
                  </span>
                  <span className="text-[12px] text-[#64748B] shrink-0">· {cust.flat}</span>
                </div>
                <span className="text-[12px] text-[#64748B] truncate block mt-0.5">
                  {cust.lastActivityLabel}
                </span>
              </div>

              <div className="text-right shrink-0">
                <span className="font-serif text-[18px] tracking-tight tabular-nums text-[#0F2942] block leading-tight">
                  ₹{cust.balance}
                </span>
                {cust.balance === 0 ? (
                  <span className="text-[11px] text-[#64748B]">{t.customers.settled}</span>
                ) : cust.isOverdue ? (
                  <span className="text-[11px] text-[#B91C1C] font-medium inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" />
                    {t.customers.overdue}
                  </span>
                ) : (
                  <span className="text-[11px] text-[#B45309]">{t.customers.dueFilter}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

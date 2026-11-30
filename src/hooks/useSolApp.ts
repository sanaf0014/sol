import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateDailyBriefing } from '../services/briefingService';
import { canCommitVoiceIntent } from '../services/localVoiceParser';
import {
  clearAllWorkspaceData,
  loadPersistedState,
  resetToSeedData,
  savePersistedState,
  SolPersistedState,
} from '../services/storageService';
import {
  AppTab,
  BusinessProfile,
  Customer,
  Order,
  OrderStatus,
  OverlayScreen,
  Payment,
  PaymentMethod,
  SpokenLanguageCode,
  VoiceIntentResult,
  WhatsAppReminderDraft,
} from '../types/sol';
import { useSpeechSynthesis } from './useSpeechSynthesis';

export interface ActiveBanner {
  id: number;
  message: string;
  canUndo: boolean;
}

function recalculateCustomers(
  customers: Customer[],
  orders: Order[],
  payments: Payment[]
): Customer[] {
  return customers.map((cust) => {
    const custOrders = orders.filter((o) => o.customerId === cust.id);
    const custPayments = payments.filter((p) => p.customerId === cust.id);

    const ordersTotal = custOrders.reduce((s, o) => s + o.totalAmount, 0);
    const paymentsTotal = custPayments.reduce((s, p) => s + p.amount, 0);

    const baselineBilled = Math.max(ordersTotal, cust.totalBilled);
    const computedOrderUnpaid = custOrders.reduce(
      (s, o) => s + Math.max(0, o.totalAmount - o.paidAmount),
      0
    );

    const hasOverdueOrder = custOrders.some(
      (o) => o.isOverdue && o.totalAmount > o.paidAmount
    );
    const maxOverdueDays = custOrders.reduce(
      (m, o) => (o.totalAmount > o.paidAmount && o.overdueDays > m ? o.overdueDays : m),
      0
    );

    const latestOrder = custOrders[0];
    const lastActivityLabel = latestOrder
      ? `Today • ${latestOrder.items.map((i) => `${i.quantity} ${i.name}`).join(', ')}`
      : cust.lastActivityLabel;

    return {
      ...cust,
      totalBilled: Math.max(baselineBilled, ordersTotal),
      totalPaid: Math.max(paymentsTotal, baselineBilled - computedOrderUnpaid),
      balance: computedOrderUnpaid,
      isOverdue: hasOverdueOrder,
      overdueDays: maxOverdueDays,
      ordersCount: Math.max(cust.ordersCount, custOrders.length),
      lastActivityLabel,
    };
  });
}

const BASE_PATH = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

function tabFromPathname(): AppTab {
  if (typeof window === 'undefined') return 'home';
  let path = window.location.pathname;
  if (BASE_PATH && path.toLowerCase().startsWith(BASE_PATH.toLowerCase())) {
    path = path.slice(BASE_PATH.length);
  }
  const clean = path.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (clean === 'orders' || clean === 'customers' || clean === 'hisab') {
    return clean;
  }
  return 'home';
}

export function useSolApp() {
  const [state, setState] = useState<SolPersistedState>(loadPersistedState);
  const [activeTab, setActiveTabState] = useState<AppTab>(tabFromPathname);

  const setActiveTab = useCallback((nextTab: AppTab) => {
    setActiveTabState(nextTab);
    if (typeof window !== 'undefined') {
      const targetPath = nextTab === 'home' ? `${BASE_PATH}/` : `${BASE_PATH}/${nextTab}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setActiveTabState(tabFromPathname());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  const [overlayScreen, setOverlayScreen] = useState<OverlayScreen>('none');
  const [isVoiceSheetOpen, setIsVoiceSheetOpen] = useState(false);
  const [voicePrefillCustomer, setVoicePrefillCustomer] = useState<string | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>('cust-lakshmi');
  const [banner, setBanner] = useState<ActiveBanner | null>(null);
  const [whatsAppDraft, setWhatsAppDraft] = useState<WhatsAppReminderDraft | null>(null);
  const [kpiPulseKey, setKpiPulseKey] = useState(0);

  const undoSnapshotRef = useRef<SolPersistedState | null>(null);
  const bannerTimerRef = useRef<number | null>(null);

  const { isSpeaking, speakEnglish, stopSpeaking } = useSpeechSynthesis(
    state.profile.voiceReadbackEnabled
  );

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  const triggerKpiPulse = useCallback(() => {
    setKpiPulseKey((k) => k + 1);
  }, []);

  const showConfirmationBanner = useCallback(
    (message: string, options?: { speak?: boolean; allowUndo?: boolean; forceSpeak?: boolean }) => {
      if (bannerTimerRef.current) {
        window.clearTimeout(bannerTimerRef.current);
      }
      setBanner({
        id: Date.now(),
        message,
        canUndo: Boolean(options?.allowUndo),
      });
      if (options?.speak !== false) {
        speakEnglish(message, Boolean(options?.forceSpeak));
      }
      bannerTimerRef.current = window.setTimeout(() => {
        setBanner(null);
      }, 6500);
    },
    [speakEnglish]
  );

  const dismissBanner = useCallback(() => {
    setBanner(null);
  }, []);

  const handleUndoLastAction = useCallback(() => {
    if (!undoSnapshotRef.current) return;
    const restored = undoSnapshotRef.current;
    undoSnapshotRef.current = null;
    setState(restored);
    triggerKpiPulse();
    showConfirmationBanner('Last action undone.', { speak: true, allowUndo: false });
  }, [showConfirmationBanner, triggerKpiPulse]);

  const updateProfile = useCallback((patch: Partial<BusinessProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const updateCustomerPhone = useCallback(
    (customerId: string, rawPhone: string) => {
      const cleaned = rawPhone.replace(/\D/g, '').slice(-10);
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === customerId ? { ...c, phone: cleaned } : c
        ),
        orders: prev.orders.map((o) =>
          o.customerId === customerId ? { ...o, phone: cleaned } : o
        ),
      }));
      showConfirmationBanner('Customer mobile number saved.', { speak: false });
    },
    [showConfirmationBanner]
  );

  const setSpokenLanguage = useCallback(
    (lang: SpokenLanguageCode) => {
      updateProfile({ defaultLanguage: lang });
    },
    [updateProfile]
  );

  const openWhatsAppPreview = useCallback((draft: WhatsAppReminderDraft) => {
    setWhatsAppDraft(draft);
  }, []);

  const closeWhatsAppPreview = useCallback(() => {
    setWhatsAppDraft(null);
  }, []);

  const cycleOrderStatus = useCallback(
    (orderId: string, explicitNext?: OrderStatus) => {
      undoSnapshotRef.current = state;
      let announcement = '';

      setState((prev) => {
        const nextOrders = prev.orders.map((ord) => {
          if (ord.id !== orderId) return ord;
          const nextStatus: OrderStatus =
            explicitNext ??
            (ord.status === 'pending'
              ? 'ready'
              : ord.status === 'ready'
                ? 'delivered'
                : 'pending');
          announcement = `Order for ${ord.customerName} (${ord.flat}) marked as ${nextStatus}.`;
          return {
            ...ord,
            status: nextStatus,
            updatedAt: new Date().toISOString(),
          };
        });

        return {
          ...prev,
          orders: nextOrders,
          customers: recalculateCustomers(prev.customers, nextOrders, prev.payments),
        };
      });

      triggerKpiPulse();
      if (announcement) {
        showConfirmationBanner(announcement, { speak: true, allowUndo: true });
      }
    },
    [state, showConfirmationBanner, triggerKpiPulse]
  );

  const recordCustomerPayment = useCallback(
    (customerId: string, amount: number, method: PaymentMethod, specificOrderId?: string) => {
      if (amount <= 0) return;
      undoSnapshotRef.current = state;
      const nowIso = new Date().toISOString();
      const timeLabel = `Today, ${new Date().toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
      })}`;

      let spoken = '';

      setState((prev) => {
        const targetCust = prev.customers.find((c) => c.id === customerId);
        if (!targetCust) return prev;

        let remainingToAllocate = amount;
        const nextOrders = prev.orders.map((ord) => {
          if (ord.customerId !== customerId) return ord;
          if (specificOrderId && ord.id !== specificOrderId) return ord;
          if (remainingToAllocate <= 0) return ord;

          const unpaid = Math.max(0, ord.totalAmount - ord.paidAmount);
          if (unpaid <= 0) return ord;

          const applied = Math.min(unpaid, remainingToAllocate);
          remainingToAllocate -= applied;
          const updatedPaid = ord.paidAmount + applied;
          const settled = updatedPaid >= ord.totalAmount;

          return {
            ...ord,
            paidAmount: updatedPaid,
            hisabStatus: settled ? ('settled' as const) : ('partial' as const),
            paymentMethod: method,
            isOverdue: settled ? false : ord.isOverdue,
            updatedAt: nowIso,
          };
        });

        const newPayment: Payment = {
          id: `pay-${Date.now()}`,
          customerId: targetCust.id,
          customerName: targetCust.name,
          flat: targetCust.flat,
          orderId: specificOrderId,
          amount,
          method,
          createdAt: nowIso,
          timeLabel,
          note: `${method} payment received`,
        };

        const nextPayments = [newPayment, ...prev.payments];
        const nextCustomers = recalculateCustomers(prev.customers, nextOrders, nextPayments);
        const updatedCust = nextCustomers.find((c) => c.id === customerId);

        spoken =
          updatedCust && updatedCust.balance > 0
            ? `Received ₹${amount} via ${method} from ${targetCust.name}. ₹${updatedCust.balance} balance remaining.`
            : `Received ₹${amount} via ${method} from ${targetCust.name}. Account settled!`;

        return {
          ...prev,
          orders: nextOrders,
          payments: nextPayments,
          customers: nextCustomers,
        };
      });

      triggerKpiPulse();
      if (spoken) {
        showConfirmationBanner(spoken, { speak: true, allowUndo: true });
      }
    },
    [state, showConfirmationBanner, triggerKpiPulse]
  );

  const briefing = useMemo(
    () => generateDailyBriefing(state.orders, state.customers, state.profile.defaultLanguage),
    [state.orders, state.customers, state.profile.defaultLanguage]
  );

  const playDailyBriefing = useCallback(() => {
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    showConfirmationBanner(briefing.headlineQuote, {
      speak: false,
      allowUndo: false,
    });
    speakEnglish(briefing.spokenParagraph, true);
  }, [isSpeaking, stopSpeaking, briefing, showConfirmationBanner, speakEnglish]);

  const commitVoiceIntent = useCallback(
    (intentResult: VoiceIntentResult) => {
      if (!canCommitVoiceIntent(intentResult)) {
        showConfirmationBanner('Please complete missing yellow fields before saving.', {
          speak: true,
          allowUndo: false,
        });
        return;
      }

      const { intent, data } = intentResult;

      if (intent === 'DAILY_BRIEFING') {
        setIsVoiceSheetOpen(false);
        setActiveTab('home');
        playDailyBriefing();
        return;
      }

      if (intent === 'QUERY_BUSINESS') {
        const answer = data.queryAnswer || intentResult.spokenReply;
        setIsVoiceSheetOpen(false);
        showConfirmationBanner(answer, { speak: true, allowUndo: false });
        return;
      }

      if (intent === 'SEND_REMINDER') {
        const matched = state.customers.find(
          (c) =>
            (data.customerName &&
              c.name.toLowerCase().includes(data.customerName.toLowerCase().split(' ')[0])) ||
            (data.flat && c.flat.toLowerCase() === data.flat.toLowerCase())
        );
        setIsVoiceSheetOpen(false);
        setWhatsAppDraft({
          customerName: matched?.name ?? data.customerName ?? 'Customer',
          phone: matched?.phone,
          flat: matched?.flat ?? data.flat,
          pendingAmount: matched?.balance ?? data.amount ?? 0,
          itemsSummary: matched?.lastActivityLabel,
        });
        speakEnglish(
          `Previewing WhatsApp UPI reminder for ${matched?.name ?? data.customerName ?? 'Customer'}.`,
          true
        );
        return;
      }

      undoSnapshotRef.current = state;
      const nowIso = new Date().toISOString();

      if (intent === 'RECORD_PAYMENT') {
        const matched =
          state.customers.find(
            (c) =>
              data.customerName &&
              c.name.toLowerCase().includes(data.customerName.toLowerCase().split(' ')[0])
          ) ||
          state.customers.find(
            (c) => data.flat && c.flat.toLowerCase() === data.flat.toLowerCase()
          );

        if (matched && data.amount) {
          setIsVoiceSheetOpen(false);
          recordCustomerPayment(matched.id, data.amount, data.paymentMethod ?? 'Cash');
          return;
        }
      }

      if (intent === 'MARK_COMPLETE') {
        const targetOrder = state.orders.find(
          (o) =>
            o.status !== 'delivered' &&
            ((data.flat && o.flat.toLowerCase() === data.flat.toLowerCase()) ||
              (data.customerName &&
                o.customerName
                  .toLowerCase()
                  .includes(data.customerName.toLowerCase().split(' ')[0])))
        );
        if (targetOrder) {
          setIsVoiceSheetOpen(false);
          cycleOrderStatus(targetOrder.id, data.targetOrderStatus ?? 'delivered');
          return;
        }
      }

      // CREATE_ORDER or UPDATE_ORDER
      setState((prev) => {
        const customerName = data.customerName?.trim() || `${data.flat || 'Flat 1A'} Resident`;
        const flat = data.flat?.trim() || 'Flat 1A';
        const firstWord = customerName.toLowerCase().replace(/^dr\.?\s*/, '').split(/\s+/)[0];

        let customer =
          prev.customers.find((c) => c.flat.toLowerCase() === flat.toLowerCase()) ||
          prev.customers.find(
            (c) => firstWord.length >= 3 && c.name.toLowerCase().includes(firstWord)
          );

        let nextCustomers = [...prev.customers];
        if (!customer) {
          customer = {
            id: `cust-${Date.now()}`,
            name: customerName,
            flat,
            apartment: data.apartment || 'Shanti Nilayam',
            phone: '',
            totalBilled: 0,
            totalPaid: 0,
            balance: 0,
            isOverdue: false,
            overdueDays: 0,
            lastActivityLabel: 'Today • New voice order',
            ordersCount: 1,
          };
          nextCustomers = [customer, ...nextCustomers];
        }

        const items =
          data.items.length > 0
            ? data.items
            : [
                {
                  id: `itm-${Date.now()}`,
                  name: 'Garments',
                  service: 'Iron',
                  quantity: 1,
                  unitPrice: data.amount ?? 50,
                  subtotal: data.amount ?? 50,
                },
              ];

        const orderTotal = data.amount ?? items.reduce((s, i) => s + i.subtotal, 0);

        if (intent === 'UPDATE_ORDER') {
          const existingIdx = prev.orders.findIndex(
            (o) => o.customerId === customer!.id && o.status !== 'delivered'
          );
          if (existingIdx !== -1) {
            const target = prev.orders[existingIdx];
            const nextOrders = [...prev.orders];
            const newTotal =
              data.amountMode === 'override'
                ? orderTotal
                : target.totalAmount + orderTotal;

            nextOrders[existingIdx] = {
              ...target,
              items: [...target.items, ...items],
              totalAmount: newTotal,
              hisabStatus:
                target.paidAmount >= newTotal
                  ? 'settled'
                  : target.paidAmount > 0
                    ? 'partial'
                    : 'pending',
              dueTimeLabel: data.dueTimeLabel || target.dueTimeLabel,
              updatedAt: nowIso,
            };
            return {
              ...prev,
              orders: nextOrders,
              customers: recalculateCustomers(nextCustomers, nextOrders, prev.payments),
            };
          }
        }

        const nextBillNo =
          prev.orders.reduce((max, o) => (o.billNumber > max ? o.billNumber : max), 890) + 1;
        const paidNow = data.markPaidNow ? orderTotal : 0;

        const newOrder: Order = {
          id: `ord-${Date.now()}`,
          billNumber: nextBillNo,
          customerId: customer.id,
          customerName: customer.name,
          flat: customer.flat,
          apartment: customer.apartment,
          phone: customer.phone,
          items,
          totalAmount: orderTotal,
          paidAmount: paidNow,
          status: 'pending',
          hisabStatus: paidNow >= orderTotal && orderTotal > 0 ? 'settled' : 'pending',
          paymentMethod: data.paymentMethod,
          dueDate: data.dueDate ?? 'tomorrow',
          dueTimeLabel: data.dueTimeLabel ?? 'Tomorrow, 6:00 PM',
          isOverdue: false,
          overdueDays: 0,
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        const nextOrders = [newOrder, ...prev.orders];
        let nextPayments = prev.payments;

        if (paidNow > 0) {
          nextPayments = [
            {
              id: `pay-${Date.now()}`,
              customerId: customer.id,
              customerName: customer.name,
              flat: customer.flat,
              orderId: newOrder.id,
              amount: paidNow,
              method: data.paymentMethod ?? 'Cash',
              createdAt: nowIso,
              timeLabel: 'Just now',
              note: `Bill #${nextBillNo} paid on order creation`,
            },
            ...prev.payments,
          ];
        }

        return {
          ...prev,
          orders: nextOrders,
          payments: nextPayments,
          customers: recalculateCustomers(nextCustomers, nextOrders, nextPayments),
        };
      });

      triggerKpiPulse();
      setIsVoiceSheetOpen(false);
      setVoicePrefillCustomer(null);
      const savedText = intentResult.spokenReply;
      showConfirmationBanner(savedText, { speak: true, allowUndo: true });
    },
    [
      state,
      playDailyBriefing,
      showConfirmationBanner,
      recordCustomerPayment,
      cycleOrderStatus,
      speakEnglish,
      triggerKpiPulse,
    ]
  );

  const handleResetDemoData = useCallback(() => {
    stopSpeaking();
    const seeded = resetToSeedData();
    setState(seeded);
    setSelectedCustomerId('cust-lakshmi');
    triggerKpiPulse();
    showConfirmationBanner('Demo data restored: 5 customers, 6 orders & hisab balances.', {
      speak: true,
      allowUndo: false,
    });
  }, [stopSpeaking, showConfirmationBanner, triggerKpiPulse]);

  const handleClearAllData = useCallback(() => {
    stopSpeaking();
    const cleared = clearAllWorkspaceData(state.profile);
    setState(cleared);
    setSelectedCustomerId(null);
    triggerKpiPulse();
    showConfirmationBanner('Local workspace cleared. Ready for fresh voice entries.', {
      speak: false,
      allowUndo: false,
    });
  }, [stopSpeaking, state.profile, showConfirmationBanner, triggerKpiPulse]);

  const kpis = useMemo(() => {
    const todaysOrdersCount = state.orders.length;
    const completedCount = state.orders.filter((o) => o.status === 'delivered').length;
    const pendingHisab = state.customers.reduce((sum, c) => sum + c.balance, 0);
    const nextDeliveriesCount = state.orders.filter((o) => o.status !== 'delivered').length;

    const paidTodayCash = state.payments
      .filter((p) => p.method === 'Cash')
      .reduce((s, p) => s + p.amount, 0);
    const paidTodayUpi = state.payments
      .filter((p) => p.method === 'UPI')
      .reduce((s, p) => s + p.amount, 0);
    const paidTodayTotal = paidTodayCash + paidTodayUpi;
    const overdueCount = state.customers.filter((c) => c.isOverdue && c.balance > 0).length;

    return {
      todaysOrdersCount,
      completedCount,
      pendingHisab,
      nextDeliveriesCount,
      paidTodayCash,
      paidTodayUpi,
      paidTodayTotal,
      overdueCount,
    };
  }, [state.orders, state.customers, state.payments]);

  const openVoiceSheet = useCallback((prefillCustomer?: string) => {
    setVoicePrefillCustomer(prefillCustomer ?? null);
    setIsVoiceSheetOpen(true);
  }, []);

  return {
    profile: state.profile,
    customers: state.customers,
    orders: state.orders,
    payments: state.payments,
    kpis,
    kpiPulseKey,
    briefing,
    activeTab,
    setActiveTab,
    overlayScreen,
    setOverlayScreen,
    isVoiceSheetOpen,
    setIsVoiceSheetOpen,
    openVoiceSheet,
    voicePrefillCustomer,
    selectedCustomerId,
    setSelectedCustomerId,
    banner,
    dismissBanner,
    handleUndoLastAction,
    whatsAppDraft,
    openWhatsAppPreview,
    closeWhatsAppPreview,
    isSpeaking,
    speakEnglish,
    stopSpeaking,
    playDailyBriefing,
    updateProfile,
    updateCustomerPhone,
    setSpokenLanguage,
    cycleOrderStatus,
    recordCustomerPayment,
    commitVoiceIntent,
    handleResetDemoData,
    handleClearAllData,
    showConfirmationBanner,
  };
}

import { doc, setDoc } from 'firebase/firestore';
import { BusinessProfile, Customer, Order, Payment } from '../types/sol';
import { DEFAULT_BUSINESS_PROFILE, seedDemoData } from './demoSeed';
import { getFirestoreDb } from './firebaseClient';
import { toUiLanguage } from './i18n';

const STORAGE_KEYS = {
  profile: 'sol.v2.profile',
  customers: 'sol.v2.customers',
  orders: 'sol.v2.orders',
  payments: 'sol.v2.payments',
  initialized: 'sol.v2.initialized',
};

export interface SolPersistedState {
  profile: BusinessProfile;
  customers: Customer[];
  orders: Order[];
  payments: Payment[];
}

export function loadPersistedState(): SolPersistedState {
  if (typeof window === 'undefined') {
    return seedDemoData();
  }

  try {
    const isInit = window.localStorage.getItem(STORAGE_KEYS.initialized);
    if (!isInit) {
      const demo = seedDemoData();
      savePersistedState(demo);
      window.localStorage.setItem(STORAGE_KEYS.initialized, 'true');
      return demo;
    }

    const rawProfile = window.localStorage.getItem(STORAGE_KEYS.profile);
    const rawCustomers = window.localStorage.getItem(STORAGE_KEYS.customers);
    const rawOrders = window.localStorage.getItem(STORAGE_KEYS.orders);
    const rawPayments = window.localStorage.getItem(STORAGE_KEYS.payments);

    const rawProfileData = rawProfile
      ? { ...DEFAULT_BUSINESS_PROFILE, ...JSON.parse(rawProfile) }
      : { ...DEFAULT_BUSINESS_PROFILE };
    const profile: BusinessProfile = {
      ...rawProfileData,
      defaultLanguage: toUiLanguage(rawProfileData.defaultLanguage),
    };
    const customers: Customer[] = rawCustomers ? JSON.parse(rawCustomers) : [];
    const orders: Order[] = rawOrders ? JSON.parse(rawOrders) : [];
    const payments: Payment[] = rawPayments ? JSON.parse(rawPayments) : [];

    return { profile, customers, orders, payments };
  } catch {
    const demo = seedDemoData();
    savePersistedState(demo);
    return demo;
  }
}

export function savePersistedState(state: SolPersistedState): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(state.profile));
    window.localStorage.setItem(STORAGE_KEYS.customers, JSON.stringify(state.customers));
    window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(state.orders));
    window.localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(state.payments));
    window.localStorage.setItem(STORAGE_KEYS.initialized, 'true');
  } catch {
    // Ignore storage quota errors in restricted webviews
  }

  // Mirror asynchronously to Cloud Firestore when Spark env keys are configured
  const db = getFirestoreDb();
  if (db) {
    void setDoc(
      doc(db, 'sol_workspaces', 'default_worker'),
      {
        profile: state.profile,
        customersCount: state.customers.length,
        ordersCount: state.orders.length,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    ).catch(() => {
      // Offline / Spark rules fallback silently to localStorage
    });
  }
}

export function resetToSeedData(): SolPersistedState {
  const demo = seedDemoData();
  savePersistedState(demo);
  return demo;
}

export function clearAllWorkspaceData(currentProfile: BusinessProfile): SolPersistedState {
  const emptyState: SolPersistedState = {
    profile: { ...currentProfile },
    customers: [],
    orders: [],
    payments: [],
  };
  savePersistedState(emptyState);
  return emptyState;
}

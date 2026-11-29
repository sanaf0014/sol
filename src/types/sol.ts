export type SpokenLanguageCode = 'en-IN' | 'ta-IN' | 'hi-IN' | 'te-IN' | 'ml-IN' | 'kn-IN';

export interface LanguageOption {
  code: SpokenLanguageCode;
  englishName: string;
  nativeName: string;
  shortLabel: string;
  dialectLabel: string;
}

export type OrderStatus = 'pending' | 'ready' | 'delivered';
export type HisabStatus = 'pending' | 'partial' | 'settled';
export type PaymentMethod = 'Cash' | 'UPI';

export type AppTab = 'home' | 'orders' | 'customers' | 'hisab';
export type OverlayScreen = 'none' | 'settings' | 'quick-setup';

export interface StandardRateCard {
  shirt: number;
  pant: number;
  saree: number;
  suit: number;
  curtain: number;
  veshti: number;
}

export interface BusinessProfile {
  workerName: string;
  businessName: string;
  address: string;
  phone: string;
  upiId: string;
  defaultLanguage: SpokenLanguageCode;
  voiceReadbackEnabled: boolean;
  dailyTarget: number;
  rates: StandardRateCard;
  onboardingCompleted: boolean;
}

export interface OrderItem {
  id: string;
  name: string;
  service: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Customer {
  id: string;
  name: string;
  flat: string;
  apartment: string;
  phone: string;
  totalBilled: number;
  totalPaid: number;
  balance: number;
  isOverdue: boolean;
  overdueDays: number;
  lastActivityLabel: string;
  ordersCount: number;
}

export interface Order {
  id: string;
  billNumber: number;
  customerId: string;
  customerName: string;
  flat: string;
  apartment: string;
  phone: string;
  items: OrderItem[];
  totalAmount: number;
  paidAmount: number;
  status: OrderStatus;
  hisabStatus: HisabStatus;
  paymentMethod?: PaymentMethod;
  dueDate: 'today' | 'tomorrow' | 'overdue';
  dueTimeLabel: string;
  isOverdue: boolean;
  overdueDays: number;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  customerId: string;
  customerName: string;
  flat: string;
  orderId?: string;
  amount: number;
  method: PaymentMethod;
  createdAt: string;
  timeLabel: string;
  note: string;
}

export type VoiceIntentType =
  | 'CREATE_ORDER'
  | 'UPDATE_ORDER'
  | 'MARK_COMPLETE'
  | 'RECORD_PAYMENT'
  | 'DAILY_BRIEFING'
  | 'QUERY_BUSINESS'
  | 'SEND_REMINDER'
  | 'CLARIFY';

export type MissingFieldKey = 'customerName' | 'items' | 'amount' | 'dueTimeLabel';

export interface VoiceIntentPayload {
  customerName?: string;
  flat?: string;
  apartment?: string;
  items: OrderItem[];
  amount?: number;
  amountMode?: 'additive' | 'override';
  paymentMethod?: PaymentMethod;
  isPartialPayment?: boolean;
  targetOrderStatus?: OrderStatus;
  dueDate?: 'today' | 'tomorrow';
  dueTimeLabel?: string;
  markPaidNow?: boolean;
  queryAnswer?: string;
}

export interface VoiceIntentResult {
  intent: VoiceIntentType;
  confidence: number;
  source: 'gemini-ai' | 'local-parser';
  rawTranscript: string;
  normalizedEnglishTranscript: string;
  phoneticFixes: string[];
  spokenReply: string;
  needsClarification: boolean;
  clarificationQuestion?: string;
  missingFields: MissingFieldKey[];
  isMultiTurnUpdate?: boolean;
  data: VoiceIntentPayload;
}

export interface SampleVoiceChip {
  id: string;
  tag: string;
  title: string;
  transcript: string;
  language: SpokenLanguageCode;
  kind?: 'standard' | 'followup' | 'noise';
}

export interface WhatsAppReminderDraft {
  customerName: string;
  flat?: string;
  phone?: string;
  pendingAmount: number;
  itemsSummary?: string;
}

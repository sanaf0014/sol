import { Customer, Order, SpokenLanguageCode } from '../types/sol';
import { toUiLanguage } from './i18n';

export interface DailyBriefingSummary {
  headlineQuote: string;
  spokenParagraph: string;
  durationEstimateLabel: string;
  scheduledDeliveriesCount: number;
  totalPendingHisab: number;
  unpaidCustomersCount: number;
  overdueCustomersCount: number;
}

export function generateDailyBriefing(
  orders: Order[],
  customers: Customer[],
  language: SpokenLanguageCode = 'en-IN'
): DailyBriefingSummary {
  const uiLang = toUiLanguage(language);
  const pendingOrReadyToday = orders.filter(
    (o) => o.status !== 'delivered' && (o.dueDate === 'today' || o.dueDate === 'overdue')
  );
  const scheduledDeliveriesCount = pendingOrReadyToday.length;

  const unpaidCustomers = customers.filter((c) => c.balance > 0);
  const overdueCustomers = unpaidCustomers.filter((c) => c.isOverdue);
  const totalPendingHisab = unpaidCustomers.reduce((sum, c) => sum + c.balance, 0);

  let headlineQuote =
    scheduledDeliveriesCount === 0 && totalPendingHisab === 0
      ? 'All deliveries for today are completed and your hisab ledger is fully settled.'
      : `${scheduledDeliveriesCount} ${scheduledDeliveriesCount === 1 ? 'delivery' : 'deliveries'} scheduled today. Total ₹${totalPendingHisab.toLocaleString('en-IN')} pending hisab across ${unpaidCustomers.length} ${unpaidCustomers.length === 1 ? 'customer' : 'customers'}.`;

  if (uiLang === 'ta-IN') {
    headlineQuote =
      scheduledDeliveriesCount === 0 && totalPendingHisab === 0
        ? 'இன்றைய டெலிவரிகள் அனைத்தும் முடிந்தன; கணக்குகள் அனைத்தும் தீர்ந்துவிட்டன.'
        : `இன்று ${scheduledDeliveriesCount} டெலிவரிகள் உள்ளன. ${unpaidCustomers.length} வாடிக்கையாளர்களிடம் மொத்தம் ₹${totalPendingHisab.toLocaleString('en-IN')} பாக்கி உள்ளது.`;
  } else if (uiLang === 'hi-IN') {
    headlineQuote =
      scheduledDeliveriesCount === 0 && totalPendingHisab === 0
        ? 'आज की सभी डिलीवरी पूरी हो गई हैं और सारा हिसाब चुकता है।'
        : `आज ${scheduledDeliveriesCount} डिलीवरी बाकी हैं। ${unpaidCustomers.length} ग्राहकों पर कुल ₹${totalPendingHisab.toLocaleString('en-IN')} हिसाब बाकी है।`;
  }

  const topStops = pendingOrReadyToday
    .slice(0, 3)
    .map((o) => {
      const itemSummary = o.items.map((i) => `${i.quantity} ${i.name}`).join(' and ');
      return `${o.customerName} at ${o.flat} (${itemSummary})`;
    })
    .join('; ');

  const overdueSentence =
    overdueCustomers.length > 0
      ? ` Reminders needed for ${overdueCustomers.map((c) => `${c.name} (${c.flat}, ${c.balance} rupees)`).join(' and ')}.`
      : '';

  let spokenParagraph =
    scheduledDeliveriesCount === 0 && totalPendingHisab === 0
      ? 'Good morning! All deliveries for today are complete and there is zero pending hisab.'
      : `Good morning! You have ${scheduledDeliveriesCount} ${scheduledDeliveriesCount === 1 ? 'delivery' : 'deliveries'} scheduled today${topStops ? `: ${topStops}` : ''}. Total pending hisab is ${totalPendingHisab} rupees across ${unpaidCustomers.length} ${unpaidCustomers.length === 1 ? 'customer' : 'customers'}.${overdueSentence}`;

  if (uiLang === 'ta-IN') {
    spokenParagraph = headlineQuote;
  } else if (uiLang === 'hi-IN') {
    spokenParagraph = headlineQuote;
  }

  const wordCount = spokenParagraph.split(/\s+/).length;
  const seconds = Math.max(8, Math.min(28, Math.round(wordCount / 2.4)));

  return {
    headlineQuote,
    spokenParagraph,
    durationEstimateLabel: `0:${String(seconds).padStart(2, '0')}s`,
    scheduledDeliveriesCount,
    totalPendingHisab,
    unpaidCustomersCount: unpaidCustomers.length,
    overdueCustomersCount: overdueCustomers.length,
  };
}

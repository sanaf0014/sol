import { Customer, Order } from '../types/sol';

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
  customers: Customer[]
): DailyBriefingSummary {
  const pendingOrReadyToday = orders.filter(
    (o) => o.status !== 'delivered' && (o.dueDate === 'today' || o.dueDate === 'overdue')
  );
  const scheduledDeliveriesCount = pendingOrReadyToday.length;

  const unpaidCustomers = customers.filter((c) => c.balance > 0);
  const overdueCustomers = unpaidCustomers.filter((c) => c.isOverdue);
  const totalPendingHisab = unpaidCustomers.reduce((sum, c) => sum + c.balance, 0);

  const headlineQuote =
    scheduledDeliveriesCount === 0 && totalPendingHisab === 0
      ? 'All deliveries for today are completed and your hisab ledger is fully settled.'
      : `${scheduledDeliveriesCount} ${scheduledDeliveriesCount === 1 ? 'delivery' : 'deliveries'} scheduled today. Total ₹${totalPendingHisab.toLocaleString('en-IN')} pending hisab across ${unpaidCustomers.length} ${unpaidCustomers.length === 1 ? 'customer' : 'customers'}.`;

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

  const spokenParagraph =
    scheduledDeliveriesCount === 0 && totalPendingHisab === 0
      ? 'Good morning! All deliveries for today are complete and there is zero pending hisab.'
      : `Good morning! You have ${scheduledDeliveriesCount} ${scheduledDeliveriesCount === 1 ? 'delivery' : 'deliveries'} scheduled today${topStops ? `: ${topStops}` : ''}. Total pending hisab is ${totalPendingHisab} rupees across ${unpaidCustomers.length} ${unpaidCustomers.length === 1 ? 'customer' : 'customers'}.${overdueSentence}`;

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

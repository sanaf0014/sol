import { BusinessProfile, Customer, Order, Payment } from '../types/sol';

export function sanitizeIndianPhone(phone?: string): string | undefined {
  if (!phone) return undefined;
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits;
  }
  return digits.length >= 10 ? digits : undefined;
}

export function buildUpiUri(params: {
  upiId: string;
  businessName: string;
  amount: number;
  note?: string;
}): string {
  const pa = (params.upiId || 'murugan@okaxis').trim();
  const pn = (params.businessName || 'Sol Laundry').trim();
  const am = Math.max(0, params.amount).toFixed(2);
  const tn = (params.note || 'Ironing Service Payment').trim();

  return `upi://pay?pa=${encodeURIComponent(pa)}&pn=${encodeURIComponent(pn)}&am=${encodeURIComponent(am)}&cu=INR&tn=${encodeURIComponent(tn)}`;
}

export function buildWhatsAppReminderMessage(params: {
  customerName: string;
  flat?: string;
  pendingAmount: number;
  profile: BusinessProfile;
  itemsSummary?: string;
}): string {
  const flatSuffix = params.flat ? ` (${params.flat})` : '';
  const upiId = params.profile.upiId.trim();
  const upiSection = upiId
    ? `\nUPI ID: ${upiId}\nPay via UPI app: ${buildUpiUri({
        upiId,
        businessName: params.profile.businessName,
        amount: params.pendingAmount,
        note: `${params.customerName} Hisab`,
      })}`
    : '';
  const itemsLine = params.itemsSummary ? `\nOrder: ${params.itemsSummary}` : '';

  return [
    `Hello ${params.customerName}${flatSuffix},`,
    `Polite payment reminder from ${params.profile.businessName} (${params.profile.workerName}).${itemsLine}`,
    `Pending Balance: Rs. ${params.pendingAmount}.${upiSection}`,
    `Thank you!`,
  ].join('\n');
}

export function buildWhatsAppReminderUrl(params: {
  customerName: string;
  phone?: string;
  flat?: string;
  pendingAmount: number;
  profile: BusinessProfile;
  itemsSummary?: string;
}): string {
  const text = encodeURIComponent(buildWhatsAppReminderMessage(params));
  const cleanPhone = sanitizeIndianPhone(params.phone);

  if (cleanPhone) {
    return `https://wa.me/${cleanPhone}?text=${text}`;
  }
  return `https://wa.me/?text=${text}`;
}

export function buildOrderWhatsAppUrl(order: Order, profile: BusinessProfile): string {
  const balance = Math.max(0, order.totalAmount - order.paidAmount);
  const itemsSummary = order.items.map((i) => `${i.quantity} ${i.name}`).join(', ');

  if (balance > 0) {
    return buildWhatsAppReminderUrl({
      customerName: order.customerName,
      phone: order.phone,
      flat: order.flat,
      pendingAmount: balance,
      profile,
      itemsSummary,
    });
  }

  const readyMessage = `Hello ${order.customerName} (${order.flat}), your order (${itemsSummary}) from ${profile.businessName} is ready for delivery. Thank you!`;
  const encoded = encodeURIComponent(readyMessage);
  const cleanPhone = sanitizeIndianPhone(order.phone);
  return cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function exportHisabCsv(customers: Customer[], payments: Payment[]): void {
  const header = ['Customer Name', 'Flat', 'Apartment', 'Phone', 'Total Billed (INR)', 'Total Paid (INR)', 'Pending Balance (INR)', 'Status'];
  const rows = customers.map((c) => [
    `"${c.name}"`,
    `"${c.flat}"`,
    `"${c.apartment}"`,
    `"${c.phone}"`,
    String(c.totalBilled),
    String(c.totalPaid),
    String(c.balance),
    c.balance === 0 ? 'Settled' : c.isOverdue ? `Overdue (${c.overdueDays}d)` : 'Pending',
  ]);

  const paymentSection = [
    [],
    ['Recent Payment Logs'],
    ['Time', 'Customer', 'Flat', 'Method', 'Amount (INR)', 'Note'],
    ...payments.map((p) => [
      `"${p.timeLabel}"`,
      `"${p.customerName}"`,
      `"${p.flat}"`,
      p.method,
      String(p.amount),
      `"${p.note}"`,
    ]),
  ];

  const csvContent = [header, ...rows, ...paymentSection].map((r) => r.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `sol-hisab-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

import type { PaymentState, Purchase } from '@/types';

/**
 * `purchased` is stored rather than derived so a zero-price item can still be
 * ticked off, but every write goes through here to keep it honest against
 * `spent`.
 */
export function withPayment(purchase: Purchase, rawSpent: number): Purchase {
  const spent = Math.max(0, Math.round(rawSpent));
  const purchased = purchase.price > 0 ? spent >= purchase.price : purchase.purchased;
  return { ...purchase, spent, purchased };
}

export function settle(purchase: Purchase): Purchase {
  return { ...purchase, spent: Math.max(purchase.price, purchase.spent), purchased: true };
}

export function unsettle(purchase: Purchase): Purchase {
  return { ...purchase, spent: 0, purchased: false };
}

export function paymentState(purchase: Purchase): PaymentState {
  if (purchase.purchased) return 'settled';
  return purchase.spent > 0 ? 'partial' : 'unpaid';
}

/** Still owed on this item; never negative, even if it came in over estimate. */
export function outstandingOf(purchase: Purchase) {
  return purchase.purchased ? 0 : Math.max(purchase.price - purchase.spent, 0);
}

/** What this item ultimately costs: the estimate, or the overspend if larger. */
export function commitmentOf(purchase: Purchase) {
  return Math.max(purchase.price, purchase.spent);
}

export function paymentRatio(purchase: Purchase) {
  const commitment = commitmentOf(purchase);
  if (commitment === 0) return purchase.purchased ? 1 : 0;
  return Math.min(purchase.spent / commitment, 1);
}

/** Mirrors backend/src/modules/payments and /wallet. Money is INR (rupees) in every field. */

export type CheckoutMethod = "upi" | "card" | "netbanking" | "wallet" | "cod";

export type PaymentRecordStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

/** What the checkout screen is showing right now. */
export type CheckoutPhase = "idle" | "pending" | "processing" | "successful" | "failed" | "cancelled" | "retry";

export interface PaymentRow {
  id: string;
  bookingId: string;
  bookingRef: string;
  serviceName: string;
  bookingDate: string | null;
  amount: number;
  currency: string;
  method: string | null;
  status: PaymentRecordStatus;
  paidAt: string | null;
  createdAt: string;
  receiptNo: string | null;
}

export interface PaymentsPage {
  items: PaymentRow[];
  page: number;
  limit: number;
  total: number;
}

export type LedgerType = "credit" | "debit" | "refund_credit" | "referral_reward" | "reward";

export interface LedgerEntry {
  id: string;
  type: string;
  amount: number;
  balanceAfter: number;
  description: string;
  bookingId: string | null;
  referenceId?: string;
  createdAt: string;
}

export interface DiscountCredit {
  id: string;
  programId: string;
  offerName: string;
  code: string;
  discountType: "PERCENT" | "FLAT";
  amount: number;
  maxDiscount?: number | null;
  minOrder: number;
  scope: "ALL" | "CATEGORY" | "SERVICE";
  appliesToText: string;
  validUntil: string | null;
  status: "Available" | "Used" | "Expired" | "Cancelled";
  createdAt?: string | null;
}

export interface EvaluatedDiscountCredit extends DiscountCredit {
  eligible: boolean;
  reason?: string;
}

export interface WalletEligibilityData {
  walletBalance?: number;
  depositBalance?: number;
  bonusBalance: number;
  discountCredits: EvaluatedDiscountCredit[];
  totalOfferDiscount: number;
  usableBonus: number;
  usableNow: number;
  gstRate?: number;
  gstPercent?: number;
}

export interface WalletData {
  balance: number;
  bonusBalance?: number;
  discountCredits?: DiscountCredit[];
  currency: string;
  ledger: { items: LedgerEntry[]; page: number; limit: number; total: number };
}

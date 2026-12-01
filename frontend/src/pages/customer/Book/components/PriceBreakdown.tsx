import clsx from "clsx";
import { Check, Sparkles, Wallet } from "lucide-react";
import { ErrorState } from "@/components/customer";
import type { PriceQuote } from "@/types/pricing";
import type { EvaluatedDiscountCredit } from "@/types/payment";
import { formatINR } from "../formatMoney";

export interface ReferralEligibility {
  eligible: boolean;
  rewardAmount: number;
  referralId?: string;
  alreadyCredited?: boolean;
  alreadyUsed?: boolean;
  programName?: string;
}

export interface PriceBreakdownProps {
  quote: PriceQuote | undefined;
  isLoading: boolean;
  /** A newer quote is loading; the old numbers stay visible but are marked as updating. */
  isRefreshing?: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  walletBalance?: number;
  depositBalance?: number;
  bonusBalance?: number;
  gstRate?: number;
  discountCredits?: EvaluatedDiscountCredit[];
  totalOfferDiscount?: number;
  usableBonus?: number;
  usableNow?: number;
  isWalletSelected?: boolean;
  onToggleWallet?: () => void;
  walletApplied?: number;
  offerDiscountApplied?: number;
  displayGst?: number;
  remainingPayable?: number;
  displayTotal?: number;
  // Backwards-compatible props
  referralEligibility?: ReferralEligibility | null;
  useReferralWallet?: boolean;
  onToggleReferralWallet?: () => void;
  walletUsed?: number;
}

function Row({
  label,
  value,
  muted = false,
  positive = false,
  strong = false,
}: {
  label: string;
  value: string;
  muted?: boolean;
  positive?: boolean;
  strong?: boolean;
}) {
  const tone = positive ? "text-green-700" : muted ? "text-muted" : "text-ink";
  return (
    <div
      className={`flex items-baseline justify-between gap-4 text-sm ${tone} ${
        strong ? "font-semibold" : ""
      }`}
    >
      <dt>{label}</dt>
      <dd className="shrink-0 tabular-nums">{value}</dd>
    </div>
  );
}

function BreakdownSkeleton() {
  return (
    <div role="status" aria-live="polite" className="space-y-2">
      <span className="sr-only">Calculating your price…</span>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex justify-between gap-4" aria-hidden="true">
          <div className="h-4 w-1/2 animate-pulse rounded bg-line" />
          <div className="h-4 w-16 animate-pulse rounded bg-line" />
        </div>
      ))}
    </div>
  );
}

/** Renders the server's quote line by line with HomeCareX Wallet deduction. */
export default function PriceBreakdown({
  quote,
  isLoading,
  isRefreshing = false,
  isError,
  errorMessage,
  onRetry,
  walletBalance = 0,
  depositBalance,
  bonusBalance,
  gstRate,
  discountCredits,
  totalOfferDiscount = 0,
  usableBonus = 0,
  usableNow,
  isWalletSelected,
  onToggleWallet,
  walletApplied,
  offerDiscountApplied,
  displayGst,
  remainingPayable,
  displayTotal,
  useReferralWallet,
  onToggleReferralWallet,
  walletUsed,
}: PriceBreakdownProps) {
  if (isLoading) return <BreakdownSkeleton />;
  if (isError || !quote) {
    return (
      <ErrorState
        title="Couldn't calculate your price"
        message={errorMessage ?? "Please check your connection and try again."}
        onRetry={onRetry}
      />
    );
  }

  const selected = isWalletSelected ?? useReferralWallet ?? false;
  const handleToggle = onToggleWallet ?? onToggleReferralWallet;

  const currentWalletBalance = walletBalance ?? 0;
  const currentBonusBalance = bonusBalance !== undefined ? bonusBalance : 0;
  const currentDepositBalance =
    depositBalance !== undefined
      ? depositBalance
      : Math.max(0, currentWalletBalance - currentBonusBalance);
  const totalWalletMoney = currentDepositBalance + currentBonusBalance;

  const credits = discountCredits ?? [];
  const eligibleCredits = credits.filter((c) => c.eligible);
  const ineligibleCredits = credits.filter((c) => !c.eligible);

  const calculatedUsableNow =
    usableNow !== undefined
      ? usableNow
      : totalOfferDiscount + (usableBonus || totalWalletMoney);

  const canUseWallet = calculatedUsableNow > 0;

  // Deduction lines when selected
  const appliedOfferDiscount = selected
    ? (offerDiscountApplied ?? totalOfferDiscount ?? 0)
    : 0;
  const appliedWalletBonus = selected
    ? (walletApplied ?? walletUsed ?? 0)
    : 0;

  const originalTotal = quote.total;
  const finalTotal =
    remainingPayable ??
    displayTotal ??
    (selected
      ? Math.max(0, originalTotal - appliedOfferDiscount - appliedWalletBonus)
      : originalTotal);
  const gstToDisplay =
    selected && displayGst !== undefined ? displayGst : quote.gst;

  const effectiveGstPercent =
    gstRate !== undefined
      ? Math.round(gstRate * 100)
      : quote.gstPercent !== undefined
        ? quote.gstPercent
        : quote.gstRate !== undefined
          ? Math.round(quote.gstRate * 100)
          : undefined;

  const [base, ...addOns] = quote.lines;

  return (
    <dl
      aria-label="Price breakdown"
      aria-busy={isRefreshing}
      className={`space-y-2 ${isRefreshing ? "opacity-60" : ""}`}
    >
      {/* 1. Service price */}
      <Row
        label={`${base.name} × ${base.quantity}`}
        value={formatINR(base.amount)}
      />
      {addOns.map((l) => (
        <Row
          key={l.refId}
          label={l.quantity > 1 ? `${l.name} × ${l.quantity}` : l.name}
          value={`+${formatINR(l.amount)}`}
          muted
        />
      ))}

      {/* 2. Evening demand charge / Surge */}
      {quote.surge > 0 && (
        <Row
          label={quote.surgeLabel ?? "Evening demand"}
          value={`+${formatINR(quote.surge)}`}
          muted
        />
      )}

      {/* 3. Subtotal */}
      <div className="border-t border-line pt-1.5">
        <Row label="Subtotal" value={formatINR(quote.subtotal)} />
      </div>

      {/* 4. Coupon discount */}
      {quote.coupon && (
        <Row
          label={`Coupon (${quote.coupon.code})`}
          value={`−${formatINR(quote.coupon.discount ?? quote.discount)}`}
          positive
        />
      )}

      {/* HomeCareX Wallet interactive component */}
      <div className="py-1">
        <div
          role="button"
          tabIndex={canUseWallet ? 0 : -1}
          aria-pressed={selected}
          aria-disabled={!canUseWallet}
          onClick={() => {
            if (canUseWallet) handleToggle?.();
          }}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && canUseWallet) {
              e.preventDefault();
              handleToggle?.();
            }
          }}
          className={clsx(
            "rounded-2xl p-3.5 transition-all duration-200 select-none",
            !canUseWallet
              ? "border border-slate-200 bg-slate-50/60 opacity-80 cursor-not-allowed"
              : selected
              ? "border-2 border-[#6366F1] bg-[#F5F3FF]/50 shadow-xs cursor-pointer"
              : "border border-slate-200 bg-white hover:border-slate-300 cursor-pointer"
          )}
        >
          {/* Header row: Icon + Title + Checkbox */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                <Wallet className="h-5 w-5" />
                {canUseWallet && (
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#16A34A] text-white ring-2 ring-white">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                  HomeCareX Wallet
                </p>
                <p className="text-[11px] text-slate-500 leading-tight">
                  Use your rewards &amp; offer discounts
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <div
                className={clsx(
                  "flex h-5 w-5 items-center justify-center rounded-md transition-colors",
                  !canUseWallet
                    ? "border-2 border-slate-200 bg-slate-100"
                    : selected
                    ? "bg-[#6366F1] text-white"
                    : "border-2 border-slate-300 bg-white"
                )}
              >
                {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </div>
            </div>
          </div>

          {/* Details lines: Bonus balance, Offer discounts, Ineligible credits, Usable now */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1.5 text-xs">
            {/* Line 1: Wallet balance */}
            <div className="flex items-center justify-between text-slate-700">
              <span className="font-medium">Wallet balance:</span>
              <span className="font-semibold tabular-nums">
                {formatINR(totalWalletMoney)}
              </span>
            </div>

            {/* Line 2: Eligible offer discounts */}
            {eligibleCredits.map((credit) => (
              <div
                key={credit.id}
                className="flex items-center justify-between text-[#4F46E5] font-semibold"
              >
                <span className="flex items-center gap-1 min-w-0">
                  <Sparkles className="h-3 w-3 shrink-0" />
                  <span className="truncate">
                    Offer discount ({credit.offerName}):
                  </span>
                </span>
                <span className="shrink-0 tabular-nums">
                  {formatINR(credit.amount)}
                </span>
              </div>
            ))}

            {/* Ineligible discount credits (greyed out with reason) */}
            {ineligibleCredits.map((credit) => (
              <div
                key={credit.id}
                className="flex items-center justify-between text-slate-400 italic text-[11px]"
              >
                <span className="truncate pr-2">
                  {credit.reason ||
                    `${credit.offerName} ₹${credit.amount} not applicable`}
                </span>
                <span className="shrink-0 line-through">
                  ₹{credit.amount}
                </span>
              </div>
            ))}

            {/* Line 3: Usable now */}
            <div className="flex items-center justify-between pt-1 font-bold text-emerald-700 border-t border-dashed border-slate-200">
              <span>Usable now:</span>
              <span className="tabular-nums">
                {formatINR(calculatedUsableNow)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Offer discount row when selected */}
      {selected && appliedOfferDiscount > 0 && (
        <Row
          label="Offer discount"
          value={`−${formatINR(appliedOfferDiscount)}`}
          positive
        />
      )}

      {/* 6. Convenience fee */}
      <Row
        label="Convenience fee"
        value={formatINR(quote.convenienceFee)}
        muted
      />

      {/* 7. GST (on discounted base) */}
      <Row
        label={effectiveGstPercent !== undefined ? `GST (${effectiveGstPercent}%)` : "GST"}
        value={formatINR(gstToDisplay)}
        muted
      />

      {/* 8. Wallet row when selected */}
      {selected && appliedWalletBonus > 0 && (
        <Row
          label="Wallet balance"
          value={`−${formatINR(appliedWalletBonus)}`}
          positive
        />
      )}

      {/* 9. Final Total Payable */}
      <div className="border-t border-line pt-1.5">
        <Row label="Total" value={formatINR(finalTotal)} strong />
      </div>
    </dl>
  );
}

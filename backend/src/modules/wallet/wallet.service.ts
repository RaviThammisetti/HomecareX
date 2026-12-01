import crypto from 'crypto';
import Razorpay from 'razorpay';
import { Types } from 'mongoose';
import { WalletModel, WalletLedgerModel } from '../../models/Wallet';
import { DiscountCreditModel, type DiscountCreditStatus } from '../../models/DiscountCredit';
import { CategoryModel } from '../../models/Category';
import { ServiceModel } from '../../models/Service';
import { referralsService } from '../referrals/referrals.service';
import { getEffectiveGstRate } from '../pricing/pricing.service';

let razorpayInstance: Razorpay | null = null;
function getRazorpay(): Razorpay {
  if (!razorpayInstance) {
    const key_id = process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder';
    const key_secret = process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret';
    razorpayInstance = new Razorpay({ key_id, key_secret });
  }
  return razorpayInstance;
}

export class WalletService {
  /**
   * Retrieves wallet balance and paginated ledger.
   * Matches Frontend data contract: { balance, ledger: { items, total, limit, page } }
   */
  async getWallet(userId: string, page = 1, limit = 15, type?: string) {
    try {
      await referralsService.syncRefereeReward(userId);
      await referralsService.ensureCustomerDiscountCredits(userId);
    } catch {
      // Non-fatal, do not block wallet retrieval
    }

    const numPage = Math.max(1, Number(page) || 1);
    const numLimit = Math.min(100, Math.max(1, Number(limit) || 15));
    const skip = (numPage - 1) * numLimit;

    let wallet;
    try {
      wallet = await WalletModel.findOneAndUpdate(
        { userId },
        { $setOnInsert: { userId, balance: 0 } },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );
    } catch (err: unknown) {
      const mongoErr = err as { code?: number; keyPattern?: unknown; keyValue?: unknown };
      if (mongoErr?.code === 11000) {
        console.error("Wallet upsert E11000:", mongoErr.keyPattern, mongoErr.keyValue);
        // Another request may have created it just now; re-read before failing.
        wallet = await WalletModel.findOne({ userId });
        if (!wallet) throw err;
      } else {
        throw err;
      }
    }

    const query: Record<string, unknown> = { userId };
    if (type) {
      const lower = type.toLowerCase();
      if (lower === "referral_reward" || lower === "reward") {
        query.type = { $in: ["referral_reward", "REFERRAL_REWARD", "reward", "REWARD"] };
      } else if (lower === "credit") {
        query.type = { $in: ["credit", "CREDIT"] };
      } else if (lower === "debit") {
        query.type = { $in: ["debit", "DEBIT"] };
      } else if (lower === "refund" || lower === "refund_credit") {
        query.type = { $in: ["refund_credit", "refund", "REFUND"] };
      } else {
        query.type = { $in: [type.toLowerCase(), type.toUpperCase()] };
      }
    }

    // Fetch user's discount credits
    const credits = await DiscountCreditModel.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    const now = new Date();
    const expiredIds = credits
      .filter((c) => c.status === "Available" && c.validUntil && new Date(c.validUntil) < now)
      .map((c) => c._id);
    if (expiredIds.length) {
      await DiscountCreditModel.updateMany(
        { _id: { $in: expiredIds } },
        { $set: { status: "Expired" } },
      );
      for (const c of credits) {
        if (expiredIds.some((id) => id.toString() === c._id.toString())) {
          c.status = "Expired";
        }
      }
    }

    const allCatIds = credits.flatMap((c) => (c.categoryIds ?? []).map(String));
    const categories = allCatIds.length
      ? await CategoryModel.find({ _id: { $in: allCatIds } }).select("name").lean()
      : [];
    const catMap = new Map(categories.map((c) => [c._id.toString(), c.name]));

    const discountCredits = credits.map((c) => {
      const catNames = (c.categoryIds ?? [])
        .map((id) => catMap.get(id.toString()))
        .filter(Boolean)
        .join(", ");
      let appliesToText = "All services";
      if (c.scope === "CATEGORY") {
        appliesToText = catNames ? `valid on ${catNames}` : "Selected categories";
      } else if (c.scope === "SERVICE") {
        appliesToText = "Selected services";
      }
      return {
        id: String(c._id),
        programId: String(c.programId),
        offerName: c.offerName,
        code: c.code,
        discountType: c.discountType,
        amount: c.amount,
        maxDiscount: c.maxDiscount ?? null,
        minOrder: c.minOrder ?? 0,
        scope: c.scope,
        appliesToText,
        validUntil: c.validUntil ? new Date(c.validUntil).toISOString() : null,
        status: c.status,
        createdAt: c.createdAt ? new Date(c.createdAt).toISOString() : null,
      };
    });

    const [items, total] = await Promise.all([
      WalletLedgerModel.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(numLimit)
        .lean(),
      WalletLedgerModel.countDocuments(query),
    ]);

    const bonusLedgers = await WalletLedgerModel.find({
      userId,
      type: { $in: ['reward', 'REWARD', 'referral_reward', 'REFERRAL_REWARD'] },
    }).select('amount').lean();
    const totalBonusCredited = bonusLedgers.reduce((sum, l) => sum + (l.amount || 0), 0);
    const walletBalance = Math.max(0, wallet.balance);
    const actualBonusBalance = Math.min(walletBalance, totalBonusCredited);
    const depositBalance = Math.max(0, walletBalance - actualBonusBalance);

    return {
      balance: wallet.balance,
      walletBalance,
      depositBalance,
      bonusBalance: actualBonusBalance,
      discountCredits,
      ledger: { items, total, page: numPage, limit: numLimit },
    };
  }

  /**
   * Evaluates wallet bonus and discount credits eligibility for a service / booking cart.
   * Capped strictly by subtotal and order conditions.
   */
  async getBookingEligibility(userId: string, serviceId?: string, subtotal?: number) {
    if (!userId) {
      return {
        bonusBalance: 0,
        discountCredits: [],
        totalOfferDiscount: 0,
        usableBonus: 0,
        usableNow: 0,
      };
    }

    try {
      await referralsService.syncRefereeReward(userId);
      await referralsService.ensureCustomerDiscountCredits(userId);
    } catch {
      // Non-fatal
    }

    const wallet = await WalletModel.findOne({ userId });
    const walletBalance = Math.max(0, wallet?.balance ?? 0);

    const bonusLedgers = await WalletLedgerModel.find({
      userId,
      type: { $in: ['reward', 'REWARD', 'referral_reward', 'REFERRAL_REWARD'] },
    }).select('amount').lean();
    const totalBonusCredited = bonusLedgers.reduce((sum, l) => sum + (l.amount || 0), 0);
    const actualBonusBalance = Math.min(walletBalance, totalBonusCredited);
    const depositBalance = Math.max(0, walletBalance - actualBonusBalance);

    let service: { _id: unknown; name: string; categoryId?: unknown } | null = null;
    let serviceCategoryName = "";
    if (serviceId && Types.ObjectId.isValid(serviceId)) {
      service = await ServiceModel.findById(serviceId).select("name categoryId").lean();
      if (service?.categoryId) {
        const cat = await CategoryModel.findById(service.categoryId).select("name").lean();
        if (cat) serviceCategoryName = cat.name;
      }
    }

    const credits = await DiscountCreditModel.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    const now = new Date();
    const allCatIds = credits.flatMap((c) => (c.categoryIds ?? []).map(String));
    const categories = allCatIds.length
      ? await CategoryModel.find({ _id: { $in: allCatIds } }).select("name").lean()
      : [];
    const catMap = new Map(categories.map((c) => [c._id.toString(), c.name]));

    const evaluatedCredits = credits.map((c) => {
      const isExpired = Boolean(c.validUntil && new Date(c.validUntil) < now);
      const isStarted = Boolean(!c.startAt || new Date(c.startAt) <= now);
      const currentStatus: DiscountCreditStatus =
        c.status === "Available" && isExpired ? "Expired" : c.status;

      const catNames = (c.categoryIds ?? [])
        .map((id) => catMap.get(id.toString()))
        .filter(Boolean)
        .join(", ");

      let appliesToText = "All services";
      if (c.scope === "CATEGORY") {
        appliesToText = catNames ? `valid on ${catNames}` : "Selected categories";
      } else if (c.scope === "SERVICE") {
        appliesToText = "Selected services";
      }

      let eligible = true;
      let reason: string | undefined;

      if (currentStatus !== "Available") {
        eligible = false;
        reason = currentStatus === "Used" ? "Already used" : "Offer has expired";
      } else if (!isStarted) {
        eligible = false;
        reason = "Offer not started yet";
      } else if (typeof subtotal === "number" && subtotal > 0 && c.minOrder > 0 && subtotal < c.minOrder) {
        eligible = false;
        reason = `Min order ₹${c.minOrder} not met`;
      } else if (c.scope === "CATEGORY") {
        if (service && service.categoryId) {
          const serviceCatIdStr = String(service.categoryId);
          const allowed = (c.categoryIds ?? []).some((id) => String(id) === serviceCatIdStr);
          if (!allowed) {
            eligible = false;
            reason = `${c.offerName} ₹${c.amount} is only for ${catNames || "selected categories"}`;
          }
        }
      } else if (c.scope === "SERVICE") {
        if (service) {
          const serviceIdStr = String(service._id);
          const allowed = (c.serviceIds ?? []).some((id) => String(id) === serviceIdStr);
          if (!allowed) {
            eligible = false;
            reason = `${c.offerName} ₹${c.amount} is only for selected services`;
          }
        }
      }

      return {
        id: String(c._id),
        programId: String(c.programId),
        offerName: c.offerName,
        code: c.code,
        discountType: c.discountType,
        amount: c.amount,
        maxDiscount: c.maxDiscount ?? null,
        minOrder: c.minOrder ?? 0,
        scope: c.scope,
        appliesToText,
        validUntil: c.validUntil ? new Date(c.validUntil).toISOString() : null,
        status: currentStatus,
        eligible,
        reason,
      };
    });

    const eligibleCredits = evaluatedCredits.filter((c) => c.eligible);
    const rawDiscountSum = eligibleCredits.reduce((sum, c) => sum + c.amount, 0);
    const totalOfferDiscount = typeof subtotal === "number" && subtotal > 0
      ? Math.min(rawDiscountSum, subtotal)
      : rawDiscountSum;

    // Remaining subtotal after offer discount
    const remainingAfterDiscount = typeof subtotal === "number" && subtotal > 0
      ? Math.max(0, subtotal - totalOfferDiscount)
      : 0;

    const gstRate = await getEffectiveGstRate();
    // Fee: 29, GST on (remainingAfterDiscount + 29)
    const gstAmount = Math.round((remainingAfterDiscount + 29) * gstRate);
    const totalAfterDiscount = remainingAfterDiscount + 29 + gstAmount;

    const usableBonus = typeof subtotal === "number" && subtotal > 0
      ? Math.min(walletBalance, totalAfterDiscount)
      : walletBalance;

    const usableNow = totalOfferDiscount + usableBonus;

    return {
      walletBalance,
      depositBalance,
      bonusBalance: actualBonusBalance,
      discountCredits: evaluatedCredits,
      totalOfferDiscount,
      usableBonus,
      usableNow,
      gstRate,
      gstPercent: Math.round(gstRate * 100),
    };
  }

  async createTopupOrder(userId: string, amountInRupees: number) {
    if (!amountInRupees || amountInRupees < 10 || amountInRupees > 50000) {
      throw new Error('Invalid amount. Minimum recharge is ₹10 and maximum is ₹50,000.');
    }

    const amountInPaise = Math.round(amountInRupees * 100);

    const order = await getRazorpay().orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `top_${Date.now().toString().slice(-8)}`,
      notes: {
        userId,
        type: 'WALLET_TOPUP',
      },
    });

    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    };
  }

 async verifyTopupPayment(params: {
    userId: string;
    orderId: string;
    paymentId: string;
    signature: string;
    amount: number;
  }) {
    const { userId, orderId, paymentId, signature, amount } = params;

    // 1. Verify HMAC SHA256 Signature
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    if (expectedSignature !== signature) {
      throw new Error('Invalid payment signature');
    }

    // 2. Prevent duplicate credit on webhook or frontend retry
    const existingEntry = await WalletLedgerModel.findOne({ referenceId: paymentId });
    if (existingEntry) {
      return { balance: existingEntry.balanceAfter };
    }

    // 3. Convert paise to Rupees (e.g., 50000 paise -> 500 Rupees)
    // Fetch directly from Razorpay for tamper-proof amount verification
    let amountInRupees = Math.round(Number(amount) / 100);
    try {
      const rzpOrder = await getRazorpay().orders.fetch(orderId);
      if (rzpOrder && typeof rzpOrder.amount === 'number') {
        amountInRupees = Math.round(rzpOrder.amount / 100);
      }
    } catch {
      // Fallback to divided client amount if fetch fails
      amountInRupees = Math.round(Number(amount) / 100);
    }

    // 4. Atomically credit wallet in RUPEES
    const updatedWallet = await WalletModel.findOneAndUpdate(
      { userId },
      { $inc: { balance: amountInRupees } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // 5. Create credit ledger entry in RUPEES
    const ledger = await WalletLedgerModel.create({
      walletId: updatedWallet._id,
      userId,
      type: 'credit',
      amount: amountInRupees,
      balanceAfter: updatedWallet.balance,
      description: 'Wallet top-up via Razorpay',
      referenceId: paymentId,
    });

    return { balance: updatedWallet.balance, transaction: ledger };
  }
}
export const walletService = new WalletService();
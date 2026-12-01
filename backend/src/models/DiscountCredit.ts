import mongoose, { Document, Schema, type Model } from "mongoose";

export type DiscountCreditStatus = "Available" | "Used" | "Expired" | "Cancelled";

export interface IDiscountCredit extends Document {
  userId: string;
  programId: mongoose.Types.ObjectId;
  referralId?: mongoose.Types.ObjectId;
  offerName: string;
  code: string;
  discountType: "PERCENT" | "FLAT";
  amount: number; // in rupees
  maxDiscount?: number | null;
  scope: "ALL" | "CATEGORY" | "SERVICE";
  categoryIds: mongoose.Types.ObjectId[];
  serviceIds: mongoose.Types.ObjectId[];
  minOrder: number;
  startAt?: Date | null;
  validUntil?: Date | null;
  status: DiscountCreditStatus;
  bookingId?: mongoose.Types.ObjectId | null;
  usedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const DiscountCreditSchema = new Schema<IDiscountCredit>(
  {
    userId: { type: String, required: true, index: true },
    programId: { type: Schema.Types.ObjectId, ref: "ReferralProgram", required: true, index: true },
    referralId: { type: Schema.Types.ObjectId, ref: "Referral", index: true },
    offerName: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true },
    discountType: { type: String, enum: ["PERCENT", "FLAT"], required: true, default: "FLAT" },
    amount: { type: Number, required: true, min: 0 },
    maxDiscount: { type: Number, min: 0, default: null },
    scope: { type: String, enum: ["ALL", "CATEGORY", "SERVICE"], required: true, default: "ALL" },
    categoryIds: { type: [Schema.Types.ObjectId], ref: "Category", default: [] },
    serviceIds: { type: [Schema.Types.ObjectId], ref: "Service", default: [] },
    minOrder: { type: Number, min: 0, default: 0 },
    startAt: { type: Date, default: null },
    validUntil: { type: Date, default: null },
    status: {
      type: String,
      enum: ["Available", "Used", "Expired", "Cancelled"],
      default: "Available",
      index: true,
    },
    bookingId: { type: Schema.Types.ObjectId, ref: "Booking", default: null, index: true },
    usedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

DiscountCreditSchema.index({ userId: 1, status: 1 });
DiscountCreditSchema.index({ userId: 1, programId: 1 });

export const DiscountCreditModel: Model<IDiscountCredit> =
  (mongoose.models.DiscountCredit as Model<IDiscountCredit>) ||
  mongoose.model<IDiscountCredit>("DiscountCredit", DiscountCreditSchema);

export default DiscountCreditModel;

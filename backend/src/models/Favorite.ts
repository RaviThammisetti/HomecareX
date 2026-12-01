import { Schema, model, type InferSchemaType, type Types } from 'mongoose';

export interface IFavorite {
  _id: Types.ObjectId;
  customerId: Types.ObjectId;
  serviceId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const FavoriteSchema = new Schema(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    serviceId: { type: Schema.Types.ObjectId, ref: 'Service', required: true, index: true },
  },
  { timestamps: true }
);

// Prevent duplicate favorites for the same customer and service
FavoriteSchema.index({ customerId: 1, serviceId: 1 }, { unique: true });

export type Favorite = InferSchemaType<typeof FavoriteSchema>;
export const FavoriteModel = model('Favorite', FavoriteSchema);
export default FavoriteModel;

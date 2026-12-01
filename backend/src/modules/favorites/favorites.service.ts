import mongoose, { Types } from 'mongoose';
import { FavoriteModel } from '../../models/Favorite';
import { ServiceModel } from '../../models/Service';
import { CategoryModel } from '../../models/Category';
import type { PublicServiceDto } from '../catalog/catalog.types';

export const favoritesService = {
  /**
   * Resolve a service by ObjectId string or slug.
   */
  async resolveServiceId(serviceIdentifier: string): Promise<Types.ObjectId | null> {
    if (!serviceIdentifier) return null;

    if (mongoose.Types.ObjectId.isValid(serviceIdentifier)) {
      const byId = await ServiceModel.findById(serviceIdentifier).select('_id').lean();
      if (byId) return byId._id as Types.ObjectId;
    }

    const bySlug = await ServiceModel.findOne({ slug: serviceIdentifier }).select('_id').lean();
    return bySlug ? (bySlug._id as Types.ObjectId) : null;
  },

  /**
   * List all favorites for a customer, returning both full populated items and IDs.
   */
  async listFavorites(customerId: string): Promise<{ items: PublicServiceDto[]; ids: string[]; count: number }> {
    if (!customerId || !mongoose.Types.ObjectId.isValid(customerId)) {
      return { items: [], ids: [], count: 0 };
    }

    const rows = await FavoriteModel.find({ customerId: new Types.ObjectId(customerId) })
      .sort({ createdAt: -1 })
      .populate({
        path: 'serviceId',
        model: ServiceModel,
        match: { active: { $ne: false } },
        populate: { path: 'categoryId', model: CategoryModel, select: 'name slug' },
      })
      .lean();

    const ids: string[] = [];
    const items: PublicServiceDto[] = [];

    for (const row of rows) {
      const s = row.serviceId as any;
      if (!s || !s._id) continue;

      const sId = String(s._id);
      ids.push(sId);
      if (s.slug) ids.push(s.slug);

      const category = s.categoryId && typeof s.categoryId === 'object'
        ? { id: String(s.categoryId._id), name: s.categoryId.name, slug: s.categoryId.slug }
        : { id: '', name: 'General', slug: 'general' };

      items.push({
        id: sId,
        slug: s.slug || '',
        name: s.name,
        description: s.description || '',
        icon: s.icon || '',
        ...(s.iconUrl ? { iconUrl: s.iconUrl } : {}),
        ...(s.media?.[0]?.url ? { image: s.media[0].url } : {}),
        category,
        basePrice: s.basePrice || 0,
        durationMinutes: s.durationMinutes || 60,
        rating: s.ratingAvg || 0,
        ratingCount: s.ratingCount || 0,
        availability: s.availability || 'scheduled',
      });
    }

    return { items, ids, count: items.length };
  },

  /**
   * Get just the count of favorited services for a customer.
   */
  async getFavoritesCount(customerId: string): Promise<number> {
    if (!customerId || !mongoose.Types.ObjectId.isValid(customerId)) return 0;
    return FavoriteModel.countDocuments({ customerId: new Types.ObjectId(customerId) });
  },

  /**
   * Toggle a service in the customer's favorites.
   */
  async toggleFavorite(
    customerId: string,
    serviceIdentifier: string
  ): Promise<{ favorited: boolean; serviceId: string; count: number }> {
    const sId = await this.resolveServiceId(serviceIdentifier);
    if (!sId) {
      throw new Error(`Service not found: ${serviceIdentifier}`);
    }

    const cId = new Types.ObjectId(customerId);
    const existing = await FavoriteModel.findOne({ customerId: cId, serviceId: sId });

    if (existing) {
      await FavoriteModel.deleteOne({ _id: existing._id });
      const count = await FavoriteModel.countDocuments({ customerId: cId });
      return { favorited: false, serviceId: String(sId), count };
    } else {
      await FavoriteModel.create({ customerId: cId, serviceId: sId });
      const count = await FavoriteModel.countDocuments({ customerId: cId });
      return { favorited: true, serviceId: String(sId), count };
    }
  },

  /**
   * Add a service to favorites (idempotent).
   */
  async addFavorite(
    customerId: string,
    serviceIdentifier: string
  ): Promise<{ favorited: boolean; serviceId: string; count: number }> {
    const sId = await this.resolveServiceId(serviceIdentifier);
    if (!sId) {
      throw new Error(`Service not found: ${serviceIdentifier}`);
    }

    const cId = new Types.ObjectId(customerId);
    await FavoriteModel.updateOne(
      { customerId: cId, serviceId: sId },
      { $setOnInsert: { customerId: cId, serviceId: sId } },
      { upsert: true }
    );

    const count = await FavoriteModel.countDocuments({ customerId: cId });
    return { favorited: true, serviceId: String(sId), count };
  },

  /**
   * Remove a service from favorites (idempotent).
   */
  async removeFavorite(
    customerId: string,
    serviceIdentifier: string
  ): Promise<{ favorited: boolean; serviceId: string; count: number }> {
    const sId = await this.resolveServiceId(serviceIdentifier);
    if (!sId) {
      throw new Error(`Service not found: ${serviceIdentifier}`);
    }

    const cId = new Types.ObjectId(customerId);
    await FavoriteModel.deleteOne({ customerId: cId, serviceId: sId });
    const count = await FavoriteModel.countDocuments({ customerId: cId });
    return { favorited: false, serviceId: String(sId), count };
  },
};

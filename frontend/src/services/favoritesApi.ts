import { http, type ApiResponse } from '@/lib/http';
import type { CatalogService } from '@/types/catalog';

export interface FavoritesResponseData {
  items: CatalogService[];
  ids: string[];
  count: number;
}

export interface ToggleFavoriteResponseData {
  favorited: boolean;
  serviceId: string;
  count: number;
}

export const favoritesApi = {
  async getFavorites(): Promise<FavoritesResponseData> {
    const res = await http.get<ApiResponse<FavoritesResponseData>>('/customer/favorites');
    return res.data.data;
  },

  async getFavoritesCount(): Promise<number> {
    const res = await http.get<ApiResponse<{ count: number }>>('/customer/favorites/count');
    return res.data.data.count;
  },

  async toggleFavorite(serviceIdOrSlug: string): Promise<ToggleFavoriteResponseData> {
    const res = await http.post<ApiResponse<ToggleFavoriteResponseData>>('/customer/favorites/toggle', {
      serviceId: serviceIdOrSlug,
    });
    return res.data.data;
  },

  async addFavorite(serviceIdOrSlug: string): Promise<ToggleFavoriteResponseData> {
    const res = await http.post<ApiResponse<ToggleFavoriteResponseData>>(
      `/customer/favorites/${encodeURIComponent(serviceIdOrSlug)}`
    );
    return res.data.data;
  },

  async removeFavorite(serviceIdOrSlug: string): Promise<ToggleFavoriteResponseData> {
    const res = await http.delete<ApiResponse<ToggleFavoriteResponseData>>(
      `/customer/favorites/${encodeURIComponent(serviceIdOrSlug)}`
    );
    return res.data.data;
  },
};

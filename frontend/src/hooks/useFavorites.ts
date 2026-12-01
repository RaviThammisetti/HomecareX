import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { favoritesApi, type FavoritesResponseData } from '@/services/favoritesApi';
import { useAuthStore } from '@/store/useAuthStore';
import type { CatalogService } from '@/types/catalog';

export const FAVORITES_QUERY_KEY = ['customer', 'favorites'] as const;

export function useFavorites() {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data, isLoading, isError, refetch } = useQuery<FavoritesResponseData>({
    queryKey: FAVORITES_QUERY_KEY,
    queryFn: () => favoritesApi.getFavorites(),
    enabled: isAuthenticated,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });

  const favoriteIds = useMemo(() => {
    return new Set<string>(data?.ids ?? []);
  }, [data?.ids]);

  const favorites = useMemo(() => {
    return data?.items ?? [];
  }, [data?.items]);

  const count = data?.count ?? favorites.length;

  const isFavorite = (idOrSlug?: string | null): boolean => {
    if (!idOrSlug) return false;
    return favoriteIds.has(idOrSlug);
  };

  const toggleMutation = useMutation({
    mutationFn: (serviceIdOrSlug: string) => favoritesApi.toggleFavorite(serviceIdOrSlug),
    onMutate: async (serviceIdOrSlug: string) => {
      await queryClient.cancelQueries({ queryKey: FAVORITES_QUERY_KEY });
      const previous = queryClient.getQueryData<FavoritesResponseData>(FAVORITES_QUERY_KEY);

      if (previous) {
        const isCurrentlyFav = previous.ids.includes(serviceIdOrSlug);
        let nextIds: string[];
        let nextItems: CatalogService[];

        if (isCurrentlyFav) {
          nextIds = previous.ids.filter((id) => id !== serviceIdOrSlug);
          nextItems = previous.items.filter(
            (item) => item.id !== serviceIdOrSlug && item.slug !== serviceIdOrSlug
          );
        } else {
          nextIds = [...previous.ids, serviceIdOrSlug];
          nextItems = previous.items; // will be fully populated on settlement or refetch
        }

        queryClient.setQueryData<FavoritesResponseData>(FAVORITES_QUERY_KEY, {
          items: nextItems,
          ids: nextIds,
          count: nextItems.length,
        });
      }

      return { previous };
    },
    onError: (_err, _serviceId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(FAVORITES_QUERY_KEY, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: FAVORITES_QUERY_KEY });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (serviceIdOrSlug: string) => favoritesApi.removeFavorite(serviceIdOrSlug),
    onMutate: async (serviceIdOrSlug: string) => {
      await queryClient.cancelQueries({ queryKey: FAVORITES_QUERY_KEY });
      const previous = queryClient.getQueryData<FavoritesResponseData>(FAVORITES_QUERY_KEY);

      if (previous) {
        const nextIds = previous.ids.filter((id) => id !== serviceIdOrSlug);
        const nextItems = previous.items.filter(
          (item) => item.id !== serviceIdOrSlug && item.slug !== serviceIdOrSlug
        );

        queryClient.setQueryData<FavoritesResponseData>(FAVORITES_QUERY_KEY, {
          items: nextItems,
          ids: nextIds,
          count: nextItems.length,
        });
      }

      return { previous };
    },
    onError: (_err, _serviceId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(FAVORITES_QUERY_KEY, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: FAVORITES_QUERY_KEY });
    },
  });

  return {
    favorites,
    favoriteIds,
    count,
    isLoading,
    isError,
    refetch,
    isFavorite,
    toggleFavorite: async (serviceIdOrSlug: string) => {
      await toggleMutation.mutateAsync(serviceIdOrSlug);
    },
    removeFavorite: async (serviceIdOrSlug: string) => {
      await removeMutation.mutateAsync(serviceIdOrSlug);
    },
    isToggling: toggleMutation.isPending || removeMutation.isPending,
  };
}

import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Heart, Search, Sparkles } from "lucide-react";
import clsx from "clsx";
import { customerPath } from "@/routes/customerPath";
import { FOCUS_RING } from "@/components/customer/focusRing";
import { ServiceCard, ServiceGridSkeleton } from "@/components/customer/catalog";
import { useFavorites } from "@/hooks/useFavorites";

export default function Favourites() {
  const { favorites, isLoading, isError, refetch, removeFavorite } = useFavorites();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredFavorites = useMemo(() => {
    if (!searchQuery.trim()) return favorites;
    const q = searchQuery.toLowerCase().trim();
    return favorites.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category?.name?.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q)
    );
  }, [favorites, searchQuery]);

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-6 pb-12 pt-2 md:space-y-7 md:pt-4">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-soft text-brand shadow-xs">
            <Heart className="h-5 w-5 fill-brand text-brand" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              My Favourites
            </h1>
            <p className="text-xs text-muted sm:text-sm">
              Your saved services ready for quick booking.
            </p>
          </div>
        </div>

        {/* Count Badge & Quick Browse */}
        {favorites.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9DCF7] bg-white px-3.5 py-1.5 text-xs font-semibold text-brand shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
              {favorites.length} {favorites.length === 1 ? "service" : "services"} saved
            </span>
            <Link
              to={customerPath("/services")}
              className={clsx(
                "rounded-full bg-brand px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#3730A3]",
                FOCUS_RING
              )}
            >
              Browse more
            </Link>
          </div>
        )}
      </div>

      {/* Search Bar when user has multiple favorites */}
      {favorites.length > 4 && (
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter saved services..."
            className={clsx(
              "w-full rounded-full border border-line bg-white py-2 pl-9 pr-4 text-xs font-medium text-ink placeholder:text-muted focus:border-brand",
              FOCUS_RING
            )}
          />
        </div>
      )}

      {/* Content Section */}
      {isLoading ? (
        <ServiceGridSkeleton count={4} />
      ) : isError ? (
        <div className="rounded-[20px] border border-line bg-white p-8 text-center shadow-xs">
          <p className="text-sm font-semibold text-ink">We couldn&apos;t load your favourites</p>
          <p className="mt-1 text-xs text-muted">Please check your connection and try again.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className={clsx(
              "mt-4 rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white shadow-xs",
              FOCUS_RING
            )}
          >
            Retry
          </button>
        </div>
      ) : favorites.length === 0 ? (
        <div className="flex min-h-[360px] flex-col items-center justify-center rounded-[24px] border border-dashed border-[#D9DCF7] bg-white p-8 text-center shadow-xs sm:p-12">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-[#EEF2FF] text-brand shadow-xs">
            <Heart className="h-8 w-8 text-brand" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-ink sm:text-xl">No favourites yet</h2>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted sm:text-sm">
            Tap the heart button on any service in the catalog to save it here for quick access and instant booking.
          </p>
          <Link
            to={customerPath("/services")}
            className={clsx(
              "mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#3730A3] sm:text-sm",
              FOCUS_RING
            )}
          >
            Browse Services
          </Link>
        </div>
      ) : filteredFavorites.length === 0 ? (
        <div className="rounded-[20px] border border-line bg-white p-8 text-center shadow-xs">
          <p className="text-sm font-semibold text-ink">No matching saved services found</p>
          <p className="mt-1 text-xs text-muted">Try a different search term or clear the filter.</p>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className={clsx(
              "mt-3 rounded-full bg-brand-soft px-4 py-1.5 text-xs font-semibold text-brand",
              FOCUS_RING
            )}
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredFavorites.map((service, index) => (
            <ServiceCard
              key={service.id}
              service={service}
              index={index}
              onRemove={removeFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}

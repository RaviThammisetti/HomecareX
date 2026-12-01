import { useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Heart, Star } from "lucide-react";
import clsx from "clsx";
import { customerPath } from "@/routes/customerPath";
import { FOCUS_RING } from "@/components/customer/focusRing";
import { Icon3D, tintAt } from "@/components/customer";
import { formatDuration, type DashboardServiceDto } from "@/features/customer";
import { useFavorites } from "@/hooks/useFavorites";
import { servicePhoto } from "./dashboardImages";

/**
 * Opens the service details page: /customer/services/:slug (its Book now button starts the booking flow).
 * The top of the card is the service photo; with no photo (or a failed load) it is a tinted tile with a 3D icon.
 * Includes a heart button to toggle favourites and full service name wrapping.
 */
export default function ServiceCard({ service: s, index = 0 }: { service: DashboardServiceDto; index?: number }) {
  const photo = servicePhoto(s.slug);
  const [photoFailed, setPhotoFailed] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();
  const isFav = isFavorite(s.id) || isFavorite(s.slug);

  const handleToggleFav = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleFavorite(s.id || s.slug);
  };

  return (
    <Link
      to={customerPath(`/services/${s.slug}`)}
      className={clsx(
        "dashboard-service group relative flex h-full w-[188px] shrink-0 flex-col overflow-hidden rounded-[20px] border border-white bg-white p-2.5 shadow-[0_9px_26px_rgba(30,27,46,.07)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(30,27,46,.12)] md:w-auto",
        FOCUS_RING,
      )}
    >
      {/* Service Image / Tile Container */}
      <div className="relative">
        {photo && !photoFailed ? (
          <div className={clsx("relative h-[110px] overflow-hidden rounded-[14px] md:h-[124px]", tintAt(index + 1))}>
            <img
              src={photo.src}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              onError={() => setPhotoFailed(true)}
              style={{ objectPosition: photo.position }}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
            />
          </div>
        ) : (
          <div className={clsx("relative flex h-[110px] items-center justify-center overflow-hidden rounded-[14px] md:h-[124px]", tintAt(index + 1))}>
            <span aria-hidden="true" className="dashboard-service__ring" />
            <Icon3D hints={[s.icon, s.name, s.slug]} size={64} delay={index * -0.9} />
          </div>
        )}

        {/* Favorite Heart Button */}
        <button
          type="button"
          onClick={handleToggleFav}
          aria-label={isFav ? `Remove ${s.name} from favourites` : `Add ${s.name} to favourites`}
          className={clsx(
            "absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition-all duration-200 hover:scale-110 active:scale-95",
            FOCUS_RING,
          )}
        >
          <Heart
            className={clsx(
              "h-3.5 w-3.5 transition-colors",
              isFav ? "fill-brand text-brand" : "text-[#64748B] hover:text-ink"
            )}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Service Name: Wraps naturally onto 2 lines, no truncation */}
      <div className="mt-2.5 min-h-[2.5rem] break-words text-[13px] font-semibold leading-snug text-ink line-clamp-none">
        {s.name}
      </div>

      {/* Rating & Duration */}
      <div className="mt-1 flex items-center gap-1.5 text-xs text-muted">
        <span className="flex items-center gap-0.5 text-ink">
          <Star className="h-3 w-3 fill-accent text-accent" aria-hidden="true" />
          {s.ratingCount > 0 ? s.rating.toFixed(1) : "New"}
          {s.ratingCount > 0 && <span className="sr-only"> rating</span>}
        </span>
        <span aria-hidden="true">·</span>
        <span className="flex items-center gap-0.5">
          <Clock className="h-3 w-3" aria-hidden="true" />
          {formatDuration(s.durationMinutes)}
        </span>
      </div>

      {/* Price & Book Button (Aligned at bottom) */}
      <div className="mt-auto flex items-center justify-between pt-2.5">
        <span className="text-sm font-bold text-ink">₹{s.price}</span>
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-ink transition-transform duration-300 group-hover:scale-105">
          Book
        </span>
      </div>
    </Link>
  );
}

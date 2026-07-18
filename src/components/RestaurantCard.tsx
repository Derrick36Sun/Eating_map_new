import type { Restaurant } from "@/lib/types";

const PRICE_LABELS: Record<NonNullable<Restaurant["priceLevel"]> | "null", string> = {
  FREE: "免費",
  INEXPENSIVE: "$",
  MODERATE: "$$",
  EXPENSIVE: "$$$",
  VERY_EXPENSIVE: "$$$$",
  null: "",
};

interface RestaurantCardProps {
  restaurant: Restaurant;
  rank: number;
  selected: boolean;
  onSelect: () => void;
}

export default function RestaurantCard({ restaurant, rank, selected, onSelect }: RestaurantCardProps) {
  const topReview = [...restaurant.reviews].sort((a, b) => b.rating - a.rating)[0];

  return (
    <button
      onClick={onSelect}
      className={`w-full text-left rounded-lg border p-3 transition ${
        selected ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <div className="flex items-start gap-2">
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-800 text-xs font-bold text-white">
          {rank}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="truncate font-semibold text-gray-900">{restaurant.name}</h3>
            {restaurant.priceLevel && (
              <span className="shrink-0 text-sm text-gray-500">
                {PRICE_LABELS[restaurant.priceLevel ?? "null"]}
              </span>
            )}
          </div>

          <div className="mt-0.5 flex items-center gap-2 text-sm text-gray-700">
            {restaurant.rating !== null ? (
              <span className="font-medium text-amber-600">★ {restaurant.rating.toFixed(1)}</span>
            ) : (
              <span className="text-gray-400">尚無評分</span>
            )}
            <span className="text-gray-400">·</span>
            <span>{restaurant.userRatingCount} 則評論</span>
            {restaurant.openNow !== null && (
              <>
                <span className="text-gray-400">·</span>
                <span className={restaurant.openNow ? "text-green-600" : "text-red-500"}>
                  {restaurant.openNow ? "營業中" : "已休息"}
                </span>
              </>
            )}
          </div>

          <p className="mt-1 truncate text-sm text-gray-500">{restaurant.address}</p>

          {topReview?.text && (
            <p className="mt-1.5 line-clamp-2 text-sm text-gray-600">
              <span className="text-gray-400">「</span>
              {topReview.text}
              <span className="text-gray-400">」</span>
            </p>
          )}

          {restaurant.mapsUri && (
            <a
              href={restaurant.mapsUri}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="mt-1.5 inline-block text-sm text-blue-600 hover:underline"
            >
              在 Google 地圖開啟 →
            </a>
          )}
        </div>
      </div>
    </button>
  );
}

import type { Restaurant } from "@/lib/types";
import type { SortKey } from "@/lib/scoring";
import RestaurantCard from "@/components/RestaurantCard";

interface RestaurantListProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  sortKey: SortKey;
  onSortKeyChange: (key: SortKey) => void;
}

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "score", label: "綜合評分" },
  { key: "rating", label: "評分" },
  { key: "reviews", label: "評論數" },
];

export default function RestaurantList({
  restaurants,
  selectedId,
  onSelect,
  sortKey,
  onSortKeyChange,
}: RestaurantListProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-gray-200 px-3 py-2">
        <span className="text-sm text-gray-500">共 {restaurants.length} 間店家</span>
        <div className="flex gap-1">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              onClick={() => onSortKeyChange(opt.key)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                sortKey === opt.key
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {restaurants.length === 0 ? (
          <p className="mt-8 text-center text-sm text-gray-400">尚無搜尋結果</p>
        ) : (
          restaurants.map((r, i) => (
            <RestaurantCard
              key={r.id}
              restaurant={r}
              rank={i + 1}
              selected={r.id === selectedId}
              onSelect={() => onSelect(r.id === selectedId ? null : r.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}

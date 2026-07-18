"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import RestaurantList from "@/components/RestaurantList";
import { sortRestaurants, type SortKey } from "@/lib/scoring";
import type { Restaurant, SearchErrorResponse, SearchResponse } from "@/lib/types";

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
      載入地圖中...
    </div>
  ),
});

const MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
const DEFAULT_CENTER = { lat: 25.033, lng: 121.5654 }; // Taipei 101, fallback before geolocation

function getUserLocation(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("此瀏覽器不支援定位功能"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => reject(new Error("無法取得你的位置,請允許瀏覽器定位權限後再試一次")),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [results, setResults] = useState<Restaurant[]>([]);
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const sortedResults = useMemo(() => sortRestaurants(results, sortKey), [results, sortKey]);

  async function handleSearch() {
    const trimmed = query.trim();
    if (!trimmed) {
      setError("請輸入想吃的food,例如「義大利麵」");
      return;
    }

    setLoading(true);
    setError(null);
    setSelectedId(null);

    try {
      const location = await getUserLocation();
      setCenter(location);

      const params = new URLSearchParams({
        q: trimmed,
        lat: String(location.lat),
        lng: String(location.lng),
      });
      const res = await fetch(`/api/search?${params.toString()}`);
      const data = (await res.json()) as SearchResponse | SearchErrorResponse;

      if (!res.ok || "error" in data) {
        throw new Error("error" in data ? data.error : "搜尋失敗");
      }

      setResults(data.results);
      setHasSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "發生未知錯誤");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      <header className="flex shrink-0 items-center gap-3 border-b border-gray-200 bg-white px-4 py-3">
        <h1 className="hidden shrink-0 text-lg font-bold text-gray-900 sm:block">🍜 食物地圖</h1>
        <div className="flex flex-1 gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="輸入想吃的食物,例如「義大利麵」"
            className="flex-1 rounded-full border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="shrink-0 rounded-full bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "搜尋中..." : "搜尋附近店家"}
          </button>
        </div>
      </header>

      {error && (
        <div className="shrink-0 bg-red-50 px-4 py-2 text-sm text-red-600">{error}</div>
      )}

      {!MAPS_API_KEY && (
        <div className="shrink-0 bg-amber-50 px-4 py-2 text-sm text-amber-700">
          尚未設定 NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,地圖無法顯示。請參考 .env.local.example。
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        <aside className="h-64 shrink-0 border-t border-gray-200 bg-white md:h-full md:w-96 md:border-r md:border-t-0">
          {hasSearched ? (
            <RestaurantList
              restaurants={sortedResults}
              selectedId={selectedId}
              onSelect={setSelectedId}
              sortKey={sortKey}
              onSortKeyChange={setSortKey}
            />
          ) : (
            <div className="flex h-full items-center justify-center px-6 text-center text-sm text-gray-400">
              輸入食物名稱並按下「搜尋附近店家」,會依你目前位置尋找店家,並以評分與評論數排序。
            </div>
          )}
        </aside>

        <main className="min-h-0 flex-1">
          {MAPS_API_KEY ? (
            <MapView
              apiKey={MAPS_API_KEY}
              center={center}
              restaurants={sortedResults}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-gray-400">
              地圖無法顯示
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

import { NextRequest, NextResponse } from "next/server";
import { withScores } from "@/lib/scoring";
import type { PriceLevel, Restaurant, ReviewExcerpt, SearchResponse } from "@/lib/types";

const SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";

const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.location",
  "places.rating",
  "places.userRatingCount",
  "places.priceLevel",
  "places.currentOpeningHours.openNow",
  "places.googleMapsUri",
  "places.reviews",
].join(",");

interface GooglePlace {
  id: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  location?: { latitude?: number; longitude?: number };
  rating?: number;
  userRatingCount?: number;
  priceLevel?: string;
  currentOpeningHours?: { openNow?: boolean };
  googleMapsUri?: string;
  reviews?: Array<{
    authorAttribution?: { displayName?: string };
    rating?: number;
    text?: { text?: string };
    relativePublishTimeDescription?: string;
  }>;
}

function normalizePriceLevel(level?: string): PriceLevel {
  switch (level) {
    case "PRICE_LEVEL_FREE":
      return "FREE";
    case "PRICE_LEVEL_INEXPENSIVE":
      return "INEXPENSIVE";
    case "PRICE_LEVEL_MODERATE":
      return "MODERATE";
    case "PRICE_LEVEL_EXPENSIVE":
      return "EXPENSIVE";
    case "PRICE_LEVEL_VERY_EXPENSIVE":
      return "VERY_EXPENSIVE";
    default:
      return null;
  }
}

function normalizePlace(place: GooglePlace): Omit<Restaurant, "score"> | null {
  if (!place.location?.latitude || !place.location?.longitude) return null;

  const reviews: ReviewExcerpt[] = (place.reviews ?? []).slice(0, 3).map((r) => ({
    authorName: r.authorAttribution?.displayName ?? "匿名使用者",
    rating: r.rating ?? 0,
    text: r.text?.text ?? "",
    relativeTime: r.relativePublishTimeDescription ?? "",
  }));

  return {
    id: place.id,
    name: place.displayName?.text ?? "未命名店家",
    address: place.formattedAddress ?? "",
    lat: place.location.latitude,
    lng: place.location.longitude,
    rating: place.rating ?? null,
    userRatingCount: place.userRatingCount ?? 0,
    priceLevel: normalizePriceLevel(place.priceLevel),
    openNow: place.currentOpeningHours?.openNow ?? null,
    mapsUri: place.googleMapsUri ?? "",
    reviews,
  };
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "伺服器尚未設定 GOOGLE_PLACES_API_KEY,請參考 .env.local.example" },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const radius = Number(searchParams.get("radius") ?? "3000");

  if (!query) {
    return NextResponse.json({ error: "缺少搜尋關鍵字 q" }, { status: 400 });
  }
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json({ error: "缺少或無效的定位座標 lat/lng" }, { status: 400 });
  }

  try {
    const upstream = await fetch(SEARCH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": FIELD_MASK,
      },
      body: JSON.stringify({
        textQuery: `${query} 餐廳`,
        languageCode: "zh-TW",
        maxResultCount: 20,
        locationBias: {
          circle: {
            center: { latitude: lat, longitude: lng },
            radius: Math.min(Math.max(radius, 500), 50000),
          },
        },
      }),
      // Places API responses shouldn't be cached across different searches.
      cache: "no-store",
    });

    if (!upstream.ok) {
      const body = await upstream.text();
      return NextResponse.json(
        { error: `Google Places API 錯誤 (${upstream.status}): ${body}` },
        { status: 502 }
      );
    }

    const data = (await upstream.json()) as { places?: GooglePlace[] };
    const normalized = (data.places ?? [])
      .map(normalizePlace)
      .filter((r): r is Omit<Restaurant, "score"> => r !== null);

    const results = withScores(normalized);

    const payload: SearchResponse = { query, results };
    return NextResponse.json(payload);
  } catch (err) {
    return NextResponse.json(
      { error: `搜尋失敗: ${err instanceof Error ? err.message : String(err)}` },
      { status: 500 }
    );
  }
}

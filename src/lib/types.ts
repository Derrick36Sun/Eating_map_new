export type PriceLevel =
  | "FREE"
  | "INEXPENSIVE"
  | "MODERATE"
  | "EXPENSIVE"
  | "VERY_EXPENSIVE"
  | null;

export interface ReviewExcerpt {
  authorName: string;
  rating: number;
  text: string;
  relativeTime: string;
}

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  rating: number | null;
  userRatingCount: number;
  priceLevel: PriceLevel;
  openNow: boolean | null;
  mapsUri: string;
  reviews: ReviewExcerpt[];
  /** Weighted score used for default sorting (rating + review-count aware). */
  score: number;
}

export interface SearchResponse {
  query: string;
  results: Restaurant[];
}

export interface SearchErrorResponse {
  error: string;
}

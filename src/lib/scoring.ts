import type { Restaurant } from "@/lib/types";

/** Minimum review count before a place's own rating is trusted at full weight. */
const MIN_VOTES = 15;

/**
 * Bayesian-average weighted score (same idea IMDB uses for its Top 250):
 * places with few reviews get pulled toward the dataset's mean rating,
 * so a 5.0 from two reviews doesn't outrank a 4.6 from four hundred.
 */
function weightedScore(rating: number, votes: number, meanRating: number): number {
  return (votes / (votes + MIN_VOTES)) * rating + (MIN_VOTES / (votes + MIN_VOTES)) * meanRating;
}

export function withScores(
  restaurants: Omit<Restaurant, "score">[]
): Restaurant[] {
  const rated = restaurants.filter((r) => r.rating !== null);
  const meanRating =
    rated.length > 0
      ? rated.reduce((sum, r) => sum + (r.rating as number), 0) / rated.length
      : 4.0;

  return restaurants
    .map((r) => ({
      ...r,
      score:
        r.rating !== null
          ? weightedScore(r.rating, r.userRatingCount, meanRating)
          : 0,
    }))
    .sort((a, b) => b.score - a.score);
}

export type SortKey = "score" | "rating" | "reviews";

export function sortRestaurants(restaurants: Restaurant[], key: SortKey): Restaurant[] {
  const list = [...restaurants];
  switch (key) {
    case "rating":
      return list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    case "reviews":
      return list.sort((a, b) => b.userRatingCount - a.userRatingCount);
    case "score":
    default:
      return list.sort((a, b) => b.score - a.score);
  }
}

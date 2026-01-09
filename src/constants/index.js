// src/constants/index.js
export const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

export const IMAGE_SIZES = {
  poster: {
    small: "w154",
    medium: "w342",
    large: "w500",
    original: "original",
  },
  backdrop: {
    small: "w300",
    medium: "w780",
    large: "w1280",
    original: "original",
  },
  profile: {
    small: "w45",
    medium: "w185",
    large: "h632",
    original: "original",
  },
};

export const GENRE_COLORS = {
  28: "bg-red-600", // Action
  35: "bg-yellow-500", // Comedy
  18: "bg-blue-600", // Drama
  878: "bg-purple-600", // Sci-Fi
  27: "bg-gray-800", // Horror
  16: "bg-green-500", // Animation
  10749: "bg-pink-500", // Romance
  14: "bg-indigo-500", // Fantasy
  9648: "bg-gray-600", // Mystery
  36: "bg-amber-700", // History
  80: "bg-gray-700", // Crime
  53: "bg-red-800", // Thriller
};

export const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Popularity" },
  { value: "vote_average.desc", label: "Rating" },
  { value: "release_date.desc", label: "Release Date" },
  { value: "revenue.desc", label: "Revenue" },
  { value: "original_title.asc", label: "Title (A-Z)" },
];

export const YEAR_OPTIONS = Array.from(
  { length: 50 },
  (_, i) => new Date().getFullYear() - i
);

export const RUNTIME_OPTIONS = [
  { label: "Any", value: "" },
  { label: "Under 1 hour", value: "0-60" },
  { label: "1-2 hours", value: "60-120" },
  { label: "Over 2 hours", value: "120-300" },
];

export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "hi", name: "Hindi" },
  { code: "zh", name: "Chinese" },
];
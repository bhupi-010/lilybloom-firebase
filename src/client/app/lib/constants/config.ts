const DEV_API_URL = "http://localhost:5000";
const PROD_API_URL = "https://lilybloom-api.onrender.com";

/** Base URL for API (no path — routes are at /categories, /auth, etc.). Strips /api/v1 if present (e.g. old Vercel env). */
function getApiBaseUrl(): string {
  const url =
    process.env.NODE_ENV === "production"
      ? process.env.NEXT_PUBLIC_API_URL_PROD || process.env.NEXT_PUBLIC_API_URL || PROD_API_URL
      : process.env.NEXT_PUBLIC_API_URL_DEV || DEV_API_URL;
  let base = (url?.trim() || (process.env.NODE_ENV === "production" ? PROD_API_URL : DEV_API_URL)).replace(/\/$/, "");
  base = base.replace(/\/api\/v1\/?$/i, ""); // ensure live never hits /api/v1
  return base;
}

export const API_BASE_URL = getApiBaseUrl();
export const AUTH_API_BASE_URL = API_BASE_URL;
export const GRAPHQL_URL = `${API_BASE_URL}/graphql`;

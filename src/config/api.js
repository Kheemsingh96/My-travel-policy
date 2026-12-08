const normalizeBaseUrl = (url) => (url ? url.trim().replace(/\/+$/, "") : "");

/**
 * Base URL for backend API and uploaded asset requests.
 *
 * - Production: leave REACT_APP_API_BASE_URL unset so requests resolve relative to
 *   the active main domain (same-origin `/api/...` and `/uploads/...`).
 * - Local development: set REACT_APP_API_BASE_URL in `.env.local` if the PHP backend
 *   runs separately on localhost (for example: `http://localhost`).
 */
export const LOCALHOST_API_EXAMPLE = "http://localhost";
export const API_BASE_URL = normalizeBaseUrl(process.env.REACT_APP_API_BASE_URL);

/**
 * Builds an API endpoint URL while preserving exact backend paths and query strings.
 */
export const buildApiUrl = (endpoint) => {
  if (!endpoint) return API_BASE_URL;
  if (/^https?:\/\//i.test(endpoint)) return endpoint;
  const cleanPath = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${cleanPath}`;
};

/**
 * Builds a URL for backend-hosted uploaded assets (e.g., `/uploads/...`).
 */
export const buildAssetUrl = (assetPath) => {
  if (!assetPath || typeof assetPath !== "string") return "";
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  const cleanPath = assetPath.startsWith("/") ? assetPath : `/${assetPath}`;
  return `${API_BASE_URL}${cleanPath}`;
};

/**
 * Resolves the canonical site URL for SEO metadata without hardcoding old hosting paths.
 * Falls back to `https://mytravelpolicy.in` during local/test execution (`localhost`).
 */
export const getSiteUrl = () => {
  const envSiteUrl = normalizeBaseUrl(process.env.REACT_APP_SITE_URL);
  if (envSiteUrl) return envSiteUrl;

  if (
    typeof window !== "undefined" &&
    window.location?.origin &&
    window.location.origin !== "null" &&
    !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(window.location.origin)
  ) {
    return normalizeBaseUrl(window.location.origin);
  }

  return "https://mytravelpolicy.in";
};

/**
 * Safely parses a fetch Response as JSON and throws a descriptive Error on HTTP
 * failures or non-JSON responses (such as HTML 404/500 pages).
 */
export const parseJsonResponse = async (response) => {
  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch (err) {
      data = null;
    }
  }

  if (!response.ok) {
    const serverMessage =
      (data && typeof data === "object" && (data.message || data.error)) ||
      `Server returned error (${response.status}). Please try again later.`;
    const error = new Error(serverMessage);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  if (data === null) {
    const error = new Error("Unexpected server response format. Please try again later.");
    error.status = response.status;
    throw error;
  }

  return data;
};

/**
 * Extracts a readable error message from an Axios error without crashing on HTML/empty payloads.
 */
export const getAxiosErrorMessage = (error) => {
  if (error?.response) {
    const data = error.response.data;
    if (data && typeof data === "object" && (data.message || data.error)) {
      return data.message || data.error;
    }
    return `Server returned error (${error.response.status}). Please try again later.`;
  }
  if (error?.request) {
    return "Unable to connect to the server. Please check your connection.";
  }
  return error?.message || "An unexpected error occurred.";
};

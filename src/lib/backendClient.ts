/**
 * backendClient.ts
 * Small helper for calling the Joule Dynamics backend from the browser.
 * Added in Stage 2 Phase 1 (SEC-01): the dashboard no longer reads Supabase
 * direct, so every dashboard read goes through the backend routes below.
 *
 * The app calls its own origin for every backend route. Vercel proxies
 * /api/v1/* to the Render host (vercel.json), and the Vite dev server
 * does the same (vite.config.ts), so no cross-origin call ever leaves
 * the browser. That matters because the backend allowlist holds only
 * the production domains, and a Vercel preview origin is not in it:
 * calling the Render host direct from a preview fails on CORS, and
 * the whole dashboard fails to load. VITE_BACKEND_URL is no longer
 * read anywhere; the proxy is the one path for every environment.
 */
export const BACKEND_URL = "";

export async function backendGet<T>(
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
): Promise<T> {
  const query = new URLSearchParams();
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        query.set(key, String(value));
      }
    }
  }
  const suffix = query.toString();
  const url = `${BACKEND_URL}${path}${suffix ? `?${suffix}` : ""}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Backend request failed: ${res.status} ${url}`);
  }
  return (await res.json()) as T;
}

// Like backendGet, but returns the HTTP status instead of throwing, so the
// caller can tell a 404 (missing property) from a backend failure.
export async function backendGetStatus<T>(
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
): Promise<{ status: number; data: T | null }> {
  const query = new URLSearchParams();
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        query.set(key, String(value));
      }
    }
  }
  const suffix = query.toString();
  const url = `${BACKEND_URL}${path}${suffix ? `?${suffix}` : ""}`;
  const res = await fetch(url);
  if (!res.ok) {
    return { status: res.status, data: null };
  }
  return { status: res.status, data: (await res.json()) as T };
}

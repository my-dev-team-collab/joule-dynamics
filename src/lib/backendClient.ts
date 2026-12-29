/**
 * backendClient.ts
 * Small helper for calling the Joule Dynamics backend from the browser.
 * Added in Stage 2 Phase 1 (SEC-01): the dashboard no longer reads Supabase
 * direct, so every dashboard read goes through the backend routes below.
 * The base URL comes from VITE_BACKEND_URL, which Vercel sets to the Render
 * host for production. The fallback is the same Render host, so preview
 * builds work before the preview env var is set (Phase 3 sets it).
 */
const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || "https://joule-dynamics-server.onrender.com";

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

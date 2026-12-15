const SERVER_URL = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000").replace(/\/$/, "");
const AUTH_URL = (process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "").replace(/\/$/, "");

export const CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

let tokenCache = { token: null, expiresAt: 0 };

// Clear previously cached access token
export function clearTokenCache() {
  tokenCache = { token: null, expiresAt: 0 };
}

export async function getAccessToken(force = false) {
  if (!force && tokenCache.token && Date.now() < tokenCache.expiresAt) return tokenCache.token;
  try {
    const res = await fetch(`${AUTH_URL || ""}/api/auth/token`, { credentials: "include", cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    const token = data?.token;
    if (token) tokenCache = { token, expiresAt: Date.now() + 10 * 60 * 1000 };
    return token || null;
  } catch {
    return null;
  }
}

export async function apiFetch(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = await getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${SERVER_URL}${path}`, {
    method,
    headers,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

export async function uploadToImgBB(file) {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!key) throw new Error("ImgBB API key is not configured");
  if (!file.type.startsWith("image/")) throw new Error("Please select an image file");
  if (file.size > 10 * 1024 * 1024) throw new Error("Image must be under 10MB");
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.data?.url) throw new Error(data?.error?.message || "Image upload failed");
  return data.data.url;
}

export const formatPrice = (n) => `$${Number(n || 0).toFixed(2)}`;
export const formatDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "—");
export const dashboardPath = (role) =>
  role === "admin" ? "/dashboard/admin" : role === "vendor" ? "/dashboard/vendor" : "/dashboard/customer";

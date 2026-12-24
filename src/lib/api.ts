export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000/api";

const TOKEN_STORAGE_KEY = "caresync_token";

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function getTabToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return (
      window.sessionStorage.getItem(TOKEN_STORAGE_KEY) ||
      window.localStorage.getItem(TOKEN_STORAGE_KEY)
    );
  } catch {
    return null;
  }
}

export function setStoredToken(
  token: string | null,
  options: { syncDefault?: boolean; onlyClearMatching?: string | null } = {}
): void {
  if (typeof window === "undefined") return;
  const { syncDefault = true, onlyClearMatching } = options;
  try {
    if (token) {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
      if (syncDefault) {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
      }
    } else {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      if (syncDefault) {
        if (
          !onlyClearMatching ||
          window.localStorage.getItem(TOKEN_STORAGE_KEY) === onlyClearMatching
        ) {
          window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        }
      }
    }
  } catch {
    // ignore storage errors in restricted environments
  }
}

interface RequestOptions extends RequestInit {
  auth?: boolean;
  timeoutMs?: number;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { auth = true, timeoutMs = 15000, headers, ...rest } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const mergedHeaders = new Headers(headers);
  if (!mergedHeaders.has("Content-Type") && !(rest.body instanceof FormData)) {
    mergedHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = getStoredToken();
    if (token && !mergedHeaders.has("Authorization")) {
      mergedHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  try {
    const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
      ...rest,
      headers: mergedHeaders,
      credentials: "include",
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await response.json()
      : null;

    if (!response.ok) {
      const message =
        (data && typeof data === "object" && "message" in data && String(data.message)) ||
        `Request failed (${response.status})`;
      throw new ApiError(message, response.status, data);
    }

    return data as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiError("Request timed out. Please try again.", 504);
    }
    throw new ApiError(
      "Unable to reach the CareSync server. Please check your connection or API URL.",
      0
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function uploadImageToImgBB(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey || apiKey === "your_imgbb_api_key_here") {
    throw new Error(
      "ImgBB API key is not configured. Set NEXT_PUBLIC_IMGBB_API_KEY in .env.local or paste a direct image URL."
    );
  }
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Please upload a JPG, PNG, WebP, or GIF image.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image size must be 5 MB or smaller.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
    method: "POST",
    body: formData,
  });

  const payload = await res.json();
  if (!res.ok || !payload?.data?.url) {
    throw new Error(payload?.error?.message || "Failed to upload image to ImgBB.");
  }
  return payload.data.url as string;
}

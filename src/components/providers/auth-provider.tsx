"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiRequest, getStoredToken, setStoredToken } from "@/lib/api";
import type { User, UserRole } from "@/types";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: Extract<UserRole, "user" | "operator">;
  avatar?: string;
}

interface AuthResponse {
  token: string;
  user: User;
  message?: string;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  loginWithGoogle: (idToken: string, role?: Extract<UserRole, "user" | "operator">) => Promise<User>;
  logout: (showToast?: boolean, redirectTo?: string) => Promise<void>;
  refreshUser: () => Promise<User | null>;
  updateLocalUser: (patch: Partial<User>) => void;
  toggleSavedDoctor: (doctorId: string) => Promise<boolean>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

const USER_CACHE_KEY = "caresync_user";

function normalizeUser(raw: User): User {
  const savedDoctors = Array.isArray(raw.savedDoctors)
    ? raw.savedDoctors
        .map((entry) => {
          if (typeof entry === "string") return entry;
          if (entry && typeof entry === "object" && "_id" in entry) {
            return String((entry as { _id: unknown })._id);
          }
          return "";
        })
        .filter(Boolean)
    : [];
  return { ...raw, savedDoctors };
}

function readCachedUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(USER_CACHE_KEY);
    if (!raw) return null;
    return normalizeUser(JSON.parse(raw) as User);
  } catch {
    return null;
  }
}

function writeCachedUser(user: User | null): void {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      window.localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(USER_CACHE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = React.useState<User | null>(null);
  const [token, setToken] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  const persistAuth = React.useCallback((nextToken: string, nextUser: User) => {
    const normalized = normalizeUser(nextUser);
    setStoredToken(nextToken);
    writeCachedUser(normalized);
    setToken(nextToken);
    setUser(normalized);
  }, []);

  const clearAuth = React.useCallback(() => {
    setStoredToken(null);
    writeCachedUser(null);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = React.useCallback(async (): Promise<User | null> => {
    const activeToken = getStoredToken();
    try {
      const res = await apiRequest<{ user: User }>("/auth/me", {
        method: "GET",
      });
      if (res?.user) {
        const normalized = normalizeUser(res.user);
        setUser(normalized);
        writeCachedUser(normalized);
        if (activeToken) setToken(activeToken);
        return normalized;
      }
      return null;
    } catch (err) {
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status: number }).status)
          : 0;
      if (status === 401 || status === 403) {
        clearAuth();
        return null;
      }
      // If server is temporarily unreachable, preserve cached session so reload doesn't flicker away
      const cached = readCachedUser();
      if (activeToken && cached) {
        setToken(activeToken);
        setUser(cached);
        return cached;
      }
      return null;
    }
  }, [clearAuth]);

  React.useEffect(() => {
    let active = true;
    const storedToken = getStoredToken();
    const cachedUser = readCachedUser();

    if (storedToken && cachedUser) {
      setToken(storedToken);
      setUser(cachedUser);
    }

    (async () => {
      if (!storedToken) {
        // Attempt cookie-based session check silently
        try {
          const res = await apiRequest<{ user: User }>("/auth/me", { method: "GET" });
          if (active && res?.user) {
            const normalized = normalizeUser(res.user);
            setUser(normalized);
            writeCachedUser(normalized);
          }
        } catch {
          if (active) {
            clearAuth();
          }
        } finally {
          if (active) setLoading(false);
        }
        return;
      }

      await refreshUser();
      if (active) setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [clearAuth, refreshUser]);

  // Keep auth state synchronized across browser tabs when a user logs in, logs out, or switches accounts
  React.useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== "caresync_token" && event.key !== USER_CACHE_KEY && event.key !== null) {
        return;
      }
      const nextToken = getStoredToken();
      const nextUser = readCachedUser();
      if (!nextToken || !nextUser) {
        setToken(null);
        setUser(null);
        return;
      }
      setToken(nextToken);
      setUser(nextUser);
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const login = React.useCallback(
    async (email: string, password: string): Promise<User> => {
      const res = await apiRequest<AuthResponse>("/auth/login", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ email, password }),
      });
      persistAuth(res.token, res.user);
      return res.user;
    },
    [persistAuth]
  );

  const register = React.useCallback(
    async (input: RegisterInput): Promise<User> => {
      const res = await apiRequest<AuthResponse>("/auth/register", {
        method: "POST",
        auth: false,
        body: JSON.stringify(input),
      });
      persistAuth(res.token, res.user);
      return res.user;
    },
    [persistAuth]
  );

  const loginWithGoogle = React.useCallback(
    async (
      idToken: string,
      role: Extract<UserRole, "user" | "operator"> = "user"
    ): Promise<User> => {
      const res = await apiRequest<AuthResponse>("/auth/google", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ idToken, role }),
      });
      persistAuth(res.token, res.user);
      return res.user;
    },
    [persistAuth]
  );

  const logout = React.useCallback(
    async (showToast = true, redirectTo = "/") => {
      try {
        await apiRequest("/auth/logout", { method: "POST" });
      } catch {
        // Always clear client session even if network call fails
      }
      clearAuth();
      if (showToast) {
        toast.success("You have been logged out safely.");
      }
      router.push(redirectTo);
    },
    [clearAuth, router]
  );

  const updateLocalUser = React.useCallback((patch: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = normalizeUser({ ...prev, ...patch });
      writeCachedUser(updated);
      return updated;
    });
  }, []);

  const toggleSavedDoctor = React.useCallback(
    async (doctorId: string): Promise<boolean> => {
      if (!user) {
        toast.info("Please log in to bookmark specialists.");
        router.push("/login");
        return false;
      }
      const res = await apiRequest<{ savedDoctors: string[]; saved: boolean }>(
        `/users/saved-doctors/${encodeURIComponent(doctorId)}`,
        { method: "PATCH" }
      );
      updateLocalUser({ savedDoctors: res.savedDoctors });
      toast.success(
        res.saved
          ? "Specialist added to your saved list."
          : "Specialist removed from your saved list."
      );
      return res.saved;
    },
    [router, updateLocalUser, user]
  );

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      login,
      register,
      loginWithGoogle,
      logout,
      refreshUser,
      updateLocalUser,
      toggleSavedDoctor,
    }),
    [
      user,
      token,
      loading,
      login,
      register,
      loginWithGoogle,
      logout,
      refreshUser,
      updateLocalUser,
      toggleSavedDoctor,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

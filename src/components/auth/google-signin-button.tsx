"use client";

import * as React from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { useRouter } from "next/navigation";
import { getDashboardPath } from "@/lib/utils";
import type { UserRole } from "@/types";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            el: HTMLElement,
            options: Record<string, string | number>
          ) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  role?: Extract<UserRole, "user" | "operator">;
  label?: string;
}

export function GoogleSignInButton({
  role = "user",
  label = "Continue with Google",
}: GoogleSignInButtonProps) {
  const { loginWithGoogle } = useAuth();
  const router = useRouter();
  const btnRef = React.useRef<HTMLDivElement>(null);
  const roleRef = React.useRef(role);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const configured = Boolean(
    clientId && clientId !== "your_google_oauth_client_id_here"
  );

  React.useEffect(() => {
    roleRef.current = role;
  }, [role]);

  React.useEffect(() => {
    if (!configured || !btnRef.current) return;

    const mountButton = () => {
      if (!window.google?.accounts?.id || !btnRef.current) return;
      const containerWidth = btnRef.current.parentElement?.clientWidth || 320;
      const buttonWidth = Math.max(220, Math.min(360, containerWidth));

      btnRef.current.innerHTML = "";
      window.google.accounts.id.initialize({
        client_id: clientId as string,
        callback: async (res) => {
          try {
            const user = await loginWithGoogle(res.credential, roleRef.current);
            toast.success(`Welcome back, ${user.name}!`);
            router.push(getDashboardPath(user.role));
          } catch (err) {
            toast.error(
              err instanceof Error ? err.message : "Google sign-in failed."
            );
          }
        },
      });
      window.google.accounts.id.renderButton(btnRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        width: buttonWidth,
        text: "continue_with",
      });
    };

    const existing = document.getElementById(
      "google-gsi-client"
    ) as HTMLScriptElement | null;
    if (existing) {
      if (window.google?.accounts?.id) {
        mountButton();
        return;
      }
      existing.addEventListener("load", mountButton);
      return () => {
        existing.removeEventListener("load", mountButton);
      };
    }

    const script = document.createElement("script");
    script.id = "google-gsi-client";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.addEventListener("load", mountButton);
    document.body.appendChild(script);

    return () => {
      script.removeEventListener("load", mountButton);
    };
  }, [clientId, configured, loginWithGoogle, router]);

  if (configured) {
    return (
      <div
        ref={btnRef}
        className="flex w-full max-w-full justify-center overflow-hidden"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        toast.info(
          "Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in .env.local to enable live Google OAuth."
        )
      }
      className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
      {label}
    </button>
  );
}

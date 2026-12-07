"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle, XCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { AuthStatus, authSecondaryButton } from "@/components/auth/AuthKit";

function OAuthCallbackPage() {
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [userInfo, setUserInfo] = useState<{
    username?: string;
    email?: string;
  } | null>(null);
  const hasProcessed = useRef(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const { handleOAuthCallback } = useAuth();

  useEffect(() => {
    const processOAuth = async () => {
      // Prevent duplicate processing
      if (hasProcessed.current) return;
      hasProcessed.current = true;

      // Get token from URL
      const token = searchParams.get("token");
      const refreshToken = searchParams.get("refreshToken");
      const status = searchParams.get("status");

      // Check for OAuth error from backend
      if (status === "error") {
        console.error("OAuth authentication failed");
        setStatus("error");
        setErrorMessage(
          "Google sign-in didn't go through. Try again, or sign in with your email."
        );
        return;
      }

      // Check if token exists
      if (!token) {
        setStatus("error");
        setErrorMessage("Google didn't send back your sign-in. Try again.");
        return;
      }

      if (!refreshToken) {
        setStatus("error");
        setErrorMessage("Google didn't send back your sign-in. Try again.");
        return;
      }

      try {
        setStatus("loading");

        // Process the OAuth callback
        const userData = await handleOAuthCallback(token, refreshToken);

        if (!userData) {
          throw new Error("No user data received");
        }

        setUserInfo(userData);
        setStatus("success");

        // Redirect after 500 milliseconds
        setTimeout(() => {
          router.push("/chat");
        }, 500);
      } catch (err: unknown) {
        const error = err as { message?: string };
        console.error("OAuth processing failed:", err);
        setStatus("error");
        setErrorMessage(
          error.message || "Google sign-in didn't go through. Try again."
        );
      }
    };

    processOAuth();
  }, [searchParams, handleOAuthCallback, router]);

  if (status === "loading") {
    return (
      <AuthStatus busy title="Signing you in">
        <p>Finishing up with Google…</p>
      </AuthStatus>
    );
  }

  if (status === "success") {
    return (
      <AuthStatus icon={CheckCircle} tone="good" title="Welcome to Banter">
        {userInfo && <p className="font-semibold text-foreground">{userInfo.username || userInfo.email}</p>}
        <p>Taking you to the chat…</p>
      </AuthStatus>
    );
  }

  return (
    <AuthStatus
      icon={XCircle}
      tone="bad"
      title="Sign-in didn't finish"
      footer={
        <>
          <button type="button" onClick={() => router.push("/login")} className={authSecondaryButton}>
            Back to sign in
          </button>
          <button
            type="button"
            onClick={() => (window.location.href = "/api/v1/oauth/google")}
            className={authSecondaryButton}
          >
            Try Google again
          </button>
        </>
      }
    >
      <p>{errorMessage}</p>
    </AuthStatus>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" />}>
      <OAuthCallbackPage />
    </Suspense>
  );
}

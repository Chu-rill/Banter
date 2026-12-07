"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { CheckCircle, XCircle } from "lucide-react";
import { AuthStatus } from "@/components/auth/AuthKit";

function AuthCallbackContent() {
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [message, setMessage] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { handleOAuthCallback } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      const token = searchParams.get("token");
      const refreshToken = searchParams.get("refreshToken");
      const error = searchParams.get("error");

      if (error) {
        setStatus("error");
        setMessage("Sign-in didn't go through. Try again.");
        setTimeout(() => {
          router.push("/login");
        }, 3000);
        return;
      }

      if (token) {
        try {
          await handleOAuthCallback(token, refreshToken || undefined);

          setStatus("success");
          setMessage("Authentication successful! Redirecting...");
        } catch (error) {
          console.error("Failed to process auth callback:", error);
          setStatus("error");
          setMessage("Couldn't finish signing you in. Try again.");
          setTimeout(() => {
            router.push("/login");
          }, 3000);
        }
      } else {
        setStatus("error");
        setMessage("Sign-in didn't send back your details. Try again.");
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      }
    };

    handleCallback();
  }, [searchParams, router, handleOAuthCallback]);

  if (status === "loading") {
    return (
      <AuthStatus busy title="Signing you in">
        <p>One moment…</p>
      </AuthStatus>
    );
  }

  return (
    <AuthStatus
      icon={status === "success" ? CheckCircle : XCircle}
      tone={status === "success" ? "good" : "bad"}
      title={status === "success" ? "You're in" : "Sign-in didn't finish"}
    >
      <p>{message}</p>
    </AuthStatus>
  );
}

export default function AuthCallback() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" />}>
      <AuthCallbackContent />
    </Suspense>
  );
}

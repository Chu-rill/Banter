"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle, XCircle, Mail, ArrowRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { AuthStatus, authLink, authSecondaryButton } from "@/components/auth/AuthKit";

type VerificationState = "loading" | "success" | "error" | "invalid";

function VerifyEmailPage() {
  const [verificationState, setVerificationState] =
    useState<VerificationState>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [isRedirecting, setIsRedirecting] = useState(false);
  const hasVerified = useRef(false); // Track if we've already attempted verification

  const router = useRouter();
  const searchParams = useSearchParams();
  const { handleEmailVerification } = useAuth();
  const token = searchParams.get("token");
  const refreshToken = searchParams.get("refreshToken");

  useEffect(() => {
    // Only run once and if we haven't already verified
    if (hasVerified.current) return;

    if (!token) {
      setVerificationState("invalid");
      setErrorMessage(
        "This link is missing its code. Open the link from your most recent email."
      );
      return;
    }

    // Mark as verified to prevent re-runs
    hasVerified.current = true;
    verifyEmail(token, refreshToken);
  }, [token, refreshToken]); // Remove handleEmailVerification from dependencies

  const verifyEmail = async (token: string, refreshToken: string | null) => {
    try {
      setVerificationState("loading");

      // If verification includes tokens (auto-login), handle it
      await handleEmailVerification(token, refreshToken || undefined);

      setVerificationState("success");

      // Auto-redirect after 3 seconds
      setTimeout(() => {
        setIsRedirecting(true);
        router.push("/chat");
      }, 3000);
    } catch (error: unknown) {
      const err = error as {
        response?: { status?: number; data?: { message?: string } };
        message?: string;
      };
      console.error("Email verification failed:", error);
      setVerificationState("error");

      if (err.response?.status === 400) {
        setErrorMessage("This link has expired or has already been used.");
      } else if (err.response?.status === 404) {
        setErrorMessage(
          "We couldn't find this link. Open the one in your most recent email."
        );
      } else {
        setErrorMessage(
          err.response?.data?.message ||
            "Couldn't verify your email. Try the link again."
        );
      }
    }
  };

  const handleManualRedirect = () => {
    setIsRedirecting(true);
    router.push("/chat");
  };

  if (verificationState === "loading") {
    return (
      <AuthStatus busy title="Verifying your email">
        <p>One moment while we check your link.</p>
      </AuthStatus>
    );
  }

  if (verificationState === "success") {
    return (
      <AuthStatus
        icon={CheckCircle}
        tone="good"
        title="You're verified"
        footer={
          !isRedirecting && (
            <button type="button" onClick={handleManualRedirect} className={authSecondaryButton}>
              Continue to chat
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          )
        }
      >
        <p>Welcome to Banter. Your account is verified and you&apos;re signed in.</p>
        <p className="text-sm">
          {isRedirecting ? "Taking you to the chat…" : "We'll take you to the chat in a few seconds."}
        </p>
      </AuthStatus>
    );
  }

  return (
    <AuthStatus
      icon={verificationState === "error" ? XCircle : Mail}
      tone={verificationState === "error" ? "bad" : "neutral"}
      title={verificationState === "error" ? "That link didn't work" : "Invalid verification link"}
      footer={
        <>
          <Link href="/register" className={authSecondaryButton}>
            Request a new verification email
          </Link>
          <Link href="/login" className={authSecondaryButton}>
            Back to sign in
          </Link>
          <p className="text-sm text-muted-foreground">
            Need help?{" "}
            <Link href="/support" className={authLink}>
              Contact support
            </Link>
          </p>
        </>
      }
    >
      <p>{errorMessage}</p>
      {verificationState === "error" && (
        <ul className="space-y-1 text-left text-sm">
          <li>Use the most recent email we sent; older links expire.</li>
          <li>Or request a new verification email below.</li>
        </ul>
      )}
    </AuthStatus>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" />}>
      <VerifyEmailPage />
    </Suspense>
  );
}

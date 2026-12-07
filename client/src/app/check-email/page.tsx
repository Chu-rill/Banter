"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Mail, RefreshCw, ArrowLeft, CheckCircle } from "lucide-react";
import { authApi } from "@/lib/api";
import { AuthStatus, authLink, authSecondaryButton } from "@/components/auth/AuthKit";

function CheckEmailPage() {
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [resendError, setResendError] = useState("");
  const [timeLeft, setTimeLeft] = useState(30);
  const [canResend, setCanResend] = useState(false);

  // const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email");

  // Countdown timer for resend button
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  // Reset success message after 5 seconds
  useEffect(() => {
    if (resendSuccess) {
      const timer = setTimeout(() => {
        setResendSuccess(false);
        setTimeLeft(60);
        setCanResend(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [resendSuccess]);

  const handleResendEmail = async () => {
    if (!email || !canResend) return;

    try {
      setIsResending(true);
      setResendError("");

      await authApi.resendVerificationEmail(email);

      setResendSuccess(true);
      setResendError("");
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      setResendError(
        err.response?.data?.message ||
          "Couldn't resend the email. Try again in a moment."
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthStatus
      icon={Mail}
      title="Check your email"
      footer={
        <>
          <p className="text-sm text-muted-foreground">
            Already verified?{" "}
            <Link href="/login" className={authLink}>
              Sign in
            </Link>
          </p>
          <Link href="/register" className={`${authLink} inline-flex items-center gap-1.5 text-sm`}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to sign up
          </Link>
        </>
      }
    >
      <p>We&apos;ve sent a verification link to</p>
      {email && (
        <p className="break-all rounded-lg bg-muted px-4 py-2 font-semibold text-foreground">{email}</p>
      )}
      <p className="text-sm">
        Open it to verify your account and you&apos;ll be signed in straight away. Not there? Check spam.
      </p>

      <div className="pt-3">
        {resendSuccess && (
          <p role="status" className="mb-3 flex items-center justify-center gap-2 text-sm text-foreground">
            <CheckCircle className="size-4 text-online" aria-hidden="true" />
            Sent. Give it a minute to arrive.
          </p>
        )}
        {resendError && (
          <p role="alert" className="mb-3 text-sm text-destructive">
            {resendError}
          </p>
        )}
        <button
          type="button"
          onClick={handleResendEmail}
          disabled={!canResend || isResending || !email}
          className={authSecondaryButton + " disabled:cursor-not-allowed disabled:opacity-50"}
        >
          <RefreshCw className={`size-4 ${isResending ? "animate-spin" : ""}`} aria-hidden="true" />
          <span className="tabular-nums">
            {isResending ? "Sending…" : canResend ? "Resend the email" : `Resend in ${timeLeft}s`}
          </span>
        </button>
      </div>
    </AuthStatus>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" />}>
      <CheckEmailPage />
    </Suspense>
  );
}

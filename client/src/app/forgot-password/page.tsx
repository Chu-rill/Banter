"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail } from "lucide-react";
import { AuthError, AuthField, AuthNotice, AuthShell, AuthSubmit, authLink } from "@/components/auth/AuthKit";
import api from "@/lib/api";

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Enter an email address like name@example.com"),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

function ForgotPasswordPage() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (formData: ForgotPasswordFormData) => {
    try {
      setError("");
      setSuccess(false);

      await api.post("/auth/forgot-password", { email: formData.email });

      setSuccess(true);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } }; message?: string };
      setError(
        error.response?.data?.message ||
        error.message ||
        "Couldn't send the reset email. Try again in a moment."
      );
    }
  };

  return (
    <AuthShell
      railHeadline="Lost your line? We'll ring back."
      railLine="Tell us the email on your account and we'll send a link to set a new password."
      title="Reset your password"
      description="We'll email you a link to choose a new one."
    >
      {error && <AuthError>{error}</AuthError>}
      {success && (
        <AuthNotice>
          <span className="font-semibold">Check your email.</span> We&apos;ve sent you a password reset link.
        </AuthNotice>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <AuthField
          id="email"
          label="Email address"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <AuthSubmit busy={isSubmitting} disabled={success}>
          {success ? "Link sent" : "Send reset link"}
        </AuthSubmit>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link href="/login" className={authLink}>
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" />}>
      <ForgotPasswordPage />
    </Suspense>
  );
}

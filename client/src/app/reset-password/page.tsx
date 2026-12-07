"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Lock } from "lucide-react";
import Loader from "@/components/ui/Loader";
import { AuthError, AuthField, AuthNotice, AuthShell, AuthSubmit, authLink } from "@/components/auth/AuthKit";
import api from "@/lib/api";

const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number"
      ),
    confirmPassword: z.string().min(1, "Type your new password again to confirm it"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

function ResetPasswordPage() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  useEffect(() => {
    const tokenFromUrl = searchParams.get("token");
    if (!tokenFromUrl) {
      setError("This reset link is incomplete. Request a new one from the sign-in page.");
    } else {
      setToken(tokenFromUrl);
    }
  }, [searchParams]);

  const onSubmit = async (formData: ResetPasswordFormData) => {
    if (!token) {
      setError("This reset link isn't valid. Request a new one from the sign-in page.");
      return;
    }

    try {
      setError("");
      setSuccess(false);

      await api.post("/auth/reset-password", {
        token,
        newPassword: formData.newPassword,
        confirmPassword: formData.confirmPassword,
      });

      setSuccess(true);

      // Redirect to login after 3 seconds
      setTimeout(() => {
        router.push("/login?message=" + encodeURIComponent("Password changed. Sign in with your new one."));
      }, 3000);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } }; message?: string };
      setError(
        error.response?.data?.message ||
        error.message ||
        "Couldn't change your password. The link may have expired, so request a new one."
      );
    }
  };

  return (
    <AuthShell
      railHeadline="New password, same crew."
      railLine="Pick something strong. Your rooms and DMs will be right where you left them."
      title="Choose a new password"
    >
      {error && <AuthError>{error}</AuthError>}
      {success && (
        <AuthNotice>
          <span className="font-semibold">Password changed.</span> Taking you to sign in…
        </AuthNotice>
      )}

      {!token && !error ? (
        <div className="grid place-items-center py-8" aria-busy="true">
          <Loader size={40} />
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <AuthField
            id="newPassword"
            label="New password"
            icon={Lock}
            revealable
            autoComplete="new-password"
            placeholder="Mixed case and a number"
            error={errors.newPassword?.message}
            {...register("newPassword")}
          />
          <AuthField
            id="confirmPassword"
            label="Confirm password"
            icon={Lock}
            revealable
            autoComplete="new-password"
            placeholder="Type it again"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
          <AuthSubmit busy={isSubmitting} disabled={success || !token}>
            {success ? "Password changed" : "Set new password"}
          </AuthSubmit>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-muted-foreground">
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
      <ResetPasswordPage />
    </Suspense>
  );
}

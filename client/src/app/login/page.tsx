"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, Lock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { GoogleOAuthButton } from "../../components/auth/GoogleOAuthButton";
import Loader from "@/components/ui/Loader";
import {
  AuthDivider,
  AuthError,
  AuthField,
  AuthNotice,
  AuthShell,
  AuthSubmit,
  authLink,
} from "@/components/auth/AuthKit";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Enter an email address like name@example.com"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

function LoginPage() {
  const [error, setError] = useState("");
  const { login, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      router.push("/chat");
    }
  }, [isAuthenticated, authLoading, router]);

  // A message passed along by another page (e.g. after a password reset).
  const notice = searchParams.get("message");

  const onSubmit = async (data: LoginFormData) => {
    try {
      setError("");
      await login(data.email, data.password);
    } catch (err: unknown) {
      const error = err as { message?: string };
      setError(error.message || "Couldn't sign you in. Check your email and password, then try again.");
    }
  };

  if (authLoading) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background" aria-busy="true">
        <Loader size={64} />
      </div>
    );
  }

  return (
    <AuthShell
      railHeadline="Welcome back to the studio."
      railLine="Your rooms, your DMs and your calls are where you left them."
      title="Sign in"
      description={
        <>
          New to Banter?{" "}
          <Link href="/register" className={authLink}>
            Create an account
          </Link>
        </>
      }
    >
      {notice && <AuthNotice>{notice}</AuthNotice>}
      {error && <AuthError>{error}</AuthError>}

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
        <AuthField
          id="password"
          label="Password"
          icon={Lock}
          revealable
          autoComplete="current-password"
          placeholder="Your password"
          error={errors.password?.message}
          hint={
            <Link href="/forgot-password" className={`${authLink} text-sm`}>
              Forgot your password?
            </Link>
          }
          {...register("password")}
        />
        <AuthSubmit busy={isSubmitting}>Sign in</AuthSubmit>
      </form>

      <AuthDivider>or</AuthDivider>
      <GoogleOAuthButton mode="login" disabled={isSubmitting} />
    </AuthShell>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" />}>
      <LoginPage />
    </Suspense>
  );
}

"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { User, Mail, Lock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { GoogleOAuthButton } from "../../components/auth/GoogleOAuthButton";
import Loader from "@/components/ui/Loader";
import { AuthDivider, AuthError, AuthField, AuthShell, AuthSubmit, authLink } from "@/components/auth/AuthKit";

const registerSchema = z
  .object({
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(20, "Username must be less than 20 characters")
      .regex(
        /^[a-zA-Z0-9_]+$/,
        "Username can only contain letters, numbers, and underscores"
      ),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Enter an email address like name@example.com"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number"
      ),
    confirmPassword: z.string().min(1, "Type your password again to confirm it"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

function RegisterPage() {
  const [error, setError] = useState("");
  const {
    register: registerUser,
    isAuthenticated,
    isLoading: authLoading,
  } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const password = watch("password");

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      router.push("/chat");
    }
  }, [isAuthenticated, authLoading, router]);

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setError("");
      await registerUser(data.username, data.email, data.password);
    } catch (err: unknown) {
      const error = err as { message?: string };
      setError(error.message || "Couldn't create your account. Try again in a moment.");
    }
  };

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;
    return strength;
  };

  const getPasswordStrengthText = (strength: number) => {
    switch (strength) {
      case 0:
      case 1:
        return "Very weak";
      case 2:
        return "Weak";
      case 3:
        return "Fair";
      case 4:
        return "Strong";
      case 5:
        return "Very strong";
      default:
        return "";
    }
  };

  // Weak to strong reads as a filling meter in ink, turning line-green when
  // strong. Red stays reserved for live states and errors.
  const getPasswordStrengthColor = (strength: number) =>
    strength >= 4 ? "bg-online" : "bg-primary dark:bg-foreground";

  if (authLoading) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background" aria-busy="true">
        <Loader size={64} />
      </div>
    );
  }

  const passwordStrength = password ? getPasswordStrength(password) : 0;

  return (
    <AuthShell
      railHeadline="Get your crew on the line."
      railLine="Rooms for the group, DMs for the side chat, and a call when typing isn't enough."
      title="Create your account"
      description={
        <>
          Already on Banter?{" "}
          <Link href="/login" className={authLink}>
            Sign in
          </Link>
        </>
      }
    >
      {error && <AuthError>{error}</AuthError>}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <AuthField
          id="username"
          label="Username"
          icon={User}
          autoComplete="username"
          placeholder="Letters, numbers and _"
          error={errors.username?.message}
          {...register("username")}
        />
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
          autoComplete="new-password"
          placeholder="Choose a password"
          error={errors.password?.message}
          hint={
            password ? (
              <div>
                <div className="flex gap-1" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <span
                      key={level}
                      className={`h-1.5 w-full rounded-full transition-colors duration-300 ${
                        level <= passwordStrength ? getPasswordStrengthColor(passwordStrength) : "bg-muted"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground" aria-live="polite">
                  Strength: <span className="font-semibold text-foreground">{getPasswordStrengthText(passwordStrength)}</span>
                </p>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                At least 8 characters, with upper and lower case and a number.
              </p>
            )
          }
          {...register("password")}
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
        <AuthSubmit busy={isSubmitting}>Create account</AuthSubmit>
      </form>

      <AuthDivider>or</AuthDivider>
      <GoogleOAuthButton mode="register" disabled={isSubmitting} />
    </AuthShell>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" />}>
      <RegisterPage />
    </Suspense>
  );
}

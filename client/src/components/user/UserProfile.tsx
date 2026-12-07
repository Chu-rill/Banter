"use client";

import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera, Edit3, Save, AlertCircle, Check, LogOut, Palette } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { uploadApi } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";
import Loader from "@/components/ui/Loader";
import { Avatar } from "@/components/ui/Avatar";
import { Modal } from "@/components/ui/Modal";

interface UserProfileProps {
  onClose: () => void;
  onOpenThemeCustomizer?: () => void;
}


const profileSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be less than 20 characters")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores"
    ),
  email: z.string().min(1, "Email is required").email(),
  bio: z.string().max(200, "Bio must be less than 200 characters").optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function UserProfile({
  onClose,
  onOpenThemeCustomizer,
}: UserProfileProps) {
  const { user, updateUser, logout, refreshUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarKey, setAvatarKey] = useState(Date.now());

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: user?.username || "",
      email: user?.email || "",
      bio: user?.bio || "",
    },
  });

  useEffect(() => {
    reset({
      username: user?.username || "",
      email: user?.email || "",
      bio: user?.bio || "",
    });
    setAvatarKey(Date.now());
  }, [user, reset]);

  const onSubmit = async (data: ProfileFormData) => {
    try {
      setError("");
      setSuccess("");
      await updateUser({
        username: data.username,
        email: data.email,
        bio: data.bio,
      });
      setSuccess("Profile updated successfully!");
      setIsEditing(false);
    } catch (err: unknown) {
      const e = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(e.response?.data?.message || "Couldn't save your profile. Try again.");
    }
  };

  const handleAvatarUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/"))
      return setError("That file isn't an image. Choose a photo instead.");
    if (file.size > 5 * 1024 * 1024)
      return setError("That photo is over 5 MB. Choose a smaller one.");

    try {
      setIsUploading(true);
      setError("");
      await uploadApi.uploadAvatar(file);
      await refreshUser();
      setSuccess("Avatar updated successfully!");
    } catch (err: unknown) {
      const e = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(e.response?.data?.message || "Couldn't upload your photo. Try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancel = () => {
    reset({
      username: user?.username || "",
      email: user?.email || "",
      bio: user?.bio || "",
    });
    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  const bioLength = watch("bio")?.length ?? 0;
  const fieldLocked = !isEditing && "cursor-not-allowed bg-muted";

  return (
    <Modal
      open
      onClose={onClose}
      title="Your profile"
      description="How you show up on the lines"
      size="sm"
      footer={
        <Button variant="destructive" size="sm" className="w-full gap-2" onClick={logout}>
          <LogOut className="size-4" aria-hidden="true" />
          Sign out
        </Button>
      }
    >
      <div className="space-y-6">
        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/50 p-3">
            <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}
        {success && (
          <div role="status" className="flex items-center gap-2 rounded-lg border border-border bg-muted p-3">
            <Check className="size-4 shrink-0 text-online" aria-hidden="true" />
            <p className="text-sm">{success}</p>
          </div>
        )}

        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <Avatar
              key={avatarKey}
              name={user?.username}
              src={user?.avatar ? `${user.avatar}${user.avatar.includes("?") ? "&" : "?"}t=${avatarKey}` : undefined}
              seed={user?.id}
              size="xl"
            />
            {isUploading && (
              <div className="absolute inset-0 grid place-items-center rounded-full bg-[#0B0D26]/55">
                <Loader size={24} color="hsl(var(--primary-foreground))" />
              </div>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              aria-label="Change photo"
              className="absolute -bottom-1 -right-1 grid size-8 place-items-center rounded-full border-2 border-card bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Camera className="size-4" aria-hidden="true" />
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </div>
          <div className="min-w-0">
            <p className="callsign truncate text-2xl font-black leading-tight">{user?.username}</p>
            <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        <section aria-labelledby="account-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 id="account-heading" className="callsign text-[13px] font-extrabold text-muted-foreground">
              Account
            </h3>
            {!isEditing ? (
              <Button variant="outline" size="sm" onClick={() => setIsEditing(true)} className="gap-1.5">
                <Edit3 className="size-3.5" aria-hidden="true" />
                Edit
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={handleCancel} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleSubmit(onSubmit)} disabled={isSubmitting} className="gap-1.5">
                  <Save className="size-3.5" aria-hidden="true" />
                  Save
                </Button>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              {...register("username")}
              label="Username"
              disabled={!isEditing}
              error={errors.username?.message}
              className={cn(fieldLocked)}
            />
            <Input
              {...register("email")}
              label="Email address"
              type="email"
              disabled={!isEditing}
              error={errors.email?.message}
              className={cn(fieldLocked)}
            />
            <div>
              <label htmlFor="profile-bio" className="mb-2 block text-sm font-medium">
                Bio
              </label>
              <textarea
                id="profile-bio"
                {...register("bio")}
                disabled={!isEditing}
                rows={3}
                maxLength={200}
                placeholder="A line about you"
                className={cn(
                  "w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground transition-colors focus:border-ring focus:outline-none",
                  fieldLocked
                )}
              />
              {errors.bio && <p className="mt-1 text-sm text-destructive">{errors.bio.message}</p>}
              {isEditing && (
                <p className="mt-1 text-right text-xs tabular-nums text-muted-foreground">
                  {200 - bioLength} characters left
                </p>
              )}
            </div>
          </form>
        </section>

        {onOpenThemeCustomizer && (
          <Button variant="outline" className="w-full gap-2" onClick={onOpenThemeCustomizer}>
            <Palette className="size-4" aria-hidden="true" />
            Appearance &amp; accessibility
          </Button>
        )}
      </div>
    </Modal>
  );
}

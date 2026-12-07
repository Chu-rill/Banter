"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Globe, Lock, Check, AlertCircle } from "lucide-react";
import { roomApi } from "@/lib/api/roomApi";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";
import { Room } from "@/types";
import toast from "react-hot-toast";

const createRoomSchema = z.object({
  name: z
    .string()
    .min(3)
    .max(50)
    .regex(/^[a-zA-Z0-9\s\-_]+$/),
  description: z.string().max(200).optional(),
  type: z.enum(["PUBLIC", "PRIVATE"]),
  mode: z.enum(["CHAT", "VIDEO", "BOTH"]),
  maxParticipants: z.number().min(2).max(100),
});

type CreateRoomFormData = z.infer<typeof createRoomSchema>;

interface CreateRoomProps {
  onClose: () => void;
  onRoomCreated: (room: Room) => void;
}

export default function CreateRoom({
  onClose,
  onRoomCreated,
}: CreateRoomProps) {
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateRoomFormData>({
    resolver: zodResolver(createRoomSchema),
    defaultValues: { type: "PUBLIC", mode: "BOTH", maxParticipants: 10 },
  });

  const watchType = watch("type");

  const onSubmit = async (data: CreateRoomFormData) => {
    try {
      setError("");
      setIsSubmitting(true);
      const room = await roomApi.createRoom(data);
      onRoomCreated(room);
      toast.success("Room Created!");
      reset();
      onClose();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Couldn't create the room. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {error && (
        <div className="flex items-center space-x-2 p-4 border rounded-lg bg-card border-destructive/50">
          <AlertCircle className="w-5 h-5 text-destructive" />
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="room-name" className="block text-sm font-medium text-foreground">
          Room name
        </label>
        <Input
          id="room-name"
          {...register("name")}
          placeholder="e.g. Saturday 5-a-side"
          error={errors.name?.message}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="room-description" className="block text-sm font-medium text-foreground">
          Description (optional)
        </label>
        <Input
          id="room-description"
          {...register("description")}
          placeholder="What's this room about?"
          error={errors.description?.message}
        />
      </div>

      <div className="space-y-3">
        <p id="room-type-label" className="block text-sm font-medium text-foreground">
          Who can join
        </p>
        <div role="radiogroup" aria-labelledby="room-type-label" className="grid grid-cols-2 gap-3">
          {(["PUBLIC", "PRIVATE"] as const).map((type) => {
            const on = watchType === type;
            return (
              <button
                key={type}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setValue("type", type)}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl border-2 p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  on ? "border-ring bg-accent" : "border-border hover:border-input"
                )}
              >
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-lg",
                    on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}
                >
                  {type === "PUBLIC" ? <Globe className="size-5" /> : <Lock className="size-5" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{type === "PUBLIC" ? "Public" : "Private"}</span>
                  <span className="block text-xs text-muted-foreground">
                    {type === "PUBLIC" ? "Anyone can join" : "You approve who joins"}
                  </span>
                </span>
                {on && <Check className="absolute right-2.5 top-2.5 size-4 text-foreground" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="room-max" className="block text-sm font-medium text-foreground">
          Member limit
        </label>
        <select
          id="room-max"
          {...register("maxParticipants", { valueAsNumber: true })}
          defaultValue={10}
          className="h-11 w-full max-w-[12rem] rounded-lg border border-input bg-background px-3 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {Array.from({ length: 99 }, (_, i) => i + 2).map((num) => (
            <option key={num} value={num}>
              {num}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-border pt-5">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          loading={isSubmitting}
          disabled={isSubmitting}
        >
          Create room
        </Button>
      </div>
    </form>
  );
}

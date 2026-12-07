"use client";

import { useState, useRef } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Room } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import toast from "react-hot-toast";
import {
  Lock,
  Globe,
  Pencil,
  Check,
  LogOut,
  UserPlus,
  Trash,
  Camera,
} from "lucide-react";
import { roomApi } from "@/lib/api/roomApi";
import { useAuth } from "@/contexts/AuthContext";
import { useRooms } from "@/contexts/RoomsContext";
import { useChat } from "@/hooks/useRoomChat";
import Loader from "@/components/ui/Loader";

interface DetailsTabProps {
  room: Room;
  onClose: () => void;
  onLeaveRoom?: () => void;
}

export default function DetailsTab({
  room,
  onClose,
  onLeaveRoom,
}: DetailsTabProps) {
  const { user } = useAuth();
  const { loadRooms } = useRooms();
  const [isEditing, setIsEditing] = useState(false);
  const [editedRoom, setEditedRoom] = useState(room);
  const [loading, setLoading] = useState(false);
  // Deleting is permanent for everyone, so it takes a second, named click.
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isCreator = user?.id === room.creatorId;
  const isParticipant = room.participants?.some((p) => p.id === user?.id);
  const { leaveRoomWs } = useChat("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);


  const handleJoin = async () => {
    try {
      setLoading(true);
      await roomApi.joinRoom(room.id);
      loadRooms();
      toast.success(
        room.type === "PRIVATE" ? "Request sent. You'll get in once the host approves." : `You're in ${room.name}`
      );
    } catch (err) {
      console.error("Failed to join room", err);
      toast.error(room.type === "PRIVATE" ? "Couldn't send your request. Try again." : "Couldn't join this room. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLeave = async () => {
    try {
      setLoading(true);
      await leaveRoomWs(room.id);
      loadRooms();
      toast.success(`You left ${room.name}`);
      onLeaveRoom?.();
      onClose();
    } catch (err) {
      console.error("Failed to leave room", err);
      toast.error("Couldn't leave the room. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      await roomApi.updateRoom(room.id, {
        name: editedRoom.name,
        description: editedRoom.description,
        maxParticipants: editedRoom.maxParticipants,
        profilePicture: editedRoom.profilePicture,
      });
      toast.success("Room details saved");
      setIsEditing(false);
      loadRooms();
      onClose();

    } catch (err) {
      console.error("Failed to update room", err);
      toast.error("Couldn't save your changes. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setLoading(true);
      await roomApi.deleteRoom(room.id);
      loadRooms();
      onLeaveRoom?.();
      toast.success(`${room.name} was deleted`);
      onClose();
    } catch (error) {
      console.error("Failed to delete room", error);
      toast.error("Couldn't delete the room. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleProfilePictureUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("That file isn't an image. Choose a photo instead.");
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("That photo is over 5 MB. Choose a smaller one.");
      return;
    }

    try {
      setIsUploadingImage(true);
      const response = await roomApi.updateRoomProfilePicture(room.id, file);
      toast.success("Room photo updated");
      loadRooms();
      // Update local state
      setEditedRoom({
        ...editedRoom,
        profilePicture: response.data.profilePicture,
      });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(
        error.response?.data?.message || "Couldn't upload the photo. Try again."
      );
    } finally {
      setIsUploadingImage(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Room Info */}
      <div className="flex items-center space-x-4">
        <div className="relative">
          <Avatar name={room.name} src={room.profilePicture} seed={room.id} shape="room" size="xl" />

          {isCreator && (
            <>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingImage}
                className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors shadow-lg"
              >
                {isUploadingImage ? (
                  <Loader size={16} color="hsl(var(--primary-foreground))" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleProfilePictureUpload}
                className="hidden"
              />
            </>
          )}
        </div>
        <div className="flex-1">
          {isEditing ? (
            <Input
              value={editedRoom.name}
              onChange={(e) =>
                setEditedRoom({ ...editedRoom, name: e.target.value })
              }
              className="font-bold text-lg mb-2"
              placeholder="Room name"
            />
          ) : (
            <h3 className="font-bold text-lg mb-1">{room.name}</h3>
          )}
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            {room.type === "PRIVATE" ? (
              <>
                <Lock className="w-4 h-4" /> Private room
              </>
            ) : (
              <>
                <Globe className="w-4 h-4" /> Public room
              </>
            )}
          </p>
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="room-info-description" className="block text-sm font-medium text-muted-foreground">
          Description
        </label>
        {isEditing ? (
          <textarea
            id="room-info-description"
            value={editedRoom.description ?? ""}
            onChange={(e) =>
              setEditedRoom({
                ...editedRoom,
                description: e.target.value,
              })
            }
            className="mt-2 w-full resize-none rounded-lg border border-input bg-background p-3 text-base focus:outline-none focus:ring-2 focus:ring-ring"
            rows={3}
            placeholder="What's this room about?"
          />
        ) : (
          <p className="mt-1 max-w-[65ch] text-[15px] leading-relaxed">{room.description || "No description yet."}</p>
        )}
      </div>

      {/* Settings */}
      {isEditing && (
        <div>
          <label htmlFor="room-info-max" className="block text-sm font-medium text-muted-foreground">
            Member limit
          </label>
          <select
            id="room-info-max"
            value={editedRoom.maxParticipants}
            onChange={(e) =>
              setEditedRoom({
                ...editedRoom,
                maxParticipants: parseInt(e.target.value),
              })
            }
            className="mt-2 h-11 w-full max-w-[12rem] rounded-lg border border-input bg-background px-3 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {Array.from({ length: 99 }, (_, i) => i + 2).map((num) => (
              <option key={num} value={num}>
                {num}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4">
        <div className="flex items-center gap-2">
          {!isParticipant && !isCreator && (
            <Button onClick={handleJoin} disabled={loading}>
              <UserPlus className="w-4 h-4 mr-1" />
              {room.type === "PRIVATE" ? "Request to join" : "Join room"}
            </Button>
          )}

          {isParticipant && !isCreator && (
            <Button
              variant="outline"
              onClick={handleLeave}
              disabled={loading}
            >
              <LogOut className="w-4 h-4 mr-1" />
              Leave room
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isCreator && !isEditing && confirmDelete && (
            <div role="alert" className="flex flex-wrap items-center justify-end gap-2">
              <p className="text-sm">
                Delete <span className="font-semibold">{room.name}</span> and all its messages for everyone? This can&apos;t be undone.
              </p>
              <Button variant="ghost" onClick={() => setConfirmDelete(false)} disabled={loading}>
                Keep room
              </Button>
              <Button variant="destructive" onClick={handleDelete} disabled={loading}>
                <Trash className="w-4 h-4 mr-1" /> Delete room
              </Button>
            </div>
          )}

          {isCreator && !isEditing && !confirmDelete && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => setIsEditing(true)}
              >
                <Pencil className="w-4 h-4 mr-1" /> Edit
              </Button>
              <Button
                variant="destructive"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash className="w-4 h-4 mr-1" /> Delete room
              </Button>
            </div>
          )}

          {isCreator && isEditing && (
            <>
              <Button
                variant="ghost"
                onClick={() => {
                  setIsEditing(false);
                  setEditedRoom(room);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={loading}
              >
                <Check className="w-4 h-4 mr-1" /> Save changes
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

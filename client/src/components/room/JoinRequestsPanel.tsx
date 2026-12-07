"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { LoadingCard, InlineLoading } from "@/components/ui/LoadingSpinner";
import { Check } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import toast from "react-hot-toast";
import { roomApi } from "@/lib/api/roomApi";
import { JoinRequest } from "@/types";
import { socketService } from "@/lib/socket";

interface JoinRequestsPanelProps {
  roomId: string;
}

export default function JoinRequestsPanel({ roomId }: JoinRequestsPanelProps) {
  const [requests, setRequests] = useState<JoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    loadJoinRequests();
  }, [roomId]);

  // Listen for room join approvals to refresh the list
  useEffect(() => {
    const socket = socketService.getRoomMessageSocket();
    if (!socket) return;

    const handleMemberChange = () => {
      loadJoinRequests(); // Refresh the list when members change
    };

    socket.on("user-joined-room", handleMemberChange);
    socket.on("room-join-approved", handleMemberChange);

    return () => {
      socket.off("user-joined-room", handleMemberChange);
      socket.off("room-join-approved", handleMemberChange);
    };
  }, [roomId]);

  const loadJoinRequests = async () => {
    try {
      setLoading(true);
      const data = await roomApi.loadJoinRequests(roomId);

      setRequests(data?.data || []);
    } catch (error) {
      console.error("Failed to load join requests:", error);
      toast.error("Couldn't load join requests. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId: string) => {
    try {
      setProcessingId(requestId);
      await roomApi.approveJoinRequest(requestId);
      toast.success("Approved. They're in the room now.");
      setRequests(requests.filter((r) => r.id !== requestId));
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      console.error("Failed to approve request:", error);
      toast.error(err.response?.data?.message || "Couldn't approve the request. Try again.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeny = async (requestId: string) => {
    try {
      setProcessingId(requestId);
      await roomApi.denyJoinRequest(requestId);
      toast.success("Request declined");
      setRequests(requests.filter((r) => r.id !== requestId));
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      console.error("Failed to deny request:", error);
      toast.error(err.response?.data?.message || "Couldn't decline the request. Try again.");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div>
        <LoadingCard text="Loading join requests…" />
      </div>
    );
  }

  // Same row pattern as the members list next door.
  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">
        {requests.length === 0
          ? "No one's waiting to join."
          : requests.length === 1
            ? "1 person wants to join."
            : `${requests.length} people want to join.`}
      </p>

      {requests.length > 0 && (
        <ul className="space-y-1">
          {requests.map((request) => (
            <li
              key={request.id}
              className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-lg p-3 transition-colors hover:bg-muted/50"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Avatar name={request.user.username} src={request.user.avatar} seed={request.user.id} size="md" />
                <div className="min-w-0">
                  <p className="callsign truncate text-[15px] font-extrabold">{request.user.username}</p>
                  <span className="text-xs text-muted-foreground">Wants to join</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {processingId === request.id ? (
                  <InlineLoading />
                ) : (
                  <>
                    <Button size="sm" variant="ghost" onClick={() => handleDeny(request.id)} aria-label={`Decline ${request.user.username}`}>
                      Decline
                    </Button>
                    <Button size="sm" onClick={() => handleApprove(request.id)} aria-label={`Let ${request.user.username} in`}>
                      <Check className="mr-1 size-4" aria-hidden="true" />
                      Let in
                    </Button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

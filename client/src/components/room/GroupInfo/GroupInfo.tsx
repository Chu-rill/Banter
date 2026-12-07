// components/room/GroupInfo/GroupInfo.tsx
"use client";

import { useState } from "react";
import { Room } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { Modal, ModalTabPanel, ModalTabs } from "@/components/ui/Modal";
import MembersTab from "./MembersTab";
import DetailsTab from "./DetailsTab";
import JoinRequestsPanel from "../JoinRequestsPanel";

interface RoomDetailsProps {
  room: Room;
  onClose: () => void;
  onJoined?: (room: Room) => void;
  onUpdated?: (room: Room) => void;
  onLeaveRoom?: () => void;
}

type Tab = "details" | "members" | "requests";

export default function GroupInfo({ room, onClose, onLeaveRoom }: RoomDetailsProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("details");
  const isCreator = user?.id === room.creatorId;
  const isPrivateRoom = room.type === "PRIVATE";

  const tabs: { id: Tab; label: string }[] = [
    { id: "details", label: "Details" },
    { id: "members", label: `Members · ${room.participants?.length || 0}` },
    ...(isCreator && isPrivateRoom ? [{ id: "requests" as Tab, label: "Requests" }] : []),
  ];

  return (
    <Modal
      open
      onClose={onClose}
      title={room.name}
      description="Room info, members and join requests"
      size="lg"
      header={<ModalTabs<Tab> tabs={tabs} active={activeTab} onChange={setActiveTab} label="Room info sections" idBase="room-info" />}
    >
      <ModalTabPanel idBase="room-info" active={activeTab}>
        {activeTab === "details" ? (
          <DetailsTab room={room} onClose={onClose} onLeaveRoom={onLeaveRoom} />
        ) : activeTab === "members" ? (
          <MembersTab room={room} />
        ) : (
          <JoinRequestsPanel roomId={room.id} />
        )}
      </ModalTabPanel>
    </Modal>
  );
}

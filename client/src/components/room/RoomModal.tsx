"use client";

import { useState } from "react";
import { Room } from "@/types";
import { Modal, ModalTabPanel, ModalTabs } from "@/components/ui/Modal";
import JoinRoom from "./JoinRoom";
import CreateRoom from "./CreateRoom";

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRoomCreated: (room: Room) => void;
}

type Mode = "create" | "join";

export default function CreateRoomModal({ isOpen, onClose, onRoomCreated }: CreateRoomModalProps) {
  const [mode, setMode] = useState<Mode>("create");

  const handleClose = () => {
    setMode("create");
    onClose();
  };

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title={mode === "create" ? "New room" : "Join a room"}
      description={mode === "create" ? "Start a room for your crew" : "Find a room to join"}
      size="md"
      header={
        <ModalTabs<Mode>
          tabs={[
            { id: "create", label: "Create" },
            { id: "join", label: "Join" },
          ]}
          active={mode}
          onChange={setMode}
          label="Create or join"
          idBase="room-modal"
        />
      }
    >
      <ModalTabPanel idBase="room-modal" active={mode}>
        {mode === "create" ? (
          <CreateRoom onClose={handleClose} onRoomCreated={onRoomCreated} />
        ) : (
          <JoinRoom isOpen={isOpen} onClose={handleClose} onRoomJoined={onRoomCreated} currentRooms={[]} mode={mode} />
        )}
      </ModalTabPanel>
    </Modal>
  );
}

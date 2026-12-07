// Types
export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  isOnline?: boolean;
  lastSeen?: string;
  createdAt?: string;
  isVerified?: boolean;
}

export interface Room {
  id: string;
  name: string;
  description?: string;
  profilePicture?: string;
  type: "PUBLIC" | "PRIVATE";
  mode: "CHAT" | "VIDEO" | "BOTH";
  creatorId: string;
  participants: User[];
  maxParticipants: number;
  isActive: boolean;
  createdAt: string;
  price?: number;
  isPaid?: boolean;
}

export interface Message {
  id: string;
  roomId: string;
  userId: string;
  user: User;
  type: "TEXT" | "MEDIA" | "VOICE" | "SYSTEM";
  content?: string;
  mediaUrl?: string;
  mediaType?: "IMAGE" | "VIDEO" | "AUDIO" | "FILE";
  createdAt: string;
  isRead: boolean;
}

export interface Friend {
  id: string;
  requesterId: string;
  receiverId: string;
  requester: User;
  receiver: User;
  status: "PENDING" | "ACCEPTED" | "BLOCKED" | "DECLINED";
  createdAt: string;
}

export interface JoinRequest {
  id: string;
  roomId: string;
  userId: string;
  status: string;
  createdAt: string;
  user: {
    id: string;
    username: string;
    email: string;
    avatar?: string;
  };
}

export interface FriendEntry {
  friendshipId: string;
  status: "PENDING" | "ACCEPTED" | "BLOCKED" | "DECLINED";
  friend: User;
  senderId: string;
  receiverId: string;
}

export interface DirectMessage {
  id: string;
  participants: User[];
  lastMessage?: Message;
  lastMessageAt?: string;
  isActive: boolean;
  createdAt: string;
  unreadCount?: number;
}

export interface DirectMessageContext {
  selectedFriend: User | null;
  selectedDM: DirectMessage | null;
}

//Auth Responses
export interface AuthResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: User;
  token?: string;
  refreshToken?: string;
}

export interface UserResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: User | User[] | { users: User[]; pagination: UserPagination };
}

export interface RoomResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: Room;
}

export interface JoinRequestResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: JoinRequest[];
}
export interface RoomsResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: { rooms: Room[]; pagination: RoomPagination };
}

export interface MessageResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: Message[];
}

export interface ListFriendsResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: FriendEntry[];
}

export interface UserPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface RoomPagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// Error Response
export interface ErrorResponse {
  statusCode: number;
  success: boolean;
  message: string;
  error?: unknown;
}

export interface MessageWithUser extends Message {
  user: User;
  isOwn?: boolean;
  senderId: User;
  receiverId: User;
  /** Client-only: set while an own message is in flight or after it failed.
   *  Absent once the server has confirmed it. */
  delivery?: "sending" | "failed";
  /** Client-only: why a failed message didn't send, when the server said. */
  failReason?: string;
}

/** Last message and unread count for a room, from `get-room-summaries`. */
export interface RoomSummary {
  roomId: string;
  unreadCount: number;
  lastMessage: {
    id: string;
    type: Message["type"];
    content?: string | null;
    mediaType?: Message["mediaType"] | null;
    createdAt: string;
    user: { id: string; username: string };
  } | null;
}

export interface TypingUser {
  userId: string;
  username: string;
  roomId: string;
}

export interface SendMessage {
  roomId: string;
  type: "TEXT" | "MEDIA" | "VOICE" | "SYSTEM";
  content?: string;
  mediaUrl?: string;
  mediaType?: "IMAGE" | "VIDEO" | "AUDIO" | "FILE" | undefined;
}

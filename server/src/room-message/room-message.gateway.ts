import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { RoomMessageService } from './room-message.service';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { SendRoomMessageDto } from './validation';
import { RoomCacheService } from 'src/cache/room.cache';
import { RoomService } from 'src/room/room.service';
import { JwtService } from '@nestjs/jwt';
import { CreateRoomDto, RoomConnectionDto } from 'src/room/validation';
import { UserCacheService } from 'src/cache/user.cache';
import { FriendshipService } from 'src/friendship/friendship.service';
import { UserService } from 'src/user/user.service';

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

interface TypingUser {
  userId: string;
  username: string;
  timestamp: number;
}

interface RoomTypingState {
  roomId: string;
  typingUsers: Map<string, TypingUser>;
}

@WebSocketGateway({
  namespace: '/room-messages',
  cors: {
    origin: process.env.FRONTEND_URL?.split(',') || ['http://localhost:3000'],
    credentials: true,
  },
})
export class RoomMessageGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(RoomMessageGateway.name);
  private roomTypingState = new Map<string, RoomTypingState>();
  private typingTimeouts = new Map<string, NodeJS.Timeout>();

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly messageService: RoomMessageService,
    private readonly roomCache: RoomCacheService,
    private readonly roomService: RoomService,
    private readonly jwtService: JwtService,
    private readonly userCache: UserCacheService,
    private readonly friendshipService: FriendshipService,
    private readonly userService: UserService,
  ) {}

  // ===== CONNECTION/DISCONNECTION HANDLERS =====
  async handleConnection(client: AuthenticatedSocket) {
    const userId = await this.authenticateUser(client);
    if (!userId) {
      this.logger.warn(`Authentication failed for client ${client.id}`);
      client.emit('auth_error', { message: 'Authentication failed' });
      client.disconnect();
      return;
    }

    // Store userId in both places for consistency
    client.data.userId = userId;
    client.userId = userId;

    await this.userCache.setUserSocket(userId, client.id);
    client.join(userId);

    this.server.to(client.id).emit('connection', {
      message: 'Successfully connected to the room message gateway',
      userId,
    });
  }

  async handleDisconnect(client: AuthenticatedSocket) {
    let userId = client.data.userId || client.userId;

    if (!userId) {
      userId = await this.userCache.getUserBySocket(client.id);
    }

    if (userId) {
      await this.userCache.removeUserSocket(userId, client.id);
    }
  }

  // ===== AUTHENTICATION METHOD =====
  private async authenticateUser(client: Socket): Promise<string | null> {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '');

      if (token) {
        const decoded = await this.jwtService.verifyAsync(token);
        return decoded.userId || decoded.sub;
      }

      const userId = client.handshake.query?.userId as string;
      if (userId) {
        return userId;
      }

      return null;
    } catch (error) {
      this.logger.error('Authentication error:', error);
      return null;
    }
  }

  @SubscribeMessage('create-room')
  async handleCreateRoom(
    @MessageBody() data: CreateRoomDto,
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    // const { roomId, content, mediaUrl, type, mediaType } = data;
    const senderId = client.userId || client.data.userId;
    if (!senderId) {
      this.logger.error('No senderId found');
      client.emit('dm:error', { message: 'Not authenticated' });
      return;
    }

    try {
      const room = await this.roomService.createRoom(data, senderId);

      await this.roomCache.addUserToRoom(senderId, room.data.id, client.id);

      // Send confirmation to sender
      client.emit('room-created', room);
    } catch (error) {
      this.logger.error('Error handling creating room :', error);
      client.emit('create:error', {
        message: 'Failed to create room',
        userId: client.id,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  @SubscribeMessage('send-message')
  async handleSendMessage(
    @MessageBody() data: SendRoomMessageDto,
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    const { roomId, content, mediaUrl, type, mediaType } = data;
    const senderId = client.userId || client.data.userId;
    if (!senderId) {
      this.logger.error('No senderId found');
      client.emit('dm:error', { message: 'Not authenticated' });
      return;
    }

    const room = await this.roomService.findById(roomId);
    if (!room) {
      client.emit('error', { message: 'Room not found' });
      return;
    }

    try {
      // Remove user from typing state when sending message
      // this.removeUserFromTypingState(roomId, userId);

      const canSendMessage = await this.roomService.canMessage(
        roomId,
        senderId,
      );

      if (!canSendMessage) {
        this.logger.warn(`User ${senderId} cannot send message to ${roomId}`);
        client.emit('dm:error', {
          message: 'Cannot send message to this user',
        });
        return;
      }
      // Membership is verified above. If this socket isn't attached to the
      // room yet (a reconnect racing its join-room), attach it now rather
      // than rejecting: the old order saved the message, then errored, and a
      // retry posted it twice.
      const roomSocketId = await this.roomCache.getUsersocketByRoomId(
        senderId,
        roomId,
      );
      if (!roomSocketId) {
        await this.roomCache.addUserToRoom(senderId, roomId, client.id);
        await client.join(roomId);
      }

      const savedMessage = await this.messageService.sendMessage(
        roomId,
        senderId,
        content,
        type,
        mediaUrl,
        mediaType,
      );

      // Send confirmation to sender
      client.emit('message-sent', savedMessage);

      // Broadcast to all users in the room
      this.server.to(roomId).emit('new-message', savedMessage);
    } catch (error) {
      this.logger.error('Error handling room message:', error);
      client.emit('dm:error', {
        message: 'Failed to send message',
        receiverId: data.roomId,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  @SubscribeMessage('get-messages')
  async handleGetMessages(
    @MessageBody() data: { roomId: string; limit?: number; cursor?: string },
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    const userId = client.userId || client.data.userId;
    if (!userId) {
      client.emit('error', { message: 'Not authenticated' });
      return;
    }

    const { roomId, limit = 50, cursor } = data;

    const room = await this.roomService.findById(roomId);
    if (!room) {
      client.emit('error', { message: 'Room not found' });
      return;
    }

    try {
      const messages = await this.messageService.getRoomMessages(
        roomId,
        userId,
        limit,
        cursor,
      );

      // send only to the requesting client
      client.emit('messages', { roomId, messages });
    } catch (error) {
      this.logger.error('Error fetching messages:', error);
      client.emit('error', { message: 'Failed to fetch messages' });
    }
  }

  @SubscribeMessage('get-user-rooms')
  async handleGetUserRooms(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: any,
  ): Promise<string[]> {
    const userId = client.userId!;
    if (!userId) return [];

    const rooms = await this.roomCache.getUserRooms(userId);
    return rooms;
  }

  // Last message + unread count per room, for ranking the room list.
  // Returned as the acknowledgement payload.
  @SubscribeMessage('get-room-summaries')
  async handleGetRoomSummaries(@ConnectedSocket() client: AuthenticatedSocket) {
    const userId = client.userId || client.data.userId;
    if (!userId) return [];
    try {
      return await this.messageService.getRoomSummaries(userId);
    } catch (error) {
      this.logger.error('Error fetching room summaries:', error);
      return [];
    }
  }

  @SubscribeMessage('join-room')
  async handleJoinRoom(
    @MessageBody() data: RoomConnectionDto,
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    const userId = client.userId!;
    const { roomId } = data;
    let result: Awaited<ReturnType<RoomService['joinRoom']>>;
    try {
      result = await this.roomService.joinRoom(roomId, userId);
    } catch (error) {
      // Without this the rejection goes unhandled and the client never
      // learns why it isn't receiving the room's messages.
      this.logger.warn(`User ${userId} could not join ${roomId}: ${error}`);
      client.emit('join-error', {
        roomId,
        message: error instanceof Error ? error.message : 'Could not join room',
      });
      return;
    }

    await this.roomCache.addUserToRoom(userId, roomId, client.id);

    const roomSocketId = await this.roomCache.getUsersocketByRoomId(
      userId,
      roomId,
    );

    client.join(roomId); // Join the socket.io room
    if (roomSocketId) {
      client.to(roomId).emit('user-joined-room', result);
      client.emit('room-joined', result);
    }
  }

  @SubscribeMessage('leave-room')
  async handleLeaveRoom(
    @MessageBody() data: RoomConnectionDto,
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    const userId = client.userId!;
    const { roomId } = data;

    // Broadcast to room BEFORE removing user
    const result = await this.roomService.leaveRoom(roomId, userId);

    // Notify other users in the room
    client.to(roomId).emit('user-left-room', result);

    // Notify the leaving user
    // client.emit('room-left', result);

    // Leave the Socket.IO room
    client.leave(roomId);

    // Clean up cache
    await this.roomCache.removeUserFromRoom(userId, roomId);
  }

  @SubscribeMessage('typing-start')
  async handleTypingStart(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string },
  ) {
    const { roomId } = data;
    const userId = client.userId!;

    try {
      const user = await this.userService.getUserById(userId);

      if (!user) return;

      // Add user to typing state
      this.addUserToTypingState(roomId, {
        userId,
        username: user.data.username,
        timestamp: Date.now(),
      });

      // Broadcast typing indicator to other users in the room
      client.to(roomId).emit('user-typing', {
        userId,
        username: user.data.username,
        roomId,
      });

      // Set timeout to automatically remove user from typing state
      // const timeoutKey = `${roomId}:${userId}`;
      // if (this.typingTimeouts.has(timeoutKey)) {
      //   clearTimeout(this.typingTimeouts.get(timeoutKey)!);
      // }

      // const timeout = setTimeout(() => {
      //   this.removeUserFromTypingState(roomId, userId);
      //   client.to(roomId).emit('user-stopped-typing', {
      //     userId,
      //     roomId,
      //   });
      //   this.typingTimeouts.delete(timeoutKey);
      // }, 3000); // Stop typing after 3 seconds of inactivity

      // this.typingTimeouts.set(timeoutKey, timeout);
    } catch (error) {
      this.logger.error('Error handling typing start:', error);
    }
  }

  @SubscribeMessage('typing-stop')
  async handleTypingStop(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string },
  ) {
    const { roomId } = data;
    const userId = client.userId!;

    // Remove user from typing state
    this.removeUserFromTypingState(roomId, userId);

    // Clear timeout
    // const timeoutKey = `${roomId}:${userId}`;
    // if (this.typingTimeouts.has(timeoutKey)) {
    //   clearTimeout(this.typingTimeouts.get(timeoutKey)!);
    //   this.typingTimeouts.delete(timeoutKey);
    // }

    // Broadcast stop typing to other users in the room
    client.to(roomId).emit('user-stopped-typing', {
      userId,
      roomId,
    });
  }

  @SubscribeMessage('mark-messages-read')
  async handleMarkMessagesRead(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; lastMessageId: string },
  ) {
    const { roomId, lastMessageId } = data;
    const userId = client.userId!;

    try {
      // Update all messages in the room up to lastMessageId as read
      await this.messageService.markMessagesRead(roomId, userId, lastMessageId);

      // Notify other users that messages have been read
      client.to(roomId).emit('messages-read', {
        userId,
        roomId,
        lastMessageId,
        timestamp: new Date(),
      });

      client.emit('messages-marked-read', {
        roomId,
        lastMessageId,
      });
    } catch (error) {
      this.logger.error('Error marking messages as read:', error);
    }
  }

  // Helper methods
  private addUserToTypingState(roomId: string, typingUser: TypingUser) {
    if (!this.roomTypingState.has(roomId)) {
      this.roomTypingState.set(roomId, {
        roomId,
        typingUsers: new Map(),
      });
    }

    const roomState = this.roomTypingState.get(roomId)!;
    roomState.typingUsers.set(typingUser.userId, typingUser);
  }

  private removeUserFromTypingState(roomId: string, userId: string) {
    const roomState = this.roomTypingState.get(roomId);
    if (roomState) {
      roomState.typingUsers.delete(userId);

      // Clean up empty room states
      if (roomState.typingUsers.size === 0) {
        this.roomTypingState.delete(roomId);
      }
    }
  }

  private removeUserFromAllTypingStates(userId: string) {
    for (const [roomId, roomState] of this.roomTypingState.entries()) {
      if (roomState.typingUsers.has(userId)) {
        roomState.typingUsers.delete(userId);

        // Broadcast stop typing
        this.server.to(roomId).emit('user-stopped-typing', {
          userId,
          roomId,
        });

        // Clean up empty room states
        if (roomState.typingUsers.size === 0) {
          this.roomTypingState.delete(roomId);
        }
      }
    }

    // Clear all timeouts for this user
    for (const [key, timeout] of this.typingTimeouts.entries()) {
      if (key.endsWith(`:${userId}`)) {
        clearTimeout(timeout);
        this.typingTimeouts.delete(key);
      }
    }
  }

  async broadcastUserStatus(userId: string, isOnline: boolean) {
    try {
      // Get user's friends
      const data = await this.friendshipService.listFriends(userId);
      const friends = data.data;
      // const friendIds = friends.map((friendship) =>
      //   friendship.requesterId === userId
      //     ? friendship.receiverId
      //     : friendship.requesterId,
      // );

      // Broadcast status to friends
      for (const friendId of friends) {
        const friendSocketId = await this.userCache.getUserSocket(
          friendId.friend.id,
        );
        if (friendSocketId) {
          this.server.to(friendSocketId).emit('friend-status-change', {
            userId,
            isOnline,
            timestamp: new Date(),
          });
        }
      }
    } catch (error) {
      this.logger.error('Error broadcasting user status:', error);
    }
  }
}

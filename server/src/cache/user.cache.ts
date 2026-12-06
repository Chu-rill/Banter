import { Injectable, Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { CacheService } from './cache.service';

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

@Injectable()
export class UserCacheService {
  private readonly logger = new Logger(UserCacheService.name);

  constructor(private readonly cacheService: CacheService) {}

  // Store user-socket mapping
  async setUserSocket(userId: string, socketId: string): Promise<void> {
    try {
      // Store user -> socket mapping with 1 hour TTL
      await this.cacheService.set(`ws:user:${userId}`, socketId, 3600);

      // Store reverse mapping for cleanup
      await this.cacheService.set(`ws:socket:${socketId}`, userId, 3600);

      this.logger.log(`User ${userId} mapped to socket ${socketId}`);
    } catch (error) {
      this.logger.error(`Error setting user socket mapping:`, error);
    }
  }

  // Get socket ID for a user
  async getUserSocket(userId: string): Promise<string | null> {
    try {
      return await this.cacheService.get(`ws:user:${userId}`);
    } catch (error) {
      this.logger.error(`Error getting socket for user ${userId}:`, error);
      return null;
    }
  }

  // Get all socket IDs for a user (for multiple sessions)
  async getAllUserSockets(userId: string): Promise<string[]> {
    try {
      return await this.cacheService.smembers(`ws:user:${userId}:sockets`);
    } catch (error) {
      this.logger.error(`Error getting all sockets for user ${userId}:`, error);
      return [];
    }
  }

  // Remove user-socket mapping
  async removeUserSocket(userId: string, socketId: string): Promise<void> {
    try {
      await this.cacheService.del(`ws:user:${userId}`);
      await this.cacheService.del(`ws:socket:${socketId}`);

      this.logger.log(`Removed mapping for user ${userId}`);
    } catch (error) {
      this.logger.error(`Error removing user socket mapping:`, error);
    }
  }

  // Get user by socket ID
  async getUserBySocket(socketId: string): Promise<string | null> {
    try {
      return await this.cacheService.get(`ws:socket:${socketId}`);
    } catch (error) {
      this.logger.error(`Error getting user by socket ${socketId}:`, error);
      return null;
    }
  }

  // Check if user is online
  async isUserOnline(userId: string): Promise<boolean> {
    try {
      const exists = await this.cacheService.exists(`ws:user:${userId}`);
      return exists === 1;
    } catch (error) {
      this.logger.error(`Error checking if user ${userId} is online:`, error);
      return false;
    }
  }

  // Store offline messages
  async storeOfflineMessage(userId: string, message: any): Promise<void> {
    try {
      const key = `offline_messages:${userId}`;
      const existingMessages = await this.cacheService.get(key);
      const messages = existingMessages ? JSON.parse(existingMessages) : [];

      messages.push({
        ...message,
        storedAt: Date.now(),
      });

      // Keep only last 50 messages and set 7 days TTL
      const recentMessages = messages.slice(-50);
      await this.cacheService.set(
        key,
        JSON.stringify(recentMessages),
        7 * 24 * 60 * 60,
      );

      this.logger.log(`Stored offline message for user ${userId}`);
    } catch (error) {
      this.logger.error(`Error storing offline message:`, error);
    }
  }

  // Get offline messages
  async getOfflineMessages(userId: string): Promise<any[]> {
    try {
      const key = `offline_messages:${userId}`;
      const messages = await this.cacheService.get(key);

      if (messages) {
        // Clear messages after retrieving
        await this.cacheService.del(key);
        return JSON.parse(messages);
      }

      return [];
    } catch (error) {
      this.logger.error(
        `Error getting offline messages for user ${userId}:`,
        error,
      );
      return [];
    }
  }

  // Get all rooms a user is in
  async getUserRooms(userId: string): Promise<string[]> {
    try {
      return await this.cacheService.smembers(`ws:user_rooms:${userId}`);
    } catch (error) {
      this.logger.error(`Error getting user rooms:`, error);
      return [];
    }
  }

  // Send message to all user sessions
  async sendToAllUserSockets(
    server: Server,
    userId: string,
    event: string,
    data: any,
  ): Promise<boolean> {
    try {
      const socketIds = await this.getAllUserSockets(userId);

      if (socketIds.length > 0) {
        socketIds.forEach((socketId) => {
          server.to(socketId).emit(event, data);
        });
        return true;
      }

      return false; // User is offline
    } catch (error) {
      this.logger.error(`Error sending to all user sockets:`, error);
      return false;
    }
  }
}

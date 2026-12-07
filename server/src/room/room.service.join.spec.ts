import { describe, it, expect, jest } from '@jest/globals';
import { BadRequestException } from '@nestjs/common';
import { RoomService } from './room.service';

/**
 * joinRoom gates NEW members (capacity, private approval). Existing members
 * re-attach on every room open and reconnect, and must never be refused,
 * or they silently stop receiving the room's messages.
 */
describe('RoomService.joinRoom', () => {
  const fullRoom = {
    id: 'room1',
    type: 'PUBLIC',
    creatorId: 'owner',
    maxParticipants: 2,
    participants: [{ id: 'member' }, { id: 'owner' }],
  };

  const make = (room: object, isMember: boolean) => {
    const repo = {
      getRoomById: jest.fn<(...a: any[]) => Promise<any>>().mockResolvedValue(room),
      isRoomMember: jest.fn<(...a: any[]) => Promise<any>>().mockResolvedValue(isMember),
      joinRoom: jest.fn<(...a: any[]) => Promise<any>>().mockResolvedValue({ id: 'room1' }),
      getJoinRequest: jest.fn<(...a: any[]) => Promise<any>>().mockResolvedValue(null),
    };
    const users = { getUserById: jest.fn<(...a: any[]) => Promise<any>>().mockResolvedValue({ username: 'ada' }) };
    const messages = { sendSystemMessage: jest.fn<(...a: any[]) => Promise<any>>().mockResolvedValue({ id: 'sys' }) };
    const cache = { invalidate: jest.fn(), del: jest.fn(), delete: jest.fn() };
    const service = new RoomService(
      repo as any,
      users as any,
      {} as any,
      messages as any,
      {} as any,
      {} as any,
      {} as any,
      cache as any,
    );
    // Cache invalidation isn't under test.
    jest.spyOn(service as any, 'invalidateRoomCache').mockImplementation(() => {});
    return { service, repo, messages };
  };

  it('lets an existing member re-join a full room, without a system message', async () => {
    const { service, messages } = make(fullRoom, true);
    const result = await service.joinRoom('room1', 'member');
    expect(result.success).toBe(true);
    expect(messages.sendSystemMessage).not.toHaveBeenCalled();
  });

  it('still refuses a new member when the room is full', async () => {
    const { service, repo } = make(fullRoom, false);
    await expect(service.joinRoom('room1', 'stranger')).rejects.toThrow(
      new BadRequestException('Room is full'),
    );
    expect(repo.joinRoom).not.toHaveBeenCalled();
  });

  it('lets an existing member re-join a private room without a join request', async () => {
    const { service, repo } = make({ ...fullRoom, type: 'PRIVATE', maxParticipants: 50 }, true);
    await expect(service.joinRoom('room1', 'member')).resolves.toMatchObject({ success: true });
    expect(repo.getJoinRequest).not.toHaveBeenCalled();
  });

  it('still requires approval for a new member of a private room', async () => {
    const { service } = make({ ...fullRoom, type: 'PRIVATE', maxParticipants: 50 }, false);
    await expect(service.joinRoom('room1', 'stranger')).rejects.toThrow(
      'You need to request to join this private room',
    );
  });
});

import { Module, Global } from '@nestjs/common';
import { CacheService } from './cache.service';
import { CacheController } from './cache.controller';
import { RoomCacheService } from './room.cache';
import { UserCacheService } from './user.cache';

// Global so every module shares the SAME in-memory cache instance.
// (Importing this module elsewhere is not needed.)
@Global()
@Module({
  providers: [
    {
      provide: CacheService,
      useFactory: () =>
        new CacheService({
          stdTTL: 3600, // 1 hour default
          checkperiod: 120, // Check every 2 minutes
          useClones: true,
        }),
    },
    RoomCacheService,
    UserCacheService,
  ],
  exports: [CacheService, RoomCacheService, UserCacheService],
  controllers: [CacheController],
})
export class CacheModule {}

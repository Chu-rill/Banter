import { Module } from '@nestjs/common';
import { DirectMessageService } from './direct-message.service';
import { DirectMessageGateway } from './direct-message.gateway';
import { PrismaModule } from 'src/prisma/prisma.module';
import { DirectMessageRepository } from './direct-message-repository';
import { GatewayModule } from 'src/gateway/gateway.module';
import { JwtModule } from '@nestjs/jwt';
import { FriendshipModule } from 'src/friendship/friendship.module';
import { CacheModule } from 'src/cache/cache.module';

@Module({
  providers: [
    DirectMessageGateway,
    DirectMessageService,
    DirectMessageRepository,
  ],
  imports: [
    PrismaModule,
    GatewayModule,
    CacheModule,
    FriendshipModule,
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '2h' },
    }),
  ],
})
export class DirectMessageModule {}

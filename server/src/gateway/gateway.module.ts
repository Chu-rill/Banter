import { Module } from '@nestjs/common';
import { AppGateway } from './app.gateway';
import { JwtModule } from '@nestjs/jwt';
import { CacheModule } from 'src/cache/cache.module';

@Module({
  providers: [AppGateway],
  exports: [AppGateway],
  imports: [
    CacheModule,
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '2h' },
    }),
  ],
})
export class GatewayModule {}

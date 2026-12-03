import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CommunitiesModule } from './core/communities/communities.module.js';

@Module({
  imports: [CommunitiesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

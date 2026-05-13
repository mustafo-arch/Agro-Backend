import { Module } from '@nestjs/common';
import { LoadsService } from './loads.service';
import { LoadsController } from './loads.controller';
import { PrismaService } from '../prisma/prisma.service';
import { LoadsCron } from './loads.cron';

@Module({
  controllers: [LoadsController],
  providers: [LoadsService, PrismaService, LoadsCron],
})
export class LoadsModule {}
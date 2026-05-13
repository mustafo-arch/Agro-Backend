import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { LoadStatus } from '@prisma/client';

@Injectable()
export class LoadsCron {
  private readonly logger = new Logger(LoadsCron.name);

  constructor(private prisma: PrismaService) {}

  // 🔥 har 1 minut ishlaydi
  @Cron('*/1 * * * *')
  async handleExpireLoads() {
    const now = new Date();

    const result = await this.prisma.load.updateMany({
      where: {
        status: LoadStatus.RESERVED,
        expiresAt: {
          lt: now,
        },
      },
      data: {
        status: LoadStatus.OPEN,
        driverId: null,
        reservedBy: null,
        expiresAt: null,
      },
    });

    if (result.count > 0) {
      this.logger.log(`Expired loads reset: ${result.count}`);
    }
  }
}
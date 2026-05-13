import {
  Injectable,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { containsBadWords } from '../common/utils/profanity';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

async send(user, dto) {
  const now = new Date();

  const dbUser = await this.prisma.user.findUnique({
    where: { id: user.sub },
  });

  if (dbUser?.tempBlockedUntil && dbUser.tempBlockedUntil > now) {
    throw new ForbiddenException('You are temporarily blocked');
  }

  const order = await this.prisma.order.findUnique({
    where: { id: dto.orderId },
    include: {
      load: {
        select: { farmerId: true },
      },
    },
  });

  if (!order) throw new BadRequestException('Order not found');

  const isParticipant =
    user.sub === order.buyerId ||
    user.sub === order.load.farmerId ||
    (order.driverId && user.sub === order.driverId);

  if (!isParticipant) {
    throw new ForbiddenException('Not participant');
  }

  if (!['ACCEPTED', 'IN_DELIVERY'].includes(order.status)) {
    throw new ForbiddenException('Chat not available');
  }

  if (containsBadWords(dto.text)) {
    const warnings = (dbUser?.warningCount || 0) + 1;

    let blockTime = 0;

    if (warnings === 1) {
      await this.prisma.user.update({
        where: { id: user.sub },
        data: { warningCount: warnings },
      });

      throw new BadRequestException('Warning: inappropriate language');
    }

    if (warnings === 2) blockTime = 3;
    if (warnings >= 3) blockTime = 10;

    await this.prisma.user.update({
      where: { id: user.sub },
      data: {
        warningCount: warnings,
        tempBlockedUntil: new Date(Date.now() + blockTime * 60 * 1000),
      },
    });

    throw new ForbiddenException(`Blocked for ${blockTime} minutes`);
  }

  return this.prisma.message.create({
    data: {
      orderId: dto.orderId,
      senderId: user.sub,
      text: dto.text,
    },
  });
}

async getMessages(orderId: string, user) {
  const order = await this.prisma.order.findUnique({
    where: { id: orderId },
    include: { load: true },
  });

  if (!order) throw new BadRequestException('Order not found');

  if (
    user.sub !== order.buyerId &&
    user.sub !== order.driverId &&
    user.sub !== order.load.farmerId
  ) {
    throw new ForbiddenException('Not participant');
  }

  return this.prisma.message.findMany({
    where: { orderId },
    orderBy: { createdAt: 'asc' },
  });
}

 
}
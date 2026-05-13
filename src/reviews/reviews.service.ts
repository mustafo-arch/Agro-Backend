import {
  Injectable,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LoadStatus } from '@prisma/client';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(user, dto) {
    const load = await this.prisma.load.findUnique({
      where: { id: dto.loadId },
    });

    if (!load) throw new BadRequestException('Load not found');

    // ❗ only completed
    if (load.status !== LoadStatus.COMPLETED) {
      throw new BadRequestException('Cannot review yet');
    }

    // ❗ only participants
    if (
      user.sub !== load.farmerId &&
      user.sub !== load.driverId
    ) {
      throw new ForbiddenException('Not participant');
    }

    // ❗ cannot review yourself
    if (user.sub === dto.toUserId) {
      throw new BadRequestException('Cannot review yourself');
    }

    // ❗ must review the other side
    if (
      dto.toUserId !== load.farmerId &&
      dto.toUserId !== load.driverId
    ) {
      throw new BadRequestException('Invalid target');
    }

    // ❗ prevent duplicate review
    const exists = await this.prisma.review.findFirst({
      where: {
        loadId: dto.loadId,
        fromUserId: user.sub,
      },
    });

    if (exists) {
      throw new BadRequestException('Already reviewed');
    }

    // ✅ create review
    const review = await this.prisma.review.create({
      data: {
        loadId: dto.loadId,
        fromUserId: user.sub,
        toUserId: dto.toUserId,
        rating: dto.rating,
        comment: dto.comment,
      },
    });

    // 🔥 update rating
    const reviews = await this.prisma.review.findMany({
      where: { toUserId: dto.toUserId },
    });

    const avg =
      reviews.reduce((sum, r) => sum + r.rating, 0) /
      reviews.length;

    await this.prisma.user.update({
      where: { id: dto.toUserId },
      data: {
        rating: avg,
        totalOrders: { increment: 1 },
      },
    });

    return review;
  }
}
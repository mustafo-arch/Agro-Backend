import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // ME
  async getMe(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        phone: true,
        role: true,
        rating: true,
        totalOrders: true,
        isVerified: true,
      },
    });
  }

  // UPDATE PROFILE
  async update(userId: string, dto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: dto,
    });
  }

  // GET USER
  async getUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        rating: true,
        totalOrders: true,
      },
    });

    if (!user) throw new NotFoundException();

    return user;
  }

  // REVIEWS
  async getUserReviews(userId: string) {
    return this.prisma.review.findMany({
      where: { toUserId: userId },
      include: {
        fromUser: {
          select: { id: true, name: true },
        },
      },
    });
  }

  // ADMIN
  async getAllUsers() {
    return this.prisma.user.findMany();
  }
}
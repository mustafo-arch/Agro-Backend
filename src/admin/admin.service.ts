import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LoadStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // ================= DASHBOARD =================
  async getDashboard() {
    const [users, loads, completedLoads, reports] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.load.count(),
        this.prisma.load.count({
          where: { status: LoadStatus.COMPLETED },
        }),
        this.prisma.report.count(),
      ]);

    return {
      users,
      loads,
      completedLoads,
      reports,
    };
  }

  // ================= USERS STATS =================
  async getUsersStats() {
    return this.prisma.user.groupBy({
      by: ['role'],
      _count: {
        _all: true,
      },
    });
  }

  // ================= TOP DRIVERS =================
  async topDrivers() {
    return this.prisma.user.findMany({
      where: {
        role: 'DRIVER',
        isBlocked: false,
      },
      orderBy: {
        totalOrders: 'desc',
      },
      take: 5,
      select: {
        id: true,
        name: true,
        rating: true,
        totalOrders: true,
      },
    });
  }

  // ================= BLOCK USER =================
  async blockUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.isBlocked) {
      throw new BadRequestException('User already blocked');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { isBlocked: true },
    });
  }

  // ================= UNBLOCK USER =================
  async unblockUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.isBlocked) {
      throw new BadRequestException('User is not blocked');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { isBlocked: false },
    });
  }

  // ================= REPORTS =================
  async getReports() {
    return this.prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        reporter: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        reportedUser: {
          select: {
            id: true,
            name: true,
            phone: true,
            isBlocked: true,
          },
        },
      },
    });
  }


  // ================= PENDING USERS =================
async getPendingUsers() {
  return this.prisma.user.findMany({
    where: {
      isVerified: false,
      isBlocked: false,
      role: { in: ['FARMER', 'DRIVER'] },
    },
    select: {
      id: true,
      name: true,
      phone: true,
      role: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });
}

// ================= VERIFY USER =================
async verifyUser(userId: string) {
  const user = await this.prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new NotFoundException('User not found');
  }

  if (user.isVerified) {
    throw new BadRequestException('Already verified');
  }

  return this.prisma.user.update({
    where: { id: userId },
    data: { isVerified: true },
  });
}

// ================= REJECT USER =================
async rejectUser(userId: string) {
  const user = await this.prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new NotFoundException('User not found');
  }

  return this.prisma.user.update({
    where: { id: userId },
    data: {
      isBlocked: true, // yoki delete ham qilsa bo‘ladi
    },
  });
}
}
import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OrderStatus, Role } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  // ================= CREATE =================
  async create(user: any, dto: { loadId: string }) {
    const load = await this.prisma.load.findUnique({
      where: { id: dto.loadId },
    });

    if (!load) throw new NotFoundException('Load not found');

    if (load.status !== 'OPEN') {
      throw new BadRequestException('Load not available');
    }

    const order = await this.prisma.order.create({
      data: {
        loadId: dto.loadId,
        buyerId: user.sub,
        status: OrderStatus.PENDING,
      },
    });

    // 🔔 FARMERGA NOTIFICATION
    await this.prisma.notification.create({
      data: {
        userId: load.farmerId,
        title: 'New Order',
        message: 'You have a new order request',
      },
    });

    return order;
  }

  // ================= ACCEPT =================
  async accept(user: any, orderId: string) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { load: true },
      });

      if (!order) throw new NotFoundException();

      if (order.load.farmerId !== user.sub) {
        throw new ForbiddenException('Not your load');
      }

      if (order.status !== OrderStatus.PENDING) {
        throw new BadRequestException('Invalid status');
      }

      const updated = await tx.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.ACCEPTED },
      });

      // boshqa orderlarni reject
      await tx.order.updateMany({
        where: {
          loadId: order.loadId,
          id: { not: orderId },
          status: OrderStatus.PENDING,
        },
        data: { status: OrderStatus.REJECTED },
      });

      // load band bo‘ladi
      await tx.load.update({
        where: { id: order.loadId },
        data: { status: 'RESERVED' },
      });

      // 🔔 BUYERGA NOTIFICATION
      await tx.notification.create({
        data: {
          userId: order.buyerId,
          title: 'Order Accepted',
          message: 'Your order has been accepted',
        },
      });

      return updated;
    });
  }

  // ================= REJECT =================
  async reject(user: any, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { load: true },
    });

    if (!order) throw new NotFoundException();

    if (order.load.farmerId !== user.sub) {
      throw new ForbiddenException();
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('Cannot reject');
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.REJECTED },
    });
  }

  // ================= ASSIGN DRIVER =================
  async assignDriver(orderId: string, driverId: string) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
      });

      if (!order) throw new NotFoundException();

      if (order.status !== OrderStatus.ACCEPTED) {
        throw new BadRequestException('Order not accepted');
      }

      const driver = await tx.user.findUnique({
        where: { id: driverId },
      });

      if (!driver || driver.role !== Role.DRIVER) {
        throw new BadRequestException('Invalid driver');
      }

      const updated = await tx.order.update({
        where: { id: orderId },
        data: {
          driverId,
          status: OrderStatus.IN_DELIVERY,
        },
      });

      // 🔔 DRIVERGA NOTIFICATION
      await tx.notification.create({
        data: {
          userId: driverId,
          title: 'New Delivery',
          message: 'You have been assigned a delivery',
        },
      });

      return updated;
    });
  }

  // ================= COMPLETE =================
  async complete(orderId: string, user: any) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
      });

      if (!order) throw new NotFoundException();

      if (
        order.driverId !== user.sub &&
        user.role !== Role.FARMER
      ) {
        throw new ForbiddenException('Not allowed');
      }

      if (order.status !== OrderStatus.IN_DELIVERY) {
        throw new BadRequestException('Invalid state');
      }

      const updated = await tx.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.COMPLETED },
      });

      // driver stats
      if (order.driverId) {
        await tx.user.update({
          where: { id: order.driverId },
          data: {
            totalOrders: { increment: 1 },
          },
        });
      }

      // load ham complete
      await tx.load.update({
        where: { id: order.loadId },
        data: { status: 'COMPLETED' },
      });

      // 🔔 BUYERGA NOTIFICATION
      await tx.notification.create({
        data: {
          userId: order.buyerId,
          title: 'Delivered',
          message: 'Your order has been delivered',
        },
      });

      return updated;
    });
  }

  // ================= MY ORDERS =================
  async myOrders(user: any) {
    if (user.role === Role.BUYER) {
      return this.prisma.order.findMany({
        where: { buyerId: user.sub },
        include: { load: true },
      });
    }

    if (user.role === Role.FARMER) {
      return this.prisma.order.findMany({
        where: {
          load: { farmerId: user.sub },
        },
        include: { load: true },
      });
    }

    if (user.role === Role.DRIVER) {
      return this.prisma.order.findMany({
        where: { driverId: user.sub },
        include: { load: true },
      });
    }

    return [];
  }
}
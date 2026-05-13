import { PrismaClient, Role, LoadStatus, OrderStatus } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const password = await argon2.hash('123456');

  // ================= USERS =================
  const admin = await prisma.user.create({
    data: {
      name: 'Admin',
      phone: '998900000000',
      password,
      role: Role.ADMIN,
      isVerified: true,
    },
  });

  const farmer = await prisma.user.create({
    data: {
      name: 'Farmer',
      phone: '998901111111',
      password,
      role: Role.FARMER,
      isVerified: true,
    },
  });

  const driver = await prisma.user.create({
    data: {
      name: 'Driver',
      phone: '998903333333',
      password,
      role: Role.DRIVER,
      isVerified: true,
    },
  });

  const buyer = await prisma.user.create({
    data: {
      name: 'Buyer',
      phone: '998907777777',
      password,
      role: Role.BUYER,
      isVerified: true,
    },
  });

  // ================= LOAD =================
  const load = await prisma.load.create({
    data: {
      farmerId: farmer.id,
      fromLocation: 'Tashkent',
      toLocation: 'Samarkand',
      price: 150,
      weight: 500,
      status: LoadStatus.OPEN,
    },
  });

  // ================= ORDER =================
  const order = await prisma.order.create({
    data: {
      loadId: load.id,
      buyerId: buyer.id,
      driverId: driver.id,
      status: OrderStatus.IN_DELIVERY,
    },
  });

  // ================= MESSAGES =================
  await prisma.message.createMany({
    data: [
      {
        orderId: order.id,
        senderId: buyer.id,
        text: 'Qachon yetkazib berasiz?',
      },
      {
        orderId: order.id,
        senderId: driver.id,
        text: 'Yo‘ldaman, 1 soatda yetaman',
      },
      {
        orderId: order.id,
        senderId: farmer.id,
        text: 'Mahsulot tayyor',
      },
    ],
  });

  // ================= REVIEW =================
  await prisma.review.create({
    data: {
      loadId: load.id,
      fromUserId: buyer.id,
      toUserId: driver.id,
      rating: 5,
      comment: 'Zo‘r yetkazib berdi',
    },
  });

  // ================= REPORT =================
  await prisma.report.create({
    data: {
      reporterId: buyer.id,
      reportedUserId: driver.id,
      reason: 'Kechikdi',
    },
  });

  console.log('🌱 Seed completed successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
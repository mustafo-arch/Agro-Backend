import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LoadStatus } from '@prisma/client';
import { QueryLoadDto } from './dto/query-load.dto';
import { UpdateLoadDto } from './dto/update-load.dto';

@Injectable()
export class LoadsService {
  constructor(private prisma: PrismaService) {}

  // CREATE
  async create(user: any, dto: any) {
    if (!user.isVerified) {
      throw new ForbiddenException('User not verified');
    }

    return this.prisma.load.create({
      data: {
        ...dto,
        farmerId: user.sub,
        status: LoadStatus.OPEN,
      },
    });
  }

  // UPDATE
  async update(loadId: string, user: any, dto: UpdateLoadDto) {
    const load = await this.findOne(loadId);

    if (load.farmerId !== user.sub) {
      throw new ForbiddenException('Not your load');
    }

    if (load.status !== LoadStatus.OPEN) {
      throw new BadRequestException('Cannot update');
    }

    return this.prisma.load.update({
      where: { id: loadId },
      data: dto,
    });
  }

  // GET ALL (FILTER + SAFE LIMIT)
  async findAll(query: QueryLoadDto) {
    const page = query.page || 1;
    const limit = Math.min(query.limit || 10, 50);

    return this.prisma.load.findMany({
      skip: (page - 1) * limit,
      take: limit,
      where: {
        AND: [
          query.search
            ? {
                OR: [
                  {
                    fromLocation: {
                      contains: query.search,
                      mode: 'insensitive',
                    },
                  },
                  {
                    toLocation: {
                      contains: query.search,
                      mode: 'insensitive',
                    },
                  },
                ],
              }
            : {},
          query.fromLocation
            ? {
                fromLocation: {
                  contains: query.fromLocation,
                  mode: 'insensitive',
                },
              }
            : {},
          query.toLocation
            ? {
                toLocation: {
                  contains: query.toLocation,
                  mode: 'insensitive',
                },
              }
            : {},
        ],
        status: LoadStatus.OPEN, // 🔥 faqat aktiv loadlar
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // GET ONE
  async findOne(id: string) {
    const load = await this.prisma.load.findUnique({
      where: { id },
    });

    if (!load) throw new NotFoundException('Load not found');

    return load;
  }

  // RESERVE (RACE SAFE)
  async reserve(loadId: string, user: any) {
    if (!user.isVerified) {
      throw new ForbiddenException('User not verified');
    }

    const result = await this.prisma.load.updateMany({
      where: {
        id: loadId,
        status: LoadStatus.OPEN,
      },
      data: {
        status: LoadStatus.RESERVED,
        driverId: user.sub,
        reservedBy: user.sub,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    if (result.count === 0) {
      throw new BadRequestException('Already reserved');
    }

    return { message: 'Reserved successfully' };
  }

  // CONFIRM (TRANSACTION)
  async confirm(loadId: string, user: any) {
    return this.prisma.$transaction(async (tx) => {
      const load = await tx.load.findUnique({
        where: { id: loadId },
      });

      if (!load) throw new NotFoundException();

      if (load.farmerId !== user.sub) {
        throw new ForbiddenException('Not your load');
      }

      if (load.status !== LoadStatus.RESERVED) {
        throw new BadRequestException('Invalid state');
      }

      return tx.load.update({
        where: { id: loadId },
        data: { status: LoadStatus.CONFIRMED },
      });
    });
  }

  // COMPLETE (TRANSACTION)
  async complete(loadId: string, user: any) {
    return this.prisma.$transaction(async (tx) => {
      const load = await tx.load.findUnique({
        where: { id: loadId },
      });

      if (!load) throw new NotFoundException();

      if (
        load.driverId !== user.sub &&
        load.farmerId !== user.sub
      ) {
        throw new ForbiddenException('Not participant');
      }

      if (load.status !== LoadStatus.CONFIRMED) {
        throw new BadRequestException('Invalid state');
      }

      return tx.load.update({
        where: { id: loadId },
        data: { status: LoadStatus.COMPLETED },
      });
    });
  }

  // CANCEL (TRANSACTION)
  async cancel(loadId: string, user: any) {
    return this.prisma.$transaction(async (tx) => {
      const load = await tx.load.findUnique({
        where: { id: loadId },
      });

      if (!load) throw new NotFoundException();

      if (
        load.driverId !== user.sub &&
        load.farmerId !== user.sub
      ) {
        throw new ForbiddenException('Not participant');
      }

      return tx.load.update({
        where: { id: loadId },
        data: { status: LoadStatus.CANCELLED },
      });
    });
  }
}
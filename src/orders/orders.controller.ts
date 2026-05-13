import {
  Controller,
  Post,
  Body,
  Param,
  UseGuards,
  Get,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateOrderDto } from './dto/create-order.dto';
import { Role } from '@prisma/client';

@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private service: OrdersService) {}

  // 🛒 BUYER
  @Post()
  @Roles(Role.BUYER)
  create(
    @CurrentUser() user: any,
    @Body() dto: CreateOrderDto,
  ) {
    return this.service.create(user, dto);
  }

  // 🌾 FARMER
  @Post(':id/accept')
  @Roles(Role.FARMER)
  accept(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    return this.service.accept(user, id);
  }

  // 🌾 FARMER
  @Post(':id/reject')
  @Roles(Role.FARMER)
  reject(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    return this.service.reject(user, id);
  }

  // 🚚 FARMER yoki ADMIN
  @Post(':id/assign/:driverId')
  @Roles(Role.FARMER, Role.ADMIN)
  assign(
    @Param('id') id: string,
    @Param('driverId') driverId: string,
  ) {
    return this.service.assignDriver(id, driverId);
  }

  // 🏁 DRIVER yoki FARMER
  @Post(':id/complete')
  @Roles(Role.DRIVER, Role.FARMER)
  complete(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    return this.service.complete(id, user);
  }

  // 👤 HAMMA O‘ZINIKINI KO‘RADI
  @Get('me')
  myOrders(@CurrentUser() user: any) {
    return this.service.myOrders(user);
  }
}
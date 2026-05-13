import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@Controller('users')
export class UsersController {
  constructor(private service: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser('sub') userId: string) {
    return this.service.getMe(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  update(
    @CurrentUser('sub') userId: string,
    @Body() dto,
  ) {
    return this.service.update(userId, dto);
  }

  @Get(':id')
  getUser(@Param('id') id: string) {
    return this.service.getUser(id);
  }

  @Get(':id/reviews')
  reviews(@Param('id') id: string) {
    return this.service.getUserReviews(id);
  }

  // ADMIN
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get()
  all() {
    return this.service.getAllUsers();
  }
}
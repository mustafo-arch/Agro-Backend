import {
  Controller,
  Get,
  Patch,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private service: NotificationsService) {}

  // 🔥 GET WITH PAGINATION
  @Get()
  getMy(
    @CurrentUser('sub') userId: string,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.service.getMy(userId, Number(page), Number(limit));
  }

  // 🔥 MARK ONE
  @Patch(':id/read')
  markRead(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.service.markRead(id, userId);
  }

  // 🔥 MARK ALL
  @Patch('read-all')
  markAll(@CurrentUser('sub') userId: string) {
    return this.service.markAllRead(userId);
  }

  // 🔥 UNREAD COUNT
  @Get('unread-count')
  unread(@CurrentUser('sub') userId: string) {
    return this.service.unreadCount(userId);
  }
}
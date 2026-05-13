import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateMessageDto } from './dto/create-message.dto';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private service: MessagesService) {}

  // SEND
  @Post()
  send(
    @CurrentUser() user,
    @Body() dto: CreateMessageDto,
  ) {
    return this.service.send(user, dto);
  }


  @Get(':orderId')
getMessages(
  @Param('orderId') orderId: string,
  @CurrentUser() user,
) {
  return this.service.getMessages(orderId, user);
}
}
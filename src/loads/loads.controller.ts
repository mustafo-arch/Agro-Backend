import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  Query,
  Patch,
} from '@nestjs/common';
import { LoadsService } from './loads.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateLoadDto } from './dto/create-load.dto';
import { QueryLoadDto } from './dto/query-load.dto';
import { UpdateLoadDto } from './dto/update-load.dto';
import { Role } from '@prisma/client';

@Controller('loads')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LoadsController {
  constructor(private readonly service: LoadsService) {}

  // FARMER
  @Roles(Role.FARMER)
  @Post()
  create(
    @CurrentUser() user,
    @Body() dto: CreateLoadDto,
  ) {
    return this.service.create(user, dto);
  }

 

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  // DRIVER
  @Roles(Role.DRIVER)
  @Post(':id/reserve')
  reserve(
    @Param('id') id: string,
    @CurrentUser() user,
  ) {
    return this.service.reserve(id, user);
  }
@Roles(Role.FARMER)
@Patch(':id')
update(
  @Param('id') id: string,
  @CurrentUser() user,
  @Body() dto: UpdateLoadDto,
) {
  return this.service.update(id, user, dto);
}
  // FARMER
  @Roles(Role.FARMER)
  @Post(':id/confirm')
  confirm(
    @Param('id') id: string,
    @CurrentUser() user,
  ) {
    return this.service.confirm(id, user);
  }

  // BOTH
  @Post(':id/complete')
  complete(
    @Param('id') id: string,
    @CurrentUser() user,
  ) {
    return this.service.complete(id, user);
  }

  @Post(':id/cancel')
  cancel(
    @Param('id') id: string,
    @CurrentUser() user,
  ) {
    return this.service.cancel(id, user);
  }
  @Get()
findAll(@Query() query: QueryLoadDto) {
  return this.service.findAll(query);
}
}
import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminController {
  constructor(private service: AdminService) {}

  @Get('dashboard')
  dashboard() {
    return this.service.getDashboard();
  }

  @Get('users-stats')
  usersStats() {
    return this.service.getUsersStats();
  }

  @Get('top-drivers')
  topDrivers() {
    return this.service.topDrivers();
  }

  @Post('block/:id')
block(@Param('id') id: string) {
  return this.service.blockUser(id);
}

@Post('unblock/:id')
unblock(@Param('id') id: string) {
  return this.service.unblockUser(id);
}
@Get('reports')
getReports() {
  return this.service.getReports(); 
}

// ================= PENDING USERS =================
@Get('pending-users')
getPendingUsers() {
  return this.service.getPendingUsers();
}

// ================= VERIFY =================
@Post('verify/:id')
verify(@Param('id') id: string) {
  return this.service.verifyUser(id);
}

// ================= REJECT =================
@Post('reject/:id')
reject(@Param('id') id: string) {
  return this.service.rejectUser(id);
}
}
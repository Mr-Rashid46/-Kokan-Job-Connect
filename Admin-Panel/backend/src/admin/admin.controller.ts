import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole, UserStatus } from '@prisma/client';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.MODERATOR, UserRole.ADMIN, UserRole.SUPER_ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get real-time platform statistics' })
  dashboard() {
    return this.adminService.getDashboardStats();
  }

  @Get('jobs/pending')
  @ApiOperation({ summary: 'List jobs awaiting moderation' })
  pendingJobs() {
    return this.adminService.getPendingJobs();
  }

  @Patch('jobs/:id/moderate')
  @ApiOperation({ summary: 'Approve or reject a pending job' })
  moderateJob(
    @CurrentUser('id') adminId: string,
    @Param('id') jobId: string,
    @Body() body: { action: 'APPROVE' | 'REJECT'; reason?: string },
  ) {
    return this.adminService.moderateJob(adminId, jobId, body.action, body.reason);
  }

  @Get('users')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'List platform users' })
  users() {
    return this.adminService.getUsers();
  }

  @Patch('users/:id/status')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Activate or suspend a user' })
  updateUserStatus(
    @CurrentUser('id') adminId: string,
    @Param('id') userId: string,
    @Body('status') status: UserStatus,
  ) {
    return this.adminService.updateUserStatus(adminId, userId, status);
  }

  @Get('audit-logs')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'View recent audit logs' })
  auditLogs() {
    return this.adminService.getAuditLogs();
  }
}

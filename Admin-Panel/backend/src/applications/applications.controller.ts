import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApplicationsService } from './applications.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ApplicationStatus, UserRole } from '@prisma/client';

@ApiTags('Applications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('applications')
export class ApplicationsController {
  constructor(private applicationsService: ApplicationsService) {}

  @Post('jobs/:jobId/apply')
  @Roles(UserRole.JOB_SEEKER)
  @ApiOperation({ summary: 'Apply to a job' })
  apply(
    @CurrentUser('id') userId: string,
    @Param('jobId') jobId: string,
    @Body('coverNote') coverNote?: string,
  ) {
    return this.applicationsService.apply(userId, jobId, coverNote);
  }

  @Get('my')
  @Roles(UserRole.JOB_SEEKER)
  @ApiOperation({ summary: 'Get my job applications' })
  myApplications(@CurrentUser('id') userId: string) {
    return this.applicationsService.getMyApplications(userId);
  }

  @Post('jobs/:jobId/save')
  @Roles(UserRole.JOB_SEEKER)
  @ApiOperation({ summary: 'Save or unsave a job' })
  toggleSave(@CurrentUser('id') userId: string, @Param('jobId') jobId: string) {
    return this.applicationsService.toggleSaveJob(userId, jobId);
  }

  @Get('saved')
  @Roles(UserRole.JOB_SEEKER)
  @ApiOperation({ summary: 'Get saved jobs' })
  savedJobs(@CurrentUser('id') userId: string) {
    return this.applicationsService.getSavedJobs(userId);
  }

  @Get('jobs/:jobId/applicants')
  @Roles(UserRole.EMPLOYER)
  @ApiOperation({ summary: 'View applicants for an employer job' })
  jobApplicants(@CurrentUser('id') userId: string, @Param('jobId') jobId: string) {
    return this.applicationsService.getJobApplicants(userId, jobId);
  }

  @Patch(':id/status')
  @Roles(UserRole.EMPLOYER)
  @ApiOperation({ summary: 'Update application status (shortlist, hire, reject)' })
  updateStatus(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body('status') status: ApplicationStatus,
  ) {
    return this.applicationsService.updateStatus(userId, id, status);
  }
}

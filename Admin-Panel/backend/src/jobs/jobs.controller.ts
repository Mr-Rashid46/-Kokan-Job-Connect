import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JobsService } from './jobs.service';
import { CreateJobDto, FilterJobsDto, UpdateJobStatusDto } from './dto/job.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Jobs')
@Controller('jobs')
export class JobsController {
  constructor(private jobsService: JobsService) {}

  @Get()
  @ApiOperation({ summary: 'Browse and filter active approved jobs' })
  findAll(@Query() query: FilterJobsDto) {
    return this.jobsService.findAllPublic(query);
  }

  @Get('employer/my-jobs')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.EMPLOYER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get jobs posted by the authenticated employer' })
  findMyJobs(@CurrentUser('id') userId: string) {
    return this.jobsService.findEmployerJobs(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get job details by ID' })
  findOne(@Param('id') id: string) {
    return this.jobsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.EMPLOYER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit a new job vacancy (enters PENDING_APPROVAL)' })
  create(@CurrentUser('id') userId: string, @Body() dto: CreateJobDto) {
    return this.jobsService.create(userId, dto);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.EMPLOYER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Pause, close, or reactivate own approved job' })
  updateStatus(
    @CurrentUser('id') userId: string,
    @Param('id') jobId: string,
    @Body() dto: UpdateJobStatusDto,
  ) {
    return this.jobsService.updateStatusByEmployer(userId, jobId, dto);
  }
}

import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ApplicationStatus, JobStatus } from '@prisma/client';

@Injectable()
export class ApplicationsService {
  constructor(private prisma: PrismaService) {}

  async apply(userId: string, jobId: string, coverNote?: string) {
    const seeker = await this.prisma.jobSeekerProfile.findUnique({
      where: { userId },
      include: { user: { select: { fullName: true } } },
    });
    if (!seeker) {
      throw new ForbiddenException('Only job seekers can apply for jobs');
    }

    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      include: { employer: true },
    });
    if (!job || job.status !== JobStatus.ACTIVE) {
      throw new NotFoundException('Active job not found');
    }

    const existing = await this.prisma.application.findUnique({
      where: {
        jobId_jobSeekerId: { jobId, jobSeekerId: seeker.id },
      },
    });
    if (existing) {
      throw new ConflictException('You have already applied for this job');
    }

    return this.prisma.$transaction(async (tx) => {
      const app = await tx.application.create({
        data: {
          jobId,
          jobSeekerId: seeker.id,
          coverNote,
          status: ApplicationStatus.APPLIED,
        },
      });

      await tx.notification.create({
        data: {
          userId: job.employer.userId,
          title: 'New Job Application',
          body: `${seeker.user.fullName} applied for ${job.title}`,
          type: 'NEW_APPLICATION',
          data: { jobId, applicationId: app.id },
        },
      });

      return app;
    });
  }

  async getMyApplications(userId: string) {
    const seeker = await this.prisma.jobSeekerProfile.findUnique({
      where: { userId },
    });
    if (!seeker) throw new ForbiddenException('Job seeker profile not found');

    return this.prisma.application.findMany({
      where: { jobSeekerId: seeker.id },
      orderBy: { appliedAt: 'desc' },
      include: {
        job: {
          include: {
            employer: { select: { companyName: true, district: true, taluka: true } },
            category: { select: { nameEn: true, nameMr: true, nameHi: true } },
          },
        },
      },
    });
  }

  async getJobApplicants(userId: string, jobId: string) {
    const employer = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });
    if (!employer) throw new ForbiddenException('Employer profile not found');

    const job = await this.prisma.job.findUnique({ where: { id: jobId } });
    if (!job || job.employerId !== employer.id) {
      throw new ForbiddenException('You can only view applicants for your own jobs');
    }

    return this.prisma.application.findMany({
      where: { jobId },
      orderBy: { appliedAt: 'desc' },
      include: {
        jobSeeker: {
          include: {
            user: { select: { fullName: true, phone: true, email: true } },
          },
        },
      },
    });
  }

  async updateStatus(
    userId: string,
    applicationId: string,
    status: ApplicationStatus,
  ) {
    const employer = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });
    if (!employer) throw new ForbiddenException('Employer profile not found');

    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        job: true,
        jobSeeker: true,
      },
    });

    if (!application) throw new NotFoundException('Application not found');
    if (application.job.employerId !== employer.id) {
      throw new ForbiddenException('You can only update applications for your own jobs');
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.application.update({
        where: { id: applicationId },
        data: { status },
      });

      await tx.notification.create({
        data: {
          userId: application.jobSeeker.userId,
          title: 'Application Status Updated',
          body: `Your application for ${application.job.title} is now ${status.replace('_', ' ')}`,
          type: 'APPLICATION_STATUS',
          data: { applicationId, jobId: application.jobId, status },
        },
      });

      return updated;
    });
  }

  async toggleSaveJob(userId: string, jobId: string) {
    const seeker = await this.prisma.jobSeekerProfile.findUnique({
      where: { userId },
    });
    if (!seeker) throw new ForbiddenException('Job seeker profile not found');

    const existing = await this.prisma.savedJob.findUnique({
      where: { jobId_jobSeekerId: { jobId, jobSeekerId: seeker.id } },
    });

    if (existing) {
      await this.prisma.savedJob.delete({ where: { id: existing.id } });
      return { saved: false };
    }

    await this.prisma.savedJob.create({
      data: { jobId, jobSeekerId: seeker.id },
    });
    return { saved: true };
  }

  async getSavedJobs(userId: string) {
    const seeker = await this.prisma.jobSeekerProfile.findUnique({
      where: { userId },
    });
    if (!seeker) throw new ForbiddenException('Job seeker profile not found');

    return this.prisma.savedJob.findMany({
      where: { jobSeekerId: seeker.id },
      orderBy: { savedAt: 'desc' },
      include: {
        job: {
          include: {
            employer: { select: { companyName: true, isVerified: true } },
            category: true,
          },
        },
      },
    });
  }
}

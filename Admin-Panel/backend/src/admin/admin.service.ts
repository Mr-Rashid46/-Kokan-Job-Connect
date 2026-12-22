import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JobStatus, UserStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      totalUsers,
      totalEmployers,
      totalSeekers,
      pendingJobs,
      activeJobs,
      totalApplications,
      openReports,
    ] = await this.prisma.$transaction([
      this.prisma.user.count(),
      this.prisma.employerProfile.count(),
      this.prisma.jobSeekerProfile.count(),
      this.prisma.job.count({ where: { status: JobStatus.PENDING_APPROVAL } }),
      this.prisma.job.count({ where: { status: JobStatus.ACTIVE } }),
      this.prisma.application.count(),
      this.prisma.report.count({ where: { status: 'OPEN' } }),
    ]);

    return {
      totalUsers,
      totalEmployers,
      totalSeekers,
      pendingJobs,
      activeJobs,
      totalApplications,
      openReports,
    };
  }

  async getPendingJobs() {
    return this.prisma.job.findMany({
      where: { status: JobStatus.PENDING_APPROVAL },
      orderBy: { createdAt: 'asc' },
      include: {
        category: true,
        employer: { select: { id: true, companyName: true, district: true, taluka: true, isVerified: true } },
      },
    });
  }

  async moderateJob(
    adminId: string,
    jobId: string,
    action: 'APPROVE' | 'REJECT',
    reason?: string,
  ) {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      include: { employer: true },
    });
    if (!job) throw new NotFoundException('Job not found');

    const newStatus = action === 'APPROVE' ? JobStatus.ACTIVE : JobStatus.REJECTED;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.job.update({
        where: { id: jobId },
        data: {
          status: newStatus,
          rejectionReason: action === 'REJECT' ? reason : null,
          moderatedById: adminId,
          moderatedAt: new Date(),
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: adminId,
          action: `JOB_${action}`,
          entityType: 'JOB',
          entityId: jobId,
          metadata: { reason: reason || null },
        },
      });

      await tx.notification.create({
        data: {
          userId: job.employer.userId,
          title: action === 'APPROVE' ? 'Job Approved' : 'Job Rejected',
          body:
            action === 'APPROVE'
              ? `Your job "${job.title}" is now live.`
              : `Your job "${job.title}" was rejected. Reason: ${reason || 'Policy review'}`,
          type: 'JOB_MODERATION',
          data: { jobId, status: newStatus },
        },
      });

      return updated;
    });
  }

  async getUsers() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        phone: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        lastLoginAt: true,
      },
      take: 100,
    });
  }

  async updateUserStatus(adminId: string, userId: string, status: UserStatus) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { status },
      select: { id: true, fullName: true, status: true },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: adminId,
        action: 'USER_STATUS_UPDATED',
        entityType: 'USER',
        entityId: userId,
        metadata: { status },
      },
    });

    return user;
  }

  async getAuditLogs() {
    return this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        actor: { select: { id: true, fullName: true, role: true } },
      },
    });
  }
}

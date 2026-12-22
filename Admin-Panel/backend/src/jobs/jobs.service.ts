import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJobDto, FilterJobsDto, UpdateJobStatusDto } from './dto/job.dto';
import { JobStatus } from '@prisma/client';

@Injectable()
export class JobsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateJobDto) {
    const employer = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });
    if (!employer) {
      throw new ForbiddenException('Only employers can post jobs');
    }

    return this.prisma.job.create({
      data: {
        employerId: employer.id,
        categoryId: dto.categoryId,
        title: dto.title,
        description: dto.description,
        district: dto.district || 'Raigad',
        taluka: dto.taluka,
        village: dto.village,
        pincode: dto.pincode,
        salaryMin: dto.salaryMin,
        salaryMax: dto.salaryMax,
        paymentFrequency: dto.paymentFrequency,
        employmentType: dto.employmentType,
        experienceRequired: dto.experienceRequired,
        educationRequired: dto.educationRequired,
        vacanciesCount: dto.vacanciesCount ?? 1,
        workingHours: dto.workingHours,
        applicationDeadline: dto.applicationDeadline
          ? new Date(dto.applicationDeadline)
          : undefined,
        status: JobStatus.PENDING_APPROVAL,
      },
      include: {
        category: true,
        employer: { select: { id: true, companyName: true, isVerified: true } },
      },
    });
  }

  async findAllPublic(query: FilterJobsDto) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 50);
    const skip = (page - 1) * limit;

    const where: any = {
      status: JobStatus.ACTIVE,
    };

    if (query.q) {
      where.OR = [
        { title: { contains: query.q, mode: 'insensitive' } },
        { description: { contains: query.q, mode: 'insensitive' } },
        { employer: { companyName: { contains: query.q, mode: 'insensitive' } } },
      ];
    }
    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.district) where.district = query.district;
    if (query.taluka) where.taluka = query.taluka;
    if (query.employmentType) where.employmentType = query.employmentType;
    if (query.minSalary) {
      where.salaryMax = { gte: query.minSalary };
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.job.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: { select: { id: true, nameEn: true, nameMr: true, nameHi: true } },
          employer: { select: { id: true, companyName: true, isVerified: true, district: true, taluka: true } },
        },
      }),
      this.prisma.job.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: {
        category: true,
        employer: {
          select: {
            id: true,
            companyName: true,
            industry: true,
            description: true,
            isVerified: true,
            district: true,
            taluka: true,
          },
        },
      },
    });
    if (!job) throw new NotFoundException('Job not found');
    return job;
  }

  async findEmployerJobs(userId: string) {
    const employer = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });
    if (!employer) throw new ForbiddenException('Employer profile not found');

    return this.prisma.job.findMany({
      where: { employerId: employer.id },
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        _count: { select: { applications: true } },
      },
    });
  }

  async updateStatusByEmployer(userId: string, jobId: string, dto: UpdateJobStatusDto) {
    const employer = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });
    if (!employer) throw new ForbiddenException('Employer profile not found');

    const job = await this.prisma.job.findUnique({ where: { id: jobId } });
    if (!job) throw new NotFoundException('Job not found');
    if (job.employerId !== employer.id) {
      throw new ForbiddenException('You can only update your own job postings');
    }
    if (job.status === JobStatus.PENDING_APPROVAL || job.status === JobStatus.REJECTED) {
      throw new ForbiddenException('Cannot change status of unapproved or rejected job');
    }

    return this.prisma.job.update({
      where: { id: jobId },
      data: { status: dto.status },
    });
  }
}

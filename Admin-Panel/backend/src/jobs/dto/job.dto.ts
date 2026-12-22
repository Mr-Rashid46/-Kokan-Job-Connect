import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EmploymentType, JobStatus, PaymentFrequency } from '@prisma/client';

export class CreateJobDto {
  @ApiProperty({ example: 'Warehouse Supervisor' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Manage daily inventory and dispatch at Roha MIDC.' })
  @IsString()
  description: string;

  @ApiProperty()
  @IsString()
  categoryId: string;

  @ApiPropertyOptional({ default: 'Raigad' })
  @IsOptional()
  @IsString()
  district?: string;

  @ApiProperty({ example: 'Roha' })
  @IsString()
  taluka: string;

  @ApiPropertyOptional({ example: 'Dhatav' })
  @IsOptional()
  @IsString()
  village?: string;

  @ApiPropertyOptional({ example: '402109' })
  @IsOptional()
  @IsString()
  pincode?: string;

  @ApiPropertyOptional({ example: 18000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  salaryMin?: number;

  @ApiPropertyOptional({ example: 25000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  salaryMax?: number;

  @ApiPropertyOptional({ enum: PaymentFrequency, default: PaymentFrequency.MONTHLY })
  @IsOptional()
  @IsEnum(PaymentFrequency)
  paymentFrequency?: PaymentFrequency;

  @ApiPropertyOptional({ enum: EmploymentType, default: EmploymentType.FULL_TIME })
  @IsOptional()
  @IsEnum(EmploymentType)
  employmentType?: EmploymentType;

  @ApiPropertyOptional({ example: '1-2 years' })
  @IsOptional()
  @IsString()
  experienceRequired?: string;

  @ApiPropertyOptional({ example: '12th Pass / Graduate' })
  @IsOptional()
  @IsString()
  educationRequired?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  vacanciesCount?: number;

  @ApiPropertyOptional({ example: '9:00 AM - 6:00 PM' })
  @IsOptional()
  @IsString()
  workingHours?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  applicationDeadline?: string;
}

export class FilterJobsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  district?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  taluka?: string;

  @ApiPropertyOptional({ enum: EmploymentType })
  @IsOptional()
  @IsEnum(EmploymentType)
  employmentType?: EmploymentType;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  minSalary?: number;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;
}

export class UpdateJobStatusDto {
  @ApiProperty({ enum: [JobStatus.ACTIVE, JobStatus.PAUSED, JobStatus.CLOSED] })
  @IsEnum([JobStatus.ACTIVE, JobStatus.PAUSED, JobStatus.CLOSED])
  status: JobStatus;
}

import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [
          { phone: dto.phone },
          ...(dto.email ? [{ email: dto.email }] : []),
        ],
      },
    });

    if (existing) {
      throw new ConflictException('User with this phone or email already exists');
    }

    if (dto.role === UserRole.EMPLOYER && !dto.companyName) {
      throw new BadRequestException('Company name is required for employer registration');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          phone: dto.phone,
          email: dto.email,
          passwordHash,
          fullName: dto.fullName,
          role: dto.role,
          language: dto.language || 'en',
        },
      });

      if (dto.role === UserRole.JOB_SEEKER) {
        await tx.jobSeekerProfile.create({
          data: { userId: createdUser.id },
        });
      } else if (dto.role === UserRole.EMPLOYER) {
        await tx.employerProfile.create({
          data: {
            userId: createdUser.id,
            companyName: dto.companyName!,
            contactPhone: dto.phone,
            contactEmail: dto.email,
          },
        });
      }

      return createdUser;
    });

    const tokens = await this.issueTokens(user.id, user.role);
    return {
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        language: user.language,
      },
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ phone: dto.identifier }, { email: dto.identifier }],
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.status === 'SUSPENDED') {
      throw new UnauthorizedException('Account has been suspended');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const tokens = await this.issueTokens(user.id, user.role);
    return {
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        language: user.language,
      },
      ...tokens,
    };
  }

  async refresh(refreshToken: string) {
    const tokenHash = this.hashToken(refreshToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    return this.issueTokens(stored.user.id, stored.user.role);
  }

  async logout(refreshToken: string) {
    const tokenHash = this.hashToken(refreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { message: 'Logged out successfully' };
  }

  private async issueTokens(userId: string, role: UserRole) {
    const accessToken = this.jwtService.sign(
      { sub: userId, role },
      {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET') || 'dev-access-secret',
        expiresIn: this.configService.get<string>('JWT_ACCESS_EXPIRES_IN') || '15m',
      },
    );

    const rawRefresh = crypto.randomBytes(48).toString('hex');
    const tokenHash = this.hashToken(rawRefresh);
    const days = Number(this.configService.get<number>('JWT_REFRESH_EXPIRES_DAYS') || 30);
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
      },
    });

    return { accessToken, refreshToken: rawRefresh };
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private resetOtps = new Map<
    string,
    { otpHash: string; expiresAt: number; userId: string }
  >();

  async forgotPassword(identifier: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ phone: identifier }, { email: identifier }],
      },
    });

    // Always return a generic message to prevent account enumeration
    if (!user) {
      return {
        message: 'If an account exists for this identifier, a recovery code has been sent.',
      };
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const otpHash = this.hashToken(otp);
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    this.resetOtps.set(identifier, { otpHash, expiresAt, userId: user.id });

    // TODO: Integrate SMS/Email provider (e.g. Twilio / SMTP via env vars) to deliver `otp`
    // Never log OTPs or secrets in production.
    return {
      message: 'If an account exists for this identifier, a recovery code has been sent.',
      providerConfigured: Boolean(process.env.SMS_API_KEY || process.env.SMTP_HOST),
    };
  }

  async resetPassword(identifier: string, otp: string, newPassword: string) {
    const record = this.resetOtps.get(identifier);
    if (!record || record.expiresAt < Date.now()) {
      this.resetOtps.delete(identifier);
      throw new BadRequestException('Invalid or expired recovery code');
    }

    if (this.hashToken(otp) !== record.otpHash) {
      throw new BadRequestException('Invalid or expired recovery code');
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    });

    // Invalidate OTP after single use
    this.resetOtps.delete(identifier);
    return { message: 'Password has been reset successfully' };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        email: true,
        fullName: true,
        role: true,
        status: true,
        language: true,
        jobSeekerProfile: true,
        employerProfile: true,
      },
    });
    if (!user) throw new UnauthorizedException('User not found');
    return user;
  }

  async updateProfile(userId: string, dto: any) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('User not found');

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.fullName !== undefined ? { fullName: dto.fullName } : {}),
        ...(dto.email !== undefined ? { email: dto.email } : {}),
        ...(dto.language !== undefined ? { language: dto.language } : {}),
      },
    });

    if (user.role === UserRole.JOB_SEEKER) {
      await this.prisma.jobSeekerProfile.upsert({
        where: { userId },
        create: {
          userId,
          preferredDistrict: dto.district || 'Raigad',
          preferredTalukas: dto.taluka ? [dto.taluka] : [],
          education: dto.education,
          experienceYears: dto.experienceYears ?? 0,
          experienceSummary: dto.bio,
        },
        update: {
          ...(dto.district !== undefined ? { preferredDistrict: dto.district } : {}),
          ...(dto.taluka !== undefined ? { preferredTalukas: [dto.taluka] } : {}),
          ...(dto.education !== undefined ? { education: dto.education } : {}),
          ...(dto.experienceYears !== undefined ? { experienceYears: dto.experienceYears } : {}),
          ...(dto.bio !== undefined ? { experienceSummary: dto.bio } : {}),
        },
      });
    } else if (user.role === UserRole.EMPLOYER) {
      await this.prisma.employerProfile.update({
        where: { userId },
        data: {
          ...(dto.companyName !== undefined ? { companyName: dto.companyName } : {}),
          ...(dto.industry !== undefined ? { industry: dto.industry } : {}),
          ...(dto.website !== undefined ? { website: dto.website } : {}),
          ...(dto.taluka !== undefined ? { taluka: dto.taluka } : {}),
          ...(dto.description !== undefined ? { description: dto.description } : {}),
        },
      });
    }

    return this.getProfile(userId);
  }
}

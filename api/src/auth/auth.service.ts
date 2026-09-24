import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.userProfile.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already in use');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.userProfile.create({
      data: {
        email: dto.email,
        passwordHash,
        name: dto.name || 'Friend',
      },
    });

    return { token: this.signToken(user.id), user: this.sanitize(user) };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.userProfile.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Invalid email or password');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid email or password');

    return { token: this.signToken(user.id), user: this.sanitize(user) };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.userProfile.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('User not found');
    return this.sanitize(user);
  }

  async updateProfile(userId: string, data: { name?: string; preferredReminderTime?: string }) {
    const user = await this.prisma.userProfile.update({
      where: { id: userId },
      data,
    });
    return this.sanitize(user);
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.userProfile.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('User not found');

    const valid = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Current password is incorrect');

    const passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.userProfile.update({
      where: { id: userId },
      data: { passwordHash },
    });

    return { success: true };
  }

  private signToken(userId: string) {
    return this.jwt.sign({ sub: userId });
  }

  private sanitize(user: { id: string; email: string; name: string; streak: number; totalSessions: number; preferredReminderTime: string | null; createdAt: Date }) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      streak: user.streak,
      totalSessions: user.totalSessions,
      preferredReminderTime: user.preferredReminderTime,
    };
  }
}

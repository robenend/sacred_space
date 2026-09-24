import { Injectable } from '@nestjs/common';
import { UserProfile } from '../shared/types';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(): Promise<UserProfile> {
    const profile = await this.prisma.userProfile.findUniqueOrThrow({
      where: { id: 'user-1' },
    });
    return this.toUserProfile(profile);
  }

  async updateProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
    const profile = await this.prisma.userProfile.update({
      where: { id: 'user-1' },
      data: {
        name: updates.name,
        streak: updates.streak,
        totalSessions: updates.totalSessions,
        preferredReminderTime: updates.preferredReminderTime,
      },
    });
    return this.toUserProfile(profile);
  }

  private toUserProfile(profile: {
    id: string;
    name: string;
    streak: number;
    totalSessions: number;
    preferredReminderTime: string | null;
  }): UserProfile {
    return {
      id: profile.id,
      name: profile.name,
      streak: profile.streak,
      totalSessions: profile.totalSessions,
      preferredReminderTime: profile.preferredReminderTime ?? undefined,
    };
  }
}

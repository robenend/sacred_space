import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit() {
    await this.$connect();
    await this.ensureDefaultProfile();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  private async ensureDefaultProfile() {
    const count = await this.userProfile.count();
    if (count === 0) {
      const bcrypt = await import('bcryptjs');
      const hash = await bcrypt.hash('password', 10);
      await this.userProfile.create({
        data: {
          email: 'user@sacred.space',
          passwordHash: hash,
          name: 'Friend',
          streak: 3,
          totalSessions: 12,
          preferredReminderTime: '07:00',
        },
      });
    }
  }
}

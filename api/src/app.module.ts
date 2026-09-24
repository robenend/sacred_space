import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { CoursesModule } from './courses/courses.module';
import { JournalModule } from './journal/journal.module';
import { PrayerModule } from './prayer/prayer.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProfileModule } from './profile/profile.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    PrayerModule,
    JournalModule,
    ProfileModule,
    CoursesModule,
    AuthModule,
  ],
  controllers: [AppController],
})
export class AppModule {}

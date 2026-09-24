import { Injectable } from '@nestjs/common';
import { DailyPrayer } from '../shared/types';
import { getPrayerById, getTodayPrayer, getPrayers } from './prayer.data';

@Injectable()
export class PrayerService {
  async getToday(): Promise<DailyPrayer> {
    return getTodayPrayer();
  }

  async findAll(): Promise<DailyPrayer[]> {
    return getPrayers();
  }

  async findOne(id: string): Promise<DailyPrayer | undefined> {
    return getPrayerById(id);
  }
}

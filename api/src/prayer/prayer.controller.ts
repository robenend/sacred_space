import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { PrayerService } from './prayer.service';

@Controller('prayers')
export class PrayerController {
  constructor(private readonly prayerService: PrayerService) {}

  @Get('today')
  getToday() {
    return this.prayerService.getToday();
  }

  @Get()
  findAll() {
    return this.prayerService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    const prayer = this.prayerService.findOne(id);
    if (!prayer) {
      throw new NotFoundException(`Prayer ${id} not found`);
    }
    return prayer;
  }
}

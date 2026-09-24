import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateJournalEntryDto } from './dto/create-journal-entry.dto';
import { UpdateJournalEntryDto } from './dto/update-journal-entry.dto';
import { JournalService } from './journal.service';

@Controller('journal')
export class JournalController {
  constructor(private readonly journalService: JournalService) {}

  @Get()
  findAll() {
    return this.journalService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const entry = await this.journalService.findOne(id);
    if (!entry) {
      throw new NotFoundException(`Journal entry ${id} not found`);
    }
    return entry;
  }

  @Post()
  create(@Body() dto: CreateJournalEntryDto) {
    return this.journalService.create(dto);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateJournalEntryDto) {
    const updated = await this.journalService.update(id, dto);
    if (!updated) {
      throw new NotFoundException(`Journal entry ${id} not found`);
    }
    return updated;
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const removed = await this.journalService.remove(id);
    if (!removed) {
      throw new NotFoundException(`Journal entry ${id} not found`);
    }
    return { success: true };
  }
}

import { Injectable } from '@nestjs/common';
import { JournalEntry } from '../shared/types';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJournalEntryDto } from './dto/create-journal-entry.dto';
import { UpdateJournalEntryDto } from './dto/update-journal-entry.dto';

@Injectable()
export class JournalService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<JournalEntry[]> {
    const entries = await this.prisma.journalEntry.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return entries.map((entry) => this.toJournalEntry(entry));
  }

  async findOne(id: string): Promise<JournalEntry | null> {
    const entry = await this.prisma.journalEntry.findUnique({ where: { id } });
    return entry ? this.toJournalEntry(entry) : null;
  }

  async create(dto: CreateJournalEntryDto): Promise<JournalEntry> {
    const entry = await this.prisma.journalEntry.create({
      data: {
        prayerId: dto.prayerId,
        date: new Date().toISOString().split('T')[0],
        content: dto.content,
        stageId: dto.stageId,
      },
    });
    return this.toJournalEntry(entry);
  }

  async update(id: string, dto: UpdateJournalEntryDto): Promise<JournalEntry | null> {
    try {
      const entry = await this.prisma.journalEntry.update({
        where: { id },
        data: {
          ...(dto.content !== undefined && { content: dto.content }),
          ...(dto.stageId !== undefined && { stageId: dto.stageId }),
        },
      });
      return this.toJournalEntry(entry);
    } catch {
      return null;
    }
  }

  async remove(id: string): Promise<boolean> {
    try {
      await this.prisma.journalEntry.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  private toJournalEntry(entry: {
    id: string;
    prayerId: string;
    date: string;
    content: string;
    stageId: string | null;
    createdAt: Date;
  }): JournalEntry {
    return {
      id: entry.id,
      prayerId: entry.prayerId,
      date: entry.date,
      content: entry.content,
      stageId: entry.stageId as JournalEntry['stageId'],
      createdAt: entry.createdAt.toISOString(),
    };
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(params: { page?: number; limit?: number; q?: string }) {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const skip = (page - 1) * limit;
    const q = params.q?.trim();

    if (q) {
      const where = {
        OR: [
          { title: { contains: q, mode: 'insensitive' as const } },
          {
            lessons: {
              some: { title: { contains: q, mode: 'insensitive' as const } },
            },
          },
          {
            lessons: {
              some: { content: { contains: q, mode: 'insensitive' as const } },
            },
          },
        ],
      };

      const lessonWhere = {
        OR: [
          { title: { contains: q, mode: 'insensitive' as const } },
          { content: { contains: q, mode: 'insensitive' as const } },
        ],
      };

      const [data, total] = await Promise.all([
        this.prisma.course.findMany({
          where,
          include: {
            lessons: {
              where: lessonWhere,
              orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            },
          },
          skip,
          take: limit,
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        }),
        this.prisma.course.count({ where }),
      ]);

      return { data, total, page, totalPages: Math.ceil(total / limit) };
    }

    const [data, total] = await Promise.all([
      this.prisma.course.findMany({
        skip,
        take: limit,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      }),
      this.prisma.course.count(),
    ]);

    return { data, total, page, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    return this.prisma.course.findUnique({
      where: { id },
      include: { lessons: { orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] } },
    });
  }

  async create(dto: CreateCourseDto) {
    return this.prisma.course.create({ data: { title: dto.title } });
  }

  async update(id: string, dto: UpdateCourseDto) {
    try {
      return await this.prisma.course.update({
        where: { id },
        data: { ...(dto.title !== undefined && { title: dto.title }) },
      });
    } catch {
      return null;
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.course.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  async createLesson(courseId: string, dto: CreateLessonDto) {
    return this.prisma.lesson.create({
      data: {
        courseId,
        title: dto.title,
        content: dto.content,
      },
    });
  }

  async updateLesson(id: string, dto: UpdateLessonDto) {
    try {
      return await this.prisma.lesson.update({
        where: { id },
        data: {
          ...(dto.title !== undefined && { title: dto.title }),
          ...(dto.content !== undefined && { content: dto.content }),
        },
      });
    } catch {
      return null;
    }
  }

  async removeLesson(id: string) {
    try {
      await this.prisma.lesson.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }
}

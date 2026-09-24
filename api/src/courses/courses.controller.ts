import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';

@Controller()
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get('courses')
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('q') q?: string,
  ) {
    return this.coursesService.findAll({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      q,
    });
  }

  @Post('courses')
  create(@Body() dto: CreateCourseDto) {
    return this.coursesService.create(dto);
  }

  @Get('courses/:id')
  async findOne(@Param('id') id: string) {
    const course = await this.coursesService.findOne(id);
    if (!course) throw new NotFoundException(`Course ${id} not found`);
    return course;
  }

  @Patch('courses/:id')
  async update(@Param('id') id: string, @Body() dto: UpdateCourseDto) {
    const updated = await this.coursesService.update(id, dto);
    if (!updated) throw new NotFoundException(`Course ${id} not found`);
    return updated;
  }

  @Delete('courses/:id')
  async remove(@Param('id') id: string) {
    const removed = await this.coursesService.remove(id);
    if (!removed) throw new NotFoundException(`Course ${id} not found`);
    return { success: true };
  }

  @Post('courses/:courseId/lessons')
  createLesson(@Param('courseId') courseId: string, @Body() dto: CreateLessonDto) {
    return this.coursesService.createLesson(courseId, dto);
  }

  @Patch('lessons/:id')
  async updateLesson(@Param('id') id: string, @Body() dto: UpdateLessonDto) {
    const updated = await this.coursesService.updateLesson(id, dto);
    if (!updated) throw new NotFoundException(`Lesson ${id} not found`);
    return updated;
  }

  @Delete('lessons/:id')
  async removeLesson(@Param('id') id: string) {
    const removed = await this.coursesService.removeLesson(id);
    if (!removed) throw new NotFoundException(`Lesson ${id} not found`);
    return { success: true };
  }
}

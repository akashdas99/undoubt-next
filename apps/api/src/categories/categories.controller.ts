import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CategorySchema } from '@workspace/validations/category';
import { createZodDto } from 'nestjs-zod';
import { Public } from '../common/session/session.guard.js';
import { CategoriesService } from './categories.service.js';

class CategoryDto extends createZodDto(CategorySchema) {}

@ApiTags('categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'All question categories' })
  list() {
    return this.categories.list();
  }

  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Create a category, or return the one with the same name' })
  create(@Body() body: CategoryDto) {
    return this.categories.create(body);
  }
}

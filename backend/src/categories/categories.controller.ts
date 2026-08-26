import {
  Body,
  Controller,
  Get,
  Param,
  ParseBoolPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

@ApiTags('Categories')
@ApiBearerAuth('access-token')
@Controller('categories')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CategoriesController {
  constructor(
    private readonly categoriesService: CategoriesService,
  ) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Create a category',
  })
  @ApiResponse({
    status: 201,
    description: 'Category created successfully',
  })
  @ApiResponse({
    status: 403,
    description: 'Administrator access required',
  })
  async create(
    @Body() createCategoryDto: CreateCategoryDto,
  ) {
    return this.categoriesService.create(
      createCategoryDto,
    );
  }

  @Get()
  @Roles(
    UserRole.ADMIN,
    UserRole.TECHNICIAN,
    UserRole.EMPLOYEE,
  )
  @ApiOperation({
    summary: 'Get all categories',
  })
  async findAll() {
    return this.categoriesService.findAll();
  }

  @Get('active')
  @Roles(
    UserRole.ADMIN,
    UserRole.TECHNICIAN,
    UserRole.EMPLOYEE,
  )
  @ApiOperation({
    summary: 'Get active categories',
  })
  async findActive() {
    return this.categoriesService.findActive();
  }

  @Get(':id')
  @Roles(
    UserRole.ADMIN,
    UserRole.TECHNICIAN,
    UserRole.EMPLOYEE,
  )
  @ApiOperation({
    summary: 'Get a category by ID',
  })
  @ApiResponse({
    status: 404,
    description: 'Category not found',
  })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.categoriesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Update a category',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoriesService.update(
      id,
      updateCategoryDto,
    );
  }

  @Patch(':id/status/:isActive')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Activate or deactivate a category',
  })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('isActive', ParseBoolPipe) isActive: boolean,
  ) {
    return this.categoriesService.updateStatus(
      id,
      isActive,
    );
  }
}
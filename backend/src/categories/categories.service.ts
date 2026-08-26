import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
  ) {}

  async create(
    createCategoryDto: CreateCategoryDto,
  ): Promise<Category> {
    try {
      const existingCategory =
        await this.categoriesRepository.findOne({
          where: {
            name: createCategoryDto.name.trim(),
          },
        });

      if (existingCategory) {
        throw new ConflictException(
          'Category already exists',
        );
      }

      const category = this.categoriesRepository.create({
        name: createCategoryDto.name.trim(),
        description:
          createCategoryDto.description?.trim() ?? null,
        isActive: true,
      });

      return await this.categoriesRepository.save(category);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to create category',
      );
    }
  }

  async findAll(): Promise<Category[]> {
    try {
      return await this.categoriesRepository.find({
        order: {
          name: 'ASC',
        },
      });
    } catch {
      throw new InternalServerErrorException(
        'Failed to retrieve categories',
      );
    }
  }

  async findActive(): Promise<Category[]> {
    try {
      return await this.categoriesRepository.find({
        where: {
          isActive: true,
        },
        order: {
          name: 'ASC',
        },
      });
    } catch {
      throw new InternalServerErrorException(
        'Failed to retrieve active categories',
      );
    }
  }

  async findOne(id: string): Promise<Category> {
    try {
      const category =
        await this.categoriesRepository.findOne({
          where: {
            id,
          },
        });

      if (!category) {
        throw new NotFoundException(
          'Category not found',
        );
      }

      return category;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to retrieve category',
      );
    }
  }

  async update(
    id: string,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    try {
      const category = await this.findOne(id);

      if (updateCategoryDto.name) {
        const existingCategory =
          await this.categoriesRepository.findOne({
            where: {
              name: updateCategoryDto.name.trim(),
            },
          });

        if (
          existingCategory &&
          existingCategory.id !== category.id
        ) {
          throw new ConflictException(
            'Category already exists',
          );
        }

        category.name =
          updateCategoryDto.name.trim();
      }

      if (
        updateCategoryDto.description !== undefined
      ) {
        category.description =
          updateCategoryDto.description?.trim() ?? null;
      }

      return await this.categoriesRepository.save(
        category,
      );
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to update category',
      );
    }
  }

  async updateStatus(
    id: string,
    isActive: boolean,
  ): Promise<Category> {
    try {
      const category = await this.findOne(id);

      if (!isActive) {
        const ticketCount =
          await this.categoriesRepository
            .createQueryBuilder('category')
            .leftJoin('category.tickets', 'ticket')
            .where('category.id = :id', { id })
            .andWhere('ticket.id IS NOT NULL')
            .getCount();

        if (ticketCount > 0) {
          throw new BadRequestException(
            'Cannot deactivate a category that is being used by tickets',
          );
        }
      }

      category.isActive = isActive;

      return await this.categoriesRepository.save(
        category,
      );
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to update category status',
      );
    }
  }
}
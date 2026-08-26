import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from './entities/user.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';

import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuditAction } from '../common/enums/audit-action.enum';

import { UpdateUserDto } from './dto/update-user.dto';

import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    private readonly auditLogsService: AuditLogsService,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .getOne();
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
    });
  }

  async findAll(): Promise<User[]> {
    try {
      return await this.usersRepository.find({
        order: {
          createdAt: 'DESC',
        },
      });
    } catch {
      throw new InternalServerErrorException(
        'Failed to retrieve users',
      );
    }
  }

  async findTechnicians(): Promise<User[]> {
    try {
      return await this.usersRepository.find({
        where: {
          role: UserRole.TECHNICIAN,
          isActive: true,
        },
        order: {
          firstName: 'ASC',
          lastName: 'ASC',
        },
      });
    } catch {
      throw new InternalServerErrorException(
        'Failed to retrieve technicians',
      );
    }
  }

  async findActiveAdmins(): Promise<User[]> {
    try {
      return await this.usersRepository.find({
        where: {
          role: UserRole.ADMIN,
          isActive: true,
        },
        order: {
          firstName: 'ASC',
          lastName: 'ASC',
        },
      });
    } catch {
      throw new InternalServerErrorException(
        'Failed to retrieve active administrators',
      );
    }
  }

  async findOne(id: string): Promise<User> {
    try {
      const user = await this.usersRepository.findOne({
        where: { id },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      return user;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to retrieve user',
      );
    }
  }

  async create(
  createUserDto: CreateUserDto,
  actorId: string,
): Promise<User> {
  try {
    const existingUser = await this.usersRepository.findOne({
      where: {
        email: createUserDto.email,
      },
    });

    if (existingUser) {
      throw new BadRequestException(
        'A user with this email already exists',
      );
    }

    const passwordHash = await bcrypt.hash(
      createUserDto.password,
      12,
    );

    const user = this.usersRepository.create({
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      email: createUserDto.email,
      password: passwordHash,
      role: createUserDto.role ?? UserRole.EMPLOYEE,
      department: createUserDto.department ?? null,
      isActive: true,
    });

    const savedUser =
      await this.usersRepository.save(user);

    await this.auditLogsService.record({
      action: AuditAction.CREATE_USER,
      entity: 'User',
      entityId: savedUser.id,
      actorId,
      metadata: {
        firstName: savedUser.firstName,
        lastName: savedUser.lastName,
        email: savedUser.email,
        role: savedUser.role,
        department: savedUser.department,
      },
    });

    const admins =
  await this.usersRepository.find({
    where: {
      role: UserRole.ADMIN,
      isActive: true,
    },
  });

    const userResponse = {
      id: savedUser.id,
      firstName: savedUser.firstName,
      lastName: savedUser.lastName,
      email: savedUser.email,
      role: savedUser.role,
      department: savedUser.department,
      isActive: savedUser.isActive,
      createdAt: savedUser.createdAt,
      updatedAt: savedUser.updatedAt,
};

return userResponse as User;
  } catch (error) {
    if (error instanceof BadRequestException) {
      throw error;
    }

    throw new InternalServerErrorException(
      'Failed to create user',
    );
  }
}

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
    actorId: string,
  ): Promise<User> {
    try {
      const user = await this.usersRepository.findOne({
        where: { id },
      });
      
      if (!user) {
        throw new NotFoundException('User not found');
      }
      
      Object.assign(user, updateUserDto);
      
      const savedUser =
      await this.usersRepository.save(user);
      
      await this.auditLogsService.record({
        action: AuditAction.UPDATE_USER,
        entity: 'User',
        entityId: savedUser.id,
        actorId,
        metadata: {
          changes: updateUserDto,
        },
      });
      
      return savedUser;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      
      throw new InternalServerErrorException(
        'Failed to update user',
      );
    }
  }

  async updateStatus(
    id: string,
    updateUserStatusDto: UpdateUserStatusDto,
    actorId: string,
  ): Promise<User> {
    
    try {
      const user = await this.usersRepository.findOne({
        where: { id },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (
        user.role === UserRole.ADMIN &&
        !updateUserStatusDto.isActive
      ) {
        throw new BadRequestException(
          'The system administrator cannot be deactivated',
        );
      }

      user.isActive = updateUserStatusDto.isActive;
      
      const savedUser =
      await this.usersRepository.save(user);
      
      if (!savedUser.isActive) {
        await this.auditLogsService.record({
          action: AuditAction.DISABLE_USER,
          entity: 'User',
          entityId: savedUser.id,
          actorId,
          metadata: {
            email: savedUser.email,
            firstName: savedUser.firstName,
            lastName: savedUser.lastName,
            role: savedUser.role,
          },
        });
      }
      
      return savedUser;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to update user status',
      );
    }
  }
}
import {
  Injectable,
  InternalServerErrorException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';

import { User } from '../../users/entities/user.entity';
import { UserRole } from '../../common/enums/user-role.enum';

@Injectable()
export class SeederService implements OnModuleInit {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      await this.seedUsers();
    } catch (error) {
      this.logger.error('Failed to seed users', error);

      throw new InternalServerErrorException(
        'Failed to initialize seed data',
      );
    }
  }

  private async seedUsers(): Promise<void> {
    await this.seedUser(
      this.configService.get<string>('SEED_ADMIN_EMAIL')!,
      this.configService.get<string>('SEED_ADMIN_PASSWORD')!,
      'System',
      'Administrator',
      UserRole.ADMIN,
      'IT',
    );

    await this.seedUser(
      this.configService.get<string>('SEED_TECHNICIAN_EMAIL')!,
      this.configService.get<string>('SEED_TECHNICIAN_PASSWORD')!,
      'John',
      'Technician',
      UserRole.TECHNICIAN,
      'Technical Support',
    );

    await this.seedUser(
      this.configService.get<string>('SEED_EMPLOYEE_EMAIL')!,
      this.configService.get<string>('SEED_EMPLOYEE_PASSWORD')!,
      'Jane',
      'Employee',
      UserRole.EMPLOYEE,
      'Human Resources',
    );
  }

  private async seedUser(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    role: UserRole,
    department: string,
  ): Promise<void> {
    const existingUser = await this.usersRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      this.logger.log(
        `User already exists: ${email}`,
      );

      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = this.usersRepository.create({
      firstName,
      lastName,
      email,
      password: passwordHash,
      role,
      department,
      isActive: true,
    });

    await this.usersRepository.save(user);

    this.logger.log(
      `Created ${role} user: ${email}`,
    );
  }
}
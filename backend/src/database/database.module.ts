import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../users/entities/user.entity';
import { SeederService } from './seeder/seeder.service';

@Module({
  imports: [
    ConfigModule,

    TypeOrmModule.forFeature([
      User,
    ]),
  ],

  providers: [SeederService],
})
export class DatabaseModule {}
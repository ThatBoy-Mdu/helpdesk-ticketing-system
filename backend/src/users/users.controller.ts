import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { UsersService } from './users.service';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

import { UpdateUserDto } from './dto/update-user.dto';
import { CreateUserDto } from './dto/create-user.dto';

@ApiTags('Users')
@ApiBearerAuth('access-token')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new user',
  })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
  })
  async create(
    @Body() createUserDto: CreateUserDto,
    @Req() request: any,
  ) {
    return this.usersService.create(
      createUserDto,
      request.user.id,
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Get all users',
  })
  @ApiResponse({
    status: 200,
    description: 'Users retrieved successfully',
  })
  async findAll() {
    return this.usersService.findAll();
  }

  @Get('technicians')
  @ApiOperation({
    summary: 'Get active technicians',
  })
  @ApiResponse({
    status: 200,
    description: 'Active technicians retrieved successfully',
  })
  async findTechnicians() {
    return this.usersService.findTechnicians();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a user by ID',
  })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update user',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Req() request: any,
  ) {
    return this.usersService.update(
      id,
      updateUserDto,
      request.user.id,
    );
  }

  @Patch(':id/status')
  @ApiOperation({
    summary: 'Activate or deactivate a user',
  })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserStatusDto: UpdateUserStatusDto,
    @Req() request: any,
  ) {
    
    return this.usersService.updateStatus(
      id,
      updateUserStatusDto,
      request.user.id,
    );
  }
}
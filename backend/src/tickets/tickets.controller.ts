import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { TicketsService } from './tickets.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { UpdateTicketStatusDto } from './dto/update-ticket-status.dto';
import { AssignTicketDto } from './dto/assign-ticket.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

import { GetTicketsQueryDto } from './dto/get-tickets-query.dto';

@ApiTags('Tickets')
@ApiBearerAuth('access-token')
@Controller('tickets')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TicketsController {
  constructor(
    private readonly ticketsService: TicketsService,
  ) {}

  @Post()
  @Roles(UserRole.EMPLOYEE, UserRole.ADMIN)
  @ApiOperation({
    summary: 'Create a support ticket',
  })
  @ApiResponse({
    status: 201,
    description: 'Ticket created successfully',
  })
  async create(
    @Req() request: any,
    @Body() createTicketDto: CreateTicketDto,
  ) {
    return this.ticketsService.create(
      request.user.id,
      createTicketDto,
    );
  }

  @Get()
  @Roles(
    UserRole.ADMIN,
    UserRole.TECHNICIAN,
    UserRole.EMPLOYEE,
  )
  @ApiOperation({
    summary: 'Get tickets available to the current user',
  })
  
  async findAll(
    @Req() request: any,
    @Query() queryDto: GetTicketsQueryDto,
  ) {
    return this.ticketsService.findAll(
      request.user.id,
      request.user.role,
      queryDto,
    );
  }

  @Get(':id')
  @Roles(
    UserRole.ADMIN,
    UserRole.TECHNICIAN,
    UserRole.EMPLOYEE,
  )
  @ApiOperation({
    summary: 'Get a ticket by ID',
  })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: any,
  ) {
    return this.ticketsService.findOne(
      id,
      request.user.id,
      request.user.role,
    );
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
  @ApiOperation({
    summary: 'Update ticket details',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: any,
    @Body() updateTicketDto: UpdateTicketDto,
  ) {
    return this.ticketsService.update(
      id,
      request.user.id,
      request.user.role,
      updateTicketDto,
    );
  }

  @Patch(':id/assign')
  @Roles(UserRole.ADMIN) 
  async assign(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() assignTicketDto: AssignTicketDto,
    @Req() request: any,
  ) {
    return this.ticketsService.assign(
      id,
      assignTicketDto,
      request.user.id,
    );
  }

  @Patch(':id/status')
  @Roles(UserRole.TECHNICIAN)
  @ApiOperation({
    summary: 'Update ticket status',
  })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: any,
    @Body() updateStatusDto: UpdateTicketStatusDto,
  ) {
    return this.ticketsService.updateStatus(
      id,
      request.user.id,
      updateStatusDto,
    );
  }
}
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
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

import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';

@ApiTags('Ticket Comments')
@ApiBearerAuth('access-token')
@Controller('tickets/:ticketId/comments')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(
  UserRole.ADMIN,
  UserRole.TECHNICIAN,
  UserRole.EMPLOYEE,
)
export class CommentsController {
  constructor(
    private readonly commentsService: CommentsService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Add a comment to a ticket',
  })
  @ApiResponse({
    status: 201,
    description: 'Comment created successfully',
  })
  async create(
    @Param('ticketId', ParseUUIDPipe) ticketId: string,
    @Req() request: any,
    @Body() createCommentDto: CreateCommentDto,
  ) {
    return this.commentsService.create(
      ticketId,
      request.user.id,
      request.user.role,
      createCommentDto,
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Get comments for a ticket',
  })
  async findAll(
    @Param('ticketId', ParseUUIDPipe) ticketId: string,
    @Req() request: any,
  ) {
    return this.commentsService.findAll(
      ticketId,
      request.user.id,
      request.user.role,
    );
  }
}
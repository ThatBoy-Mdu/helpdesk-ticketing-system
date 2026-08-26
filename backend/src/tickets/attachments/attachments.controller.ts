import {
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import {
  FileInterceptor,
} from '@nestjs/platform-express';

import {
  MaxFileSizeValidator,
  ParseFilePipe,
  FileTypeValidator,
} from '@nestjs/common';

import type { Response } from 'express';

import { AttachmentsService } from './attachments.service';

import {
  ALLOWED_ATTACHMENT_TYPES,
  MAX_ATTACHMENT_SIZE,
} from './attachment.constants';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';

@ApiTags('Ticket Attachments')
@ApiBearerAuth('access-token')
@Controller('tickets/:ticketId/attachments')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(
  UserRole.ADMIN,
  UserRole.TECHNICIAN,
  UserRole.EMPLOYEE,
)
export class AttachmentsController {
  constructor(
    private readonly attachmentsService: AttachmentsService,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file'),
  )
  @ApiOperation({
    summary:
      'Upload an attachment to a ticket',
  })
  @ApiConsumes(
    'multipart/form-data',
  )
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: 201,
    description:
      'Attachment uploaded successfully',
  })
  async create(
    @Param(
      'ticketId',
      ParseUUIDPipe,
    )
    ticketId: string,

    @Req() request: any,

    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize:
              MAX_ATTACHMENT_SIZE,
          }),

          new FileTypeValidator({
            fileType:
              ALLOWED_ATTACHMENT_TYPES,
          }),
        ],
      }),
    )
    file: {
      buffer: Buffer;
      originalname: string;
      mimetype: string;
      size: number;
    },
  ) {
    return this.attachmentsService.create(
      ticketId,
      request.user.id,
      request.user.role,
      file,
    );
  }

  @Get()
  @ApiOperation({
    summary:
      'Get ticket attachments',
  })
  async findAll(
    @Param(
      'ticketId',
      ParseUUIDPipe,
    )
    ticketId: string,

    @Req() request: any,
  ) {
    return this.attachmentsService.findAll(
      ticketId,
      request.user.id,
      request.user.role,
    );
  }

  @Get(':attachmentId/download')
  @ApiOperation({
    summary:
      'Download a ticket attachment',
  })
  @ApiResponse({
    status: 200,
    description:
      'Attachment downloaded successfully',
  })
  async download(
    @Param(
      'ticketId',
      ParseUUIDPipe,
    )
    ticketId: string,

    @Param(
      'attachmentId',
      ParseUUIDPipe,
    )
    attachmentId: string,

    @Req() request: any,

    @Res() response: Response,
  ): Promise<void> {
    const result =
      await this.attachmentsService.download(
        ticketId,
        attachmentId,
        request.user.id,
        request.user.role,
      );

    response.setHeader(
      'Content-Type',
      result.mimeType,
    );

    response.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(result.originalName)}"`,
    );

    response.setHeader(
      'Content-Length',
      result.buffer.length,
    );

    response.send(result.buffer);
  }

  @Delete(':attachmentId')
  @ApiOperation({
    summary:
      'Delete a ticket attachment',
  })
  async remove(
    @Param(
      'ticketId',
      ParseUUIDPipe,
    )
    ticketId: string,

    @Param(
      'attachmentId',
      ParseUUIDPipe,
    )
    attachmentId: string,

    @Req() request: any,
  ): Promise<void> {
    return this.attachmentsService.remove(
      ticketId,
      attachmentId,
      request.user.id,
      request.user.role,
    );
  }
}
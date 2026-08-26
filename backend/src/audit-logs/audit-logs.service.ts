import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  FindOptionsWhere,
  Repository,
} from 'typeorm';

import { AuditLog } from './entities/audit-log.entity';
import { AuditAction } from '../common/enums/audit-action.enum';

interface RecordAuditInput {
  action: AuditAction;
  entity: string;
  entityId?: string | null;
  actorId?: string | null;
  metadata?: Record<string, unknown> | null;
}

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogsRepository: Repository<AuditLog>,
  ) {}

  async record(
    input: RecordAuditInput,
  ): Promise<AuditLog> {
    try {
      const auditLog =
        this.auditLogsRepository.create({
          action: input.action,
          entity: input.entity,
          entityId: input.entityId ?? null,
          actorId: input.actorId ?? null,
          metadata: input.metadata ?? null,
        });

      return await this.auditLogsRepository.save(
        auditLog,
      );
    } catch {
      throw new InternalServerErrorException(
        'Failed to record audit log',
      );
    }
  }

  async findAll(): Promise<AuditLog[]> {
    try {
      return await this.auditLogsRepository.find({
        relations: {
          actor: true,
        },
        order: {
          createdAt: 'DESC',
        },
      });
    } catch {
      throw new InternalServerErrorException(
        'Failed to retrieve audit logs',
      );
    }
  }
}
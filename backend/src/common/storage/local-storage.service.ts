import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { promises as fs } from 'fs';
import * as path from 'path';

import { StorageService } from './storage.service';
import { StorageFile } from './storage-file.interface';

@Injectable()
export class LocalStorageService extends StorageService {
  private readonly uploadDirectory = path.join(
    process.cwd(),
    'uploads',
    'tickets',
  );

  async upload(
    key: string,
    file: StorageFile,
  ): Promise<void> {
    try {
      const filePath =
        this.getFilePath(key);

      const directory =
        path.dirname(filePath);

      await fs.mkdir(directory, {
        recursive: true,
      });

      await fs.writeFile(
        filePath,
        file.buffer,
      );
    } catch {
      throw new InternalServerErrorException(
        'Failed to save attachment',
      );
    }
  }

  async download(
    key: string,
  ): Promise<Buffer> {
    try {
      const filePath =
        this.getFilePath(key);

      return await fs.readFile(
        filePath,
      );
    } catch (error) {
      if (
        (error as NodeJS.ErrnoException)
          .code === 'ENOENT'
      ) {
        throw new NotFoundException(
          'Attachment file not found',
        );
      }

      throw new InternalServerErrorException(
        'Failed to read attachment',
      );
    }
  }

  async delete(
    key: string,
  ): Promise<void> {
    try {
      const filePath =
        this.getFilePath(key);

      await fs.unlink(filePath);
    } catch (error) {
      if (
        (error as NodeJS.ErrnoException)
          .code === 'ENOENT'
      ) {
        throw new NotFoundException(
          'Attachment file not found',
        );
      }

      throw new InternalServerErrorException(
        'Failed to delete attachment',
      );
    }
  }

  getFilePath(
    key: string,
  ): string {
    return path.join(
      this.uploadDirectory,
      key,
    );
  }
}
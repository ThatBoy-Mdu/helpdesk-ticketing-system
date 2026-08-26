import { StorageFile } from './storage-file.interface';

export abstract class StorageService {
  abstract upload(
    key: string,
    file: StorageFile,
  ): Promise<void>;

  abstract delete(
    key: string,
  ): Promise<void>;

  abstract download(
    key: string,
  ): Promise<Buffer>;

  abstract getFilePath(
    key: string,
  ): string;
}
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const MAX_FILES = 10;

export const PostMediaUploadInterceptor = FilesInterceptor('media', MAX_FILES, {
  storage: memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

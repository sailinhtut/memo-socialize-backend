import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

export const AvatarUploadInterceptor = FileInterceptor('avatar', {
  storage: memoryStorage(), // ✅ stays in RAM, never touches disk
  limits: {
    fileSize: 3 * 1024 * 1024, // 3MB hard limit at multer level too
  },
});

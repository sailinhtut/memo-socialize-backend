import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { MediaType } from 'src/domains/post/models/post';
import { v4 as uuidv4 } from 'uuid';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 3 * 1024 * 1024;

const ALLOWED_POST_MEDIA_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/quicktime',
  'video/webm',
];

const MAX_POST_MEDIA_SIZE = 100 * 1024 * 1024; // 100MB

@Injectable()
export class UploadService {
  constructor(private readonly config: ConfigService) {}

  saveAvatar(file: Express.Multer.File, userId: string): string {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed: ${ALLOWED_MIME_TYPES.join(', ')}`,
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new BadRequestException('File size exceeds 3MB limit');
    }

    // build folder path with date partitioning
    const now = new Date();
    const year = now.getFullYear().toString();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');

    const relativeDir = path.join('uploads', 'avatars', year, month);
    const absoluteDir = path.join(process.cwd(), relativeDir);

    // create folder if not exists
    fs.mkdirSync(absoluteDir, { recursive: true });

    // build filename
    const ext = file.mimetype.split('/')[1];
    const filename = `${userId}_${uuidv4()}.${ext}`;

    const absolutePath = path.join(absoluteDir, filename);
    const relativePath = path.join(relativeDir, filename).replace(/\\/g, '/');

    // ✅ only write to disk after validation passes
    fs.writeFileSync(absolutePath, file.buffer);

    return relativePath; // e.g. uploads/avatars/2024/03/userId_uuid.webp
  }

  savePostMedia(
    file: Express.Multer.File,
    userId: string,
  ): { relativePath: string; type: MediaType } {
    if (!ALLOWED_POST_MEDIA_TYPES.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed: ${ALLOWED_POST_MEDIA_TYPES.join(', ')}`,
      );
    }

    if (file.size > MAX_POST_MEDIA_SIZE) {
      throw new BadRequestException('File size exceeds 100MB limit');
    }

    const now = new Date();
    const year = now.getFullYear().toString();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');

    const mediaType = file.mimetype.startsWith('video/')
      ? MediaType.VIDEO
      : MediaType.IMAGE;
    const relativeDir = path.join('uploads', 'posts', year, month);
    const absoluteDir = path.join(process.cwd(), relativeDir);

    fs.mkdirSync(absoluteDir, { recursive: true });

    const ext =
      file.originalname.split('.').pop() ?? file.mimetype.split('/')[1];
    const filename = `${userId}_${uuidv4()}.${ext}`;

    const absolutePath = path.join(absoluteDir, filename);
    const relativePath = path.join(relativeDir, filename).replace(/\\/g, '/');

    fs.writeFileSync(absolutePath, file.buffer);

    return { relativePath, type: mediaType };
  }

  deleteFiles(relativePaths: string[]): void {
    relativePaths.forEach((p) => this.deleteFile(p));
  }

  deleteFile(relativePath: string): void {
    try {
      const absolutePath = path.join(process.cwd(), relativePath);
      if (fs.existsSync(absolutePath)) {
        fs.unlinkSync(absolutePath);
      }
    } catch {
      // silently fail — don't crash if old file missing
    }
  }

  buildAvatarUrl(req: any, relativePath: string | null): string | null {
    if (!relativePath) return null;
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    return `${baseUrl}/${relativePath}`;
    // e.g. http://localhost:8000/uploads/avatars/2024/03/userId_uuid.webp
  }
}

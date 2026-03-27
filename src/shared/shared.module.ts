import { Global, Module } from '@nestjs/common';
import { UploadModule } from './upload/upload.module';

@Global()
@Module({
  imports: [UploadModule],
  exports: [UploadModule],
})
export class SharedModule {}

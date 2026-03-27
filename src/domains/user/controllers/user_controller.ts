import {
  Controller,
  Get,
  Delete,
  Param,
  Body,
  Req,
  Post,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
  BadRequestException,
  Put,
} from '@nestjs/common';
import { UserService } from '../services/user_services';
import { UpdateUserDto } from '../dtos/update_user';
import { UserResponse } from '../dtos/user_response';
import type { Request } from 'express';
import { UploadService } from 'src/shared/upload/services/upload_service';
import { AvatarUploadInterceptor } from 'src/shared/upload/interceptors/file_upload';
import { Roles } from 'src/auth/decorators/role_access_decorator';
import { UserRole } from '../models/user';

@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly uploadService: UploadService,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN)
  async findAll() {
    const users = await this.userService.findAll();
    return users.map((u) => new UserResponse(u));
  }

  @Get('me')
  async getMe(@Req() req: Request) {
    const user = await this.userService.findById(req.user!.id);
    return new UserResponse(user);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const user = await this.userService.findById(id);
    return new UserResponse(user);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    const user = await this.userService.update(id, dto);
    return new UserResponse(user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }

  @Post('me/avatar')
  @UseInterceptors(AvatarUploadInterceptor)
  async uploadAvatar(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request,
  ) {
    const userId = req.user!.id;
    const oldAvatar = await this.userService.getAvatar(userId);
    const relativePath = this.uploadService.saveAvatar(file, userId);
    const updated = await this.userService.updateAvatar(userId, relativePath);

    if (oldAvatar) {
      this.uploadService.deleteFile(oldAvatar);
    }

    return new UserResponse(updated);
  }

  @Delete('me/avatar')
  @HttpCode(HttpStatus.OK)
  async deleteAvatar(@Req() req: Request) {
    const userId = req.user!.id;
    const oldAvatar = await this.userService.getAvatar(userId);

    if (!oldAvatar) {
      throw new BadRequestException('No avatar to delete');
    }
    const updated = await this.userService.removeAvatar(userId);
    this.uploadService.deleteFile(oldAvatar);
    return new UserResponse(updated);
  }
}

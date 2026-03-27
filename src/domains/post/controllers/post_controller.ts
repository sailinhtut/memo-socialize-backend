import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Req,
  UploadedFiles,
  UseInterceptors,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PostService } from '../services/post_service';
import { CreatePostDto } from '../dtos/create_post';
import { UpdatePostDto } from '../dtos/update_post';
import { PostResponse } from '../dtos/post_response';
import { PostMediaUploadInterceptor } from '../interceptors/post_media_upload';
import { UserRole } from 'src/domains/user/models/user';
import type { Request } from 'express';

@Controller('posts')
export class PostController {
  constructor(private readonly postService: PostService) {}

  @Get()
  async findAll(@Req() req: Request) {
    const posts = await this.postService.findAll();
    return posts.map((p) => new PostResponse(p, req.user));
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: Request) {
    const post = await this.postService.findById(id);
    return new PostResponse(post, req);
  }

  @Post()
  @UseInterceptors(PostMediaUploadInterceptor)
  async create(
    @Body() dto: CreatePostDto,
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: Request,
  ) {
    const post = await this.postService.create(dto, req.user!.id, files ?? []);
    return new PostResponse(post);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePostDto,
    @Req() req: Request,
  ) {
    const post = await this.postService.update(id, req.user!.id, dto);
    return new PostResponse(post, req.user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string, @Req() req: Request) {
    const isAdmin = req.user!.role === UserRole.ADMIN;
    return this.postService.remove(id, req.user!.id, isAdmin);
  }

  @Post(':id/like')
  @HttpCode(HttpStatus.OK)
  async toggleLike(@Param('id') id: string, @Req() req: Request) {
    const post = await this.postService.toggleLike(id, req.user!.id);
    return new PostResponse(post, req.user);
  }

  @Post(':id/media')
  @UseInterceptors(PostMediaUploadInterceptor)
  async addMedia(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: Request,
  ) {
    const post = await this.postService.addMedia(id, req.user!.id, files ?? []);
    return new PostResponse(post, req.user);
  }

  @Delete(':id/media/:index')
  @HttpCode(HttpStatus.OK)
  async removeMedia(
    @Param('id') id: string,
    @Param('index') index: string,
    @Req() req: Request,
  ) {
    const post = await this.postService.removeMedia(
      id,
      req.user!.id,
      parseInt(index),
    );
    return new PostResponse(post, req.user);
  }
}

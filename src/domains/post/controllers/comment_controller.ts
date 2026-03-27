import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CommentService } from '../services/comment_service';
import { CreateCommentDto } from '../dtos/create_comment';
import { CommentResponse } from '../dtos/comment_response';
import { UserRole } from 'src/domains/user/models/user';
import type { Request } from 'express';

@Controller('posts/:postId/comments')
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Get()
  async findByPost(@Param('postId') postId: string, @Req() req: Request) {
    const comments = await this.commentService.findByPost(postId);
    return comments.map((c) => new CommentResponse(c, req));
  }

  @Post()
  async create(
    @Param('postId') postId: string,
    @Body() dto: CreateCommentDto,
    @Req() req: Request,
  ) {
    const comment = await this.commentService.create(postId, req.user!.id, dto);
    console.log(comment);
    return new CommentResponse(comment, req.user);
  }

  @Delete(':commentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('commentId') commentId: string, @Req() req: Request) {
    const isAdmin = req.user!.role === UserRole.ADMIN;
    return this.commentService.remove(commentId, req.user!.id, isAdmin);
  }

  @Post(':commentId/like')
  @HttpCode(HttpStatus.OK)
  async toggleLike(@Param('commentId') commentId: string, @Req() req: Request) {
    const comment = await this.commentService.toggleLike(
      commentId,
      req.user!.id,
    );
    return new CommentResponse(comment, req.user);
  }
}

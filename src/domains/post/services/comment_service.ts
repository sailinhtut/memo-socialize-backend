import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Comment, CommentDocument } from '../models/comment';
import { CreateCommentDto } from '../dtos/create_comment';
import { PostService } from './post_service';

@Injectable()
export class CommentService {
  constructor(
    @InjectModel(Comment.name)
    private readonly commentModel: Model<CommentDocument>,
    private readonly postService: PostService,
  ) {}

  async findByPost(postId: string): Promise<CommentDocument[]> {
    return this.commentModel
      .find({ post: new Types.ObjectId(postId) })
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .exec();
  }

  async create(
    postId: string,
    userId: string,
    dto: CreateCommentDto,
  ): Promise<CommentDocument> {
    await this.postService.findById(postId);

    const comment = new this.commentModel({
      post: new Types.ObjectId(postId),
      author: new Types.ObjectId(userId),
      content: dto.content,
    });

    await comment.save();
    await this.postService.incrementCommentCount(postId, 1);
    return comment.populate('author', 'name avatar');
  }

  async remove(
    commentId: string,
    userId: string,
    isAdmin: boolean,
  ): Promise<void> {
    const comment = await this.commentModel.findById(commentId).exec();
    if (!comment)
      throw new NotFoundException(`Comment #${commentId} not found`);

    if (!isAdmin && comment.author.toString() !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.commentModel.findByIdAndDelete(commentId).exec();
    await this.postService.incrementCommentCount(comment.post.toString(), -1);
  }

  async toggleLike(
    commentId: string,
    userId: string,
  ): Promise<CommentDocument> {
    const comment = await this.commentModel.findById(commentId).exec();
    if (!comment)
      throw new NotFoundException(`Comment #${commentId} not found`);

    const uid = new Types.ObjectId(userId);
    const alreadyLiked = comment.likes.some((id) => id.equals(uid));

    if (alreadyLiked) {
      comment.likes = comment.likes.filter((id) => !id.equals(uid));
    } else {
      comment.likes.push(uid);
    }

    return comment.save();
  }
}

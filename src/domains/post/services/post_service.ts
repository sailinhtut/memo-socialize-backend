import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Post, PostDocument, PostMedia } from '../models/post';
import { CreatePostDto } from '../dtos/create_post';
import { UpdatePostDto } from '../dtos/update_post';
import { UploadService } from 'src/shared/upload/services/upload_service';
import { PostResponse } from '../dtos/post_response';

@Injectable()
export class PostService {
  constructor(
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
    private readonly uploadService: UploadService,
  ) {}

  async findAll(): Promise<PostDocument[]> {
    return this.postModel
      .find()
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }

  async findById(id: string): Promise<PostDocument> {
    const post = await this.postModel
      .findById(id)
      .populate('author', 'name avatar')
      .exec();
    if (!post) throw new NotFoundException(`Post #${id} not found`);
    return post;
  }

  async create(
    dto: CreatePostDto,
    userId: string,
    files: Express.Multer.File[],
  ): Promise<PostDocument> {
    const media: PostMedia[] = files.map((file) => {
      const { relativePath, type } = this.uploadService.savePostMedia(
        file,
        userId,
      );
      return {
        url: relativePath,
        type,
        mimetype: file.mimetype,
        size: file.size,
      };
    });

    const post = await new this.postModel({
      ...dto,
      author: new Types.ObjectId(userId),
      media,
    }).save();

    return post.populate('author', 'name avatar');
  }

  async update(
    id: string,
    userId: string,
    dto: UpdatePostDto,
  ): Promise<PostDocument> {
    const post = await this.findById(id);

    if (post.author._id.toString() !== userId) {
      throw new ForbiddenException('You can only edit your own posts');
    }

    const updates = Object.fromEntries(
      Object.entries(dto).filter(([_, v]) => v !== undefined),
    );

    Object.assign(post, updates);

    return post.save();
  }

  async remove(id: string, userId: string, isAdmin: boolean): Promise<void> {
    const post = await this.findById(id);

    if (!isAdmin && post.author._id.toString() !== userId) {
      throw new ForbiddenException('You can only delete your own posts');
    }

    // cleanup media files from disk
    const paths = post.media.map((m) => m.url);
    this.uploadService.deleteFiles(paths);

    await this.postModel.findByIdAndDelete(id).exec();
  }

  async toggleLike(postId: string, userId: string): Promise<PostDocument> {
    const post = await this.findById(postId);
    const uid = new Types.ObjectId(userId);
    const alreadyLiked = post.likes.some((id) => id.equals(uid));

    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => !id.equals(uid));
    } else {
      post.likes.push(uid);
    }

    return post.save();
  }

  async incrementCommentCount(postId: string, delta: 1 | -1): Promise<void> {
    await this.postModel.findByIdAndUpdate(postId, {
      $inc: { commentCount: delta },
    });
  }

  async addMedia(
    postId: string,
    userId: string,
    files: Express.Multer.File[],
  ): Promise<PostDocument> {
    const post = await this.findById(postId);

    if (post.author._id.toString() !== userId) {
      throw new ForbiddenException('You can only edit your own posts');
    }

    if (post.media.length + files.length > 10) {
      throw new BadRequestException('Maximum 10 media files per post');
    }

    const newMedia: PostMedia[] = files.map((file) => {
      const { relativePath, type } = this.uploadService.savePostMedia(
        file,
        userId,
      );
      return {
        url: relativePath,
        type,
        mimetype: file.mimetype,
        size: file.size,
      };
    });

    post.media.push(...newMedia);
    return post.save();
  }

  async removeMedia(
    postId: string,
    userId: string,
    mediaIndex: number,
  ): Promise<PostDocument> {
    const post = await this.findById(postId);

    if (post.author._id.toString() !== userId) {
      throw new ForbiddenException('You can only edit your own posts');
    }

    const [removed] = post.media.splice(mediaIndex, 1);
    if (!removed)
      throw new NotFoundException(`Media at index ${mediaIndex} not found`);

    this.uploadService.deleteFile(removed.url);
    return post.save();
  }
}

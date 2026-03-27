import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Post, PostSchema } from './models/post';
import { Comment, CommentSchema } from './models/comment';
import { PostService } from './services/post_service';
import { CommentService } from './services/comment_service';
import { PostController } from './controllers/post_controller';
import { CommentController } from './controllers/comment_controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Post.name, schema: PostSchema },
      { name: Comment.name, schema: CommentSchema },
    ]),
  ],
  controllers: [PostController, CommentController],
  providers: [PostService, CommentService],
})
export class PostModule {}

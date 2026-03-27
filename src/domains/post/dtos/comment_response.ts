import { Exclude } from 'class-transformer';
import { UserResponse } from 'src/domains/user/dtos/user_response';

export class CommentResponse {
  id: string;
  postId: string;
  author: any;
  content: string;
  likeCount: number;
  likedByMe: boolean;
  createdAt: Date;

  @Exclude()
  updatedAt: Date;

  constructor(comment: Record<string, any>, currentUser: any) {
    const currentUserId = currentUser?.id;

    this.id = comment._id?.toString();
    this.postId = comment.post?.toString();
    this.content = comment.content;
    this.likeCount = comment.likes?.length ?? 0;
    this.likedByMe = currentUserId
      ? comment.likes?.some((id: any) => id.toString() === currentUserId)
      : false;
    this.createdAt = comment.createdAt;
    this.updatedAt = comment.updatedAt;

    this.author = comment.author ? new UserResponse(comment.author) : null;
  }
}

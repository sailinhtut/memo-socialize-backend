import { Exclude } from 'class-transformer';
import { MediaType } from '../models/post';
import { UserResponse } from 'src/domains/user/dtos/user_response';
import { BASE_URL } from 'src/core/configs/env_constants';

class MediaResponse {
  url: string;
  type: MediaType;
  mimetype: string;
  size: number;

  constructor(media: any) {
    this.url = `${BASE_URL}/${media.url}`;
    this.type = media.type;
    this.mimetype = media.mimetype;
    this.size = media.size;
  }
}

export class PostResponse {
  id: string;
  heading: string;
  body: string | null;
  author: any;
  media: MediaResponse[];
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;

  @Exclude()
  likes: any[];

  @Exclude()
  __v: any;

  constructor(post: Record<string, any>, currentUser?: any) {
    const currentUserId = currentUser?.id;

    this.id = post._id?.toString();
    this.heading = post.heading;
    this.body = post.body ?? null;
    this.media = (post.media ?? []).map((m: any) => new MediaResponse(m));
    this.likeCount = post.likes?.length ?? 0;
    this.commentCount = post.commentCount ?? 0;
    this.likedByMe = currentUserId
      ? post.likes?.some((id: any) => id.toString() === currentUserId)
      : false;

    this.author = post.author ? new UserResponse(post.author) : null;
  }
}

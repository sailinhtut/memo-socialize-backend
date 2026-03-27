import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PostDocument = HydratedDocument<Post>;

export enum MediaType {
  IMAGE = 'image',
  VIDEO = 'video',
}

export class PostMedia {
  @Prop({ required: true })
  url: string; // relative path on disk

  @Prop({ required: true, enum: MediaType })
  type: MediaType;

  @Prop({ required: true })
  mimetype: string;

  @Prop({ required: true })
  size: number; // bytes
}

@Schema({ timestamps: true })
export class Post {
  @Prop({ required: true, trim: true })
  heading: string;

  @Prop({ type: String, trim: true, default: null })
  body: string | null;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  author: Types.ObjectId;

  @Prop({ type: [PostMedia], default: [] })
  media: PostMedia[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  likes: Types.ObjectId[];

  @Prop({ type: Number, default: 0 })
  commentCount: number;
}

export const PostSchema = SchemaFactory.createForClass(Post);

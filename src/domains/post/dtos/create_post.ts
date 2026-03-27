import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';

export class CreatePostDto {
  @IsString()
  @MinLength(1)
  @MaxLength(300)
  heading: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  body?: string;
}

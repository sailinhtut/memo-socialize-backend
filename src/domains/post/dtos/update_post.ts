import { IsString, IsOptional, MaxLength, MinLength } from 'class-validator';

export class UpdatePostDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(300)
  heading?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  body?: string;
}

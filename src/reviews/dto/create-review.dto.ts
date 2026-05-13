import { IsInt, Min, Max, IsString, IsUUID } from 'class-validator';

export class CreateReviewDto {
  @IsUUID()
  loadId!: string;

  @IsUUID()
  toUserId!: string;

  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @IsString()
  comment!: string;
}
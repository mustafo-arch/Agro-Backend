import {
  IsOptional,
  IsString,
  IsNumber,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateLoadDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  fromLocation?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  toLocation?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  price?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  weight?: number;

  // 🔥 qo‘shamiz
  @IsOptional()
  @IsString()
  @MinLength(3)
  description?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}
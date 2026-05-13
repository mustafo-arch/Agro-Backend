import {
  IsString,
  IsNumber,
  IsOptional,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateLoadDto {
  @IsString()
  @MinLength(2)
  fromLocation!: string;

  @IsString()
  @MinLength(2)
  toLocation!: string;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  price!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  weight!: number;

  // 🔥 YANGI
  @IsOptional()
  @IsString()
  @MinLength(3)
  description?: string;

  // 🔥 YANGI
  @IsOptional()
  @IsString()
  imageUrl?: string;
}
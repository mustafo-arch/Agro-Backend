import { IsString, Matches, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  name!: string;

  @Matches(/^[0-9]{12}$/)
  phone!: string;

  @MinLength(6)
  password!: string;
}
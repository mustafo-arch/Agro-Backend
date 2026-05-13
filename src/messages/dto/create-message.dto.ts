import { IsUUID, IsString } from 'class-validator';

export class CreateMessageDto {
  @IsUUID()
  orderId!: string;

  @IsString()
  text!: string;
}
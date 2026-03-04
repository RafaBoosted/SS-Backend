// src/modules/ai/dto/chat-message.dto.ts
import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ChatMessageDto {
  @ApiProperty({ example: 'Quais produtos devo repor com urgência?' })
  @IsString()
  @MinLength(3)
  message: string;
}

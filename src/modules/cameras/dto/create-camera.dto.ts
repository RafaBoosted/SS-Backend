// src/modules/cameras/dto/create-camera.dto.ts
import { IsString, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCameraDto {
  @ApiProperty({ example: 'Câmera Caixa 01' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Frente de loja' })
  @IsString()
  location: string;

  @ApiProperty({ required: false, example: 'rtsp://192.168.1.100:554/stream' })
  @IsOptional()
  @IsString()
  streamUrl?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isOnline?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isRecording?: boolean;
}

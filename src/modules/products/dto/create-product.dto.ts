// src/modules/products/dto/create-product.dto.ts
import {
  IsString, IsNumber, IsOptional, IsBoolean,
  IsPositive, Min, IsDateString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 'Coca-Cola 2L' })
  @IsString()
  name: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: '7891000315507', required: false })
  @IsOptional()
  @IsString()
  barcode?: string;

  @ApiProperty({ example: 'Bebidas' })
  @IsString()
  category: string;

  @ApiProperty({ example: 7.50 })
  @IsNumber()
  @IsPositive()
  costPrice: number;

  @ApiProperty({ example: 12.00 })
  @IsNumber()
  @IsPositive()
  salePrice: number;

  @ApiProperty({ example: 50, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;

  @ApiProperty({ example: 5, default: 5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minStock?: number;

  @ApiProperty({ required: false, example: '2025-12-31' })
  @IsOptional()
  @IsDateString()
  expirationDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  supplierId?: string;
}

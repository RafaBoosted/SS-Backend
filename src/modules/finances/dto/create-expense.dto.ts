// src/modules/finances/dto/create-expense.dto.ts
import { IsString, IsNumber, IsPositive, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateExpenseDto {
  @ApiProperty({ example: 'Aluguel do mês' })
  @IsString()
  description: string;

  @ApiProperty({ example: 'Fixo', enum: ['Fixo', 'Variável', 'Pessoal', 'Produto', 'Outros'] })
  @IsString()
  category: string;

  @ApiProperty({ example: 2500.00 })
  @IsNumber()
  @IsPositive()
  amount: number;

  @ApiProperty({ example: '2026-03-01' })
  @IsDateString()
  date: string;
}

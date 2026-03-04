// src/modules/employees/dto/create-employee.dto.ts
import { IsString, IsNumber, IsOptional, IsEmail, IsDateString, IsPositive } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEmployeeDto {
  @ApiProperty({ example: 'João Silva' })
  @IsString()
  name: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ example: 'Operador de Caixa' })
  @IsString()
  role: string;

  @ApiProperty({ example: 1800.00 })
  @IsNumber()
  @IsPositive()
  salary: number;

  @ApiProperty({ example: '2024-01-15' })
  @IsDateString()
  hireDate: string;
}

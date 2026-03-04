// src/modules/sales/sales.controller.ts
import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { SalesService } from './sales.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../common/types/jwt-payload.type';

@ApiTags('sales')
@ApiBearerAuth()
@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar vendas' })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'employeeId', required: false })
  findAll(
    @CurrentUser() user: JwtPayload,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('employeeId') employeeId?: string,
  ) {
    return this.salesService.findAll(user.tenantId, { startDate, endDate, employeeId });
  }

  @Get('recent')
  @ApiOperation({ summary: 'Últimas vendas' })
  findRecent(@CurrentUser() user: JwtPayload) {
    return this.salesService.findRecent(user.tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalhe de uma venda' })
  findOne(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.salesService.findOne(user.tenantId, id);
  }

  @Post()
  @ApiOperation({ summary: 'Registrar nova venda (PDV)' })
  create(@CurrentUser() user: JwtPayload, @Body() dto: CreateSaleDto) {
    return this.salesService.create(user.tenantId, user.sub, dto);
  }
}

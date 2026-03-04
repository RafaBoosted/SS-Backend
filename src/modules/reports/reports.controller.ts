// src/modules/reports/reports.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../common/types/jwt-payload.type';

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('top-products')
  @ApiOperation({ summary: 'Produtos mais vendidos' })
  getTopProducts(@CurrentUser() user: JwtPayload, @Query('limit') limit?: number) {
    return this.reportsService.getTopProducts(user.tenantId, limit);
  }

  @Get('sales-by-day')
  @ApiOperation({ summary: 'Vendas por dia' })
  getSalesByDay(@CurrentUser() user: JwtPayload, @Query('days') days?: number) {
    return this.reportsService.getSalesByDay(user.tenantId, days);
  }

  @Get('sales-by-category')
  @ApiOperation({ summary: 'Vendas por categoria' })
  getSalesByCategory(@CurrentUser() user: JwtPayload) {
    return this.reportsService.getSalesByCategory(user.tenantId);
  }

  @Get('employee-performance')
  @ApiOperation({ summary: 'Performance de vendas por funcionário' })
  getEmployeePerformance(@CurrentUser() user: JwtPayload) {
    return this.reportsService.getEmployeePerformance(user.tenantId);
  }
}

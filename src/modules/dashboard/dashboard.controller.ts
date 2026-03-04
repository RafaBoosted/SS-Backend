// src/modules/dashboard/dashboard.controller.ts
import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../common/types/jwt-payload.type';

@ApiTags('dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @ApiOperation({ summary: 'KPIs do dashboard' })
  getStats(@CurrentUser() user: JwtPayload) {
    return this.dashboardService.getStats(user.tenantId);
  }

  @Get('revenue-chart')
  @ApiOperation({ summary: 'Gráfico de receita dos últimos 7 dias' })
  getRevenueChart(@CurrentUser() user: JwtPayload) {
    return this.dashboardService.getRevenueChart(user.tenantId);
  }

  @Get('recent-sales')
  @ApiOperation({ summary: 'Últimas 5 vendas para o dashboard' })
  getRecentSales(@CurrentUser() user: JwtPayload) {
    return this.dashboardService.getRecentSales(user.tenantId);
  }
}

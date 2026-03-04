// src/modules/finances/finances.controller.ts
import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { FinancesService } from './finances.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtPayload } from '../../common/types/jwt-payload.type';

@ApiTags('finances')
@ApiBearerAuth()
@Controller('finances')
export class FinancesController {
  constructor(private readonly financesService: FinancesService) {}

  @Get('expenses')
  @ApiOperation({ summary: 'Listar despesas' })
  getExpenses(@CurrentUser() user: JwtPayload) {
    return this.financesService.getExpenses(user.tenantId);
  }

  @Post('expenses')
  @Roles('ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Cadastrar despesa' })
  createExpense(@CurrentUser() user: JwtPayload, @Body() dto: CreateExpenseDto) {
    return this.financesService.createExpense(user.tenantId, dto);
  }

  @Get('monthly')
  @ApiOperation({ summary: 'Resumo financeiro do mês atual' })
  getMonthly(@CurrentUser() user: JwtPayload) {
    return this.financesService.getMonthlyFinances(user.tenantId);
  }

  @Get('history')
  @ApiOperation({ summary: 'Histórico financeiro dos últimos N meses' })
  getHistory(@CurrentUser() user: JwtPayload, @Query('months') months?: number) {
    return this.financesService.getMonthlyHistory(user.tenantId, months || 6);
  }
}

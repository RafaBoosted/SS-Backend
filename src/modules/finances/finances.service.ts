// src/modules/finances/finances.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateExpenseDto } from './dto/create-expense.dto';

@Injectable()
export class FinancesService {
  constructor(private prisma: PrismaService) {}

  getExpenses(tenantId: string) {
    return this.prisma.expense.findMany({
      where: { tenantId },
      orderBy: { date: 'desc' },
    });
  }

  createExpense(tenantId: string, dto: CreateExpenseDto) {
    return this.prisma.expense.create({
      data: { ...dto, tenantId, date: new Date(dto.date) },
    });
  }

  async getMonthlyFinances(tenantId: string, year?: number, month?: number) {
    const now = new Date();
    const y = year || now.getFullYear();
    const m = month !== undefined ? month : now.getMonth();

    const start = new Date(y, m, 1);
    const end = new Date(y, m + 1, 1);

    const [sales, expenses] = await Promise.all([
      this.prisma.sale.findMany({ where: { tenantId, createdAt: { gte: start, lt: end } } }),
      this.prisma.expense.findMany({ where: { tenantId, date: { gte: start, lt: end } } }),
    ]);

    const grossRevenue = sales.reduce((s, x) => s + Number(x.total), 0);
    const taxes = sales.reduce((s, x) => s + Number(x.taxAmount), 0);
    const netRevenue = grossRevenue - taxes;
    const totalExpenses = expenses.reduce((s, x) => s + Number(x.amount), 0);

    return {
      period: `${String(m + 1).padStart(2, '0')}/${y}`,
      grossRevenue,
      taxes,
      netRevenue,
      operatingExpenses: totalExpenses,
      netProfit: netRevenue - totalExpenses,
      profitMargin: netRevenue > 0 ? ((netRevenue - totalExpenses) / netRevenue) * 100 : 0,
      salesCount: sales.length,
    };
  }

  async getMonthlyHistory(tenantId: string, months = 6) {
    const result = [];
    const now = new Date();

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const data = await this.getMonthlyFinances(tenantId, date.getFullYear(), date.getMonth());
      result.push(data);
    }

    return result;
  }
}

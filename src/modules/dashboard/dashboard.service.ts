// src/modules/dashboard/dashboard.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats(tenantId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const firstDayNextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    const in30Days = new Date();
    in30Days.setDate(in30Days.getDate() + 30);

    const [
      salesToday,
      salesCountToday,
      allProducts,
      employeesActive,
      monthlySales,
      monthlyExpenses,
    ] = await Promise.all([
      this.prisma.sale.aggregate({
        where: { tenantId, createdAt: { gte: today, lt: tomorrow } },
        _sum: { total: true },
      }),
      this.prisma.sale.count({
        where: { tenantId, createdAt: { gte: today, lt: tomorrow } },
      }),
      this.prisma.product.findMany({ where: { tenantId, isActive: true } }),
      this.prisma.employee.count({ where: { tenantId, isActive: true } }),
      this.prisma.sale.aggregate({
        where: { tenantId, createdAt: { gte: firstDayOfMonth, lt: firstDayNextMonth } },
        _sum: { total: true, taxAmount: true },
      }),
      this.prisma.expense.aggregate({
        where: { tenantId, date: { gte: firstDayOfMonth, lt: firstDayNextMonth } },
        _sum: { amount: true },
      }),
    ]);

    const lowStockCount = allProducts.filter((p) => p.stock <= p.minStock).length;
    const expiringCount = allProducts.filter(
      (p) => p.expirationDate && p.expirationDate <= in30Days,
    ).length;

    const monthlyRevenue = Number(monthlySales._sum.total) || 0;
    const monthlyExpensesTotal = Number(monthlyExpenses._sum.amount) || 0;

    return {
      salesToday: Number(salesToday._sum.total) || 0,
      salesCount: salesCountToday,
      lowStockCount,
      expiringCount,
      employeesActive,
      monthlyRevenue,
      monthlyExpenses: monthlyExpensesTotal,
      monthlyProfit: monthlyRevenue - monthlyExpensesTotal,
    };
  }

  async getRevenueChart(tenantId: string) {
    const days = 7;
    const result = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const agg = await this.prisma.sale.aggregate({
        where: { tenantId, createdAt: { gte: date, lt: nextDate } },
        _sum: { total: true },
        _count: true,
      });

      result.push({
        date: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        revenue: Number(agg._sum.total) || 0,
        count: agg._count,
      });
    }

    return result;
  }

  async getRecentSales(tenantId: string) {
    return this.prisma.sale.findMany({
      where: { tenantId },
      include: {
        items: { take: 3 },
        employee: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });
  }
}

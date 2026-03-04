// src/modules/reports/reports.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getTopProducts(tenantId: string, limit = 10) {
    const items = await this.prisma.saleItem.findMany({
      where: { sale: { tenantId } },
      include: { product: { select: { id: true, name: true, category: true } } },
    });

    const grouped: Record<string, { product: any; totalSold: number; revenue: number }> = {};

    for (const item of items) {
      if (!grouped[item.productId]) {
        grouped[item.productId] = { product: item.product, totalSold: 0, revenue: 0 };
      }
      grouped[item.productId].totalSold += item.quantity;
      grouped[item.productId].revenue += Number(item.total);
    }

    return Object.values(grouped)
      .sort((a, b) => b.totalSold - a.totalSold)
      .slice(0, limit);
  }

  async getSalesByDay(tenantId: string, days = 30) {
    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const next = new Date(date);
      next.setDate(next.getDate() + 1);

      const agg = await this.prisma.sale.aggregate({
        where: { tenantId, createdAt: { gte: date, lt: next } },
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

  async getSalesByCategory(tenantId: string) {
    const items = await this.prisma.saleItem.findMany({
      where: { sale: { tenantId } },
      include: { product: { select: { category: true } } },
    });

    const grouped: Record<string, { category: string; totalSold: number; revenue: number }> = {};

    for (const item of items) {
      const cat = item.product.category;
      if (!grouped[cat]) grouped[cat] = { category: cat, totalSold: 0, revenue: 0 };
      grouped[cat].totalSold += item.quantity;
      grouped[cat].revenue += Number(item.total);
    }

    return Object.values(grouped).sort((a, b) => b.revenue - a.revenue);
  }

  async getEmployeePerformance(tenantId: string) {
    const employees = await this.prisma.employee.findMany({ where: { tenantId, isActive: true } });

    const result = [];
    for (const emp of employees) {
      const agg = await this.prisma.sale.aggregate({
        where: { tenantId, employeeId: emp.id },
        _sum: { total: true },
        _count: true,
      });
      result.push({
        employee: { id: emp.id, name: emp.name, role: emp.role },
        totalSales: agg._count,
        totalRevenue: Number(agg._sum.total) || 0,
      });
    }

    return result.sort((a, b) => b.totalRevenue - a.totalRevenue);
  }
}

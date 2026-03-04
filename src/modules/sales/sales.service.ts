// src/modules/sales/sales.service.ts
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSaleDto } from './dto/create-sale.dto';

const TAX_RATE = 0.18;

@Injectable()
export class SalesService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, filters?: { startDate?: string; endDate?: string; employeeId?: string }) {
    const where: any = { tenantId };

    if (filters?.employeeId) where.employeeId = filters.employeeId;
    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {};
      if (filters.startDate) where.createdAt.gte = new Date(filters.startDate);
      if (filters.endDate) where.createdAt.lte = new Date(filters.endDate);
    }

    return this.prisma.sale.findMany({
      where,
      include: { items: true, employee: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findRecent(tenantId: string, limit = 10) {
    return this.prisma.sale.findMany({
      where: { tenantId },
      include: { items: true, employee: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async findOne(tenantId: string, id: string) {
    const sale = await this.prisma.sale.findFirst({
      where: { id, tenantId },
      include: { items: true, employee: { select: { id: true, name: true } } },
    });
    if (!sale) throw new NotFoundException('Venda não encontrada');
    return sale;
  }

  async create(tenantId: string, userId: string, dto: CreateSaleDto) {
    const saleItemsData: any[] = [];
    let subtotal = 0;

    // Valida e prepara todos os itens em uma transação
    for (const item of dto.items) {
      const product = await this.prisma.product.findFirst({
        where: { id: item.productId, tenantId, isActive: true },
      });

      if (!product) {
        throw new NotFoundException(`Produto ${item.productId} não encontrado`);
      }
      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Estoque insuficiente para "${product.name}". Disponível: ${product.stock}`,
        );
      }

      const unitPrice = Number(product.salePrice);
      const total = unitPrice * item.quantity;
      subtotal += total;

      saleItemsData.push({
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        unitPrice,
        total,
      });
    }

    const taxAmount = subtotal * TAX_RATE;
    const total = subtotal + taxAmount;

    // Cria a venda + itens + atualiza estoque em transação atômica
    const sale = await this.prisma.$transaction(async (tx) => {
      const newSale = await tx.sale.create({
        data: {
          tenantId,
          userId,
          employeeId: dto.employeeId || null,
          subtotal,
          taxAmount,
          total,
          paymentMethod: dto.paymentMethod,
          items: {
            create: saleItemsData,
          },
        },
        include: { items: true, employee: { select: { id: true, name: true } } },
      });

      // Decrementa estoque
      for (const item of dto.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return newSale;
    });

    return sale;
  }

  async getTodayStats(tenantId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const sales = await this.prisma.sale.findMany({
      where: { tenantId, createdAt: { gte: today, lt: tomorrow } },
    });

    return {
      count: sales.length,
      total: sales.reduce((sum, s) => sum + Number(s.total), 0),
    };
  }
}
